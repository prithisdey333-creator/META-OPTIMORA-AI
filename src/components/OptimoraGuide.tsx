import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Compass,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Settings2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { formatBillions, formatPct } from '../engine/calc';
import {
  GUIDE_TOUR_STOPS,
  buildLiveModelSummary,
  enforceWordLimit,
  isLongAnswerRequested,
  matchLocalKnowledgeBase,
} from '../engine/guideKb';
import {
  CONVERSATIONAL_OPENERS,
  GEMINI_VOICE_OPTIONS,
  PlayerSpeed,
  VOICE_STYLES,
  VoiceStyleId,
  convertToSpokenScript,
  rankEnglishVoices,
  splitIntoParagraphSentences,
} from '../engine/speechFormatter';
import { useOptimora } from '../engine/state';

interface GuideMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  spokenText?: string;
  heardViaMic?: boolean;
  badge?: string;
}

const SPEEDS: PlayerSpeed[] = [0.8, 1, 1.25, 1.5];

const QUICK_REPLIES = [
  'What is this app?',
  'Explain cash headroom',
  'What does Scale mean?',
  'Compare scenarios',
  'Take the tour',
];

const WAVEFORM_BARS = [38, 62, 85, 52, 92, 74, 48, 88, 66, 95, 58, 80, 46, 70, 54, 40];

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/**
 * Original Optimora Guide inline SVG logo:
 * Rounded square in accent color containing three ascending bars inside a thin ring with a small sparkle.
 * Supports explicit light, dark, or theme-variable auto variants.
 */
export const OptimoraGuideLogo: React.FC<{
  size?: number;
  variant?: 'auto' | 'light' | 'dark';
  className?: string;
}> = ({ size = 32, variant = 'auto', className = '' }) => {
  const bgColor =
    variant === 'light' ? '#0B5FFF' : variant === 'dark' ? '#5B9BFF' : 'var(--accent)';
  const fgColor =
    variant === 'light' ? '#FFFFFF' : variant === 'dark' ? '#0E1116' : 'var(--on-accent)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="1" y="1" width="30" height="30" rx="8" fill={bgColor} />
      <circle
        cx="14.5"
        cy="17"
        r="9.25"
        stroke={fgColor}
        strokeWidth="1.5"
        strokeOpacity="0.88"
      />
      <rect x="9.8" y="17.2" width="2.5" height="4.8" rx="0.9" fill={fgColor} />
      <rect x="13.3" y="14.3" width="2.5" height="7.7" rx="0.9" fill={fgColor} />
      <rect x="16.8" y="11.2" width="2.5" height="10.8" rx="0.9" fill={fgColor} />
      <path
        d="M25 4.2L25.7 6.1L27.6 6.8L25.7 7.5L25 9.4L24.3 7.5L22.4 6.8L24.3 6.1Z"
        fill={fgColor}
      />
    </svg>
  );
};

function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function estimateSpeechSeconds(text: string, rate: number): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / (2.35 * Math.max(0.5, rate))));
}

interface VoiceNotePlayerProps {
  messageId: string;
  spokenText: string;
  voiceAvailable: boolean;
  isActive: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  isGeneratingAudio: boolean;
  elapsedSec: number;
  actualDurationSec: number | null;
  speed: PlayerSpeed;
  effectiveRate: number;
  onTogglePlay: () => void;
  onReplay: () => void;
  onCycleSpeed: () => void;
}

const VoiceNotePlayer: React.FC<VoiceNotePlayerProps> = ({
  spokenText,
  voiceAvailable,
  isActive,
  isPlaying,
  isPaused,
  isGeneratingAudio,
  elapsedSec,
  actualDurationSec,
  speed,
  effectiveRate,
  onTogglePlay,
  onReplay,
  onCycleSpeed,
}) => {
  const estimatedDuration = useMemo(
    () => estimateSpeechSeconds(spokenText, effectiveRate),
    [spokenText, effectiveRate],
  );
  const durationSec = isActive && actualDurationSec ? actualDurationSec : estimatedDuration;
  const currentElapsed = isActive ? Math.min(elapsedSec, durationSec) : 0;
  const progress = durationSec > 0 ? Math.min(1, currentElapsed / durationSec) : 0;
  const activeBarCount = Math.round(progress * WAVEFORM_BARS.length);

  if (!voiceAvailable) {
    return (
      <div className="mt-2 pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
        <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Voice unavailable on this device</span>
      </div>
    );
  }

  return (
    <div
      className="mt-2.5 pt-2 border-t border-[var(--border)] flex items-center gap-2"
      aria-label="Voice note player"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={
          isActive && isGeneratingAudio
            ? 'Preparing voice'
            : isActive && isPlaying && !isPaused
              ? 'Pause voice note'
              : 'Play voice note'
        }
        className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--on-accent)] inline-flex items-center justify-center shrink-0 hover:brightness-95 cursor-pointer"
      >
        {isActive && isPlaying && !isPaused ? (
          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
        )}
      </button>

      {/* Waveform */}
      <div className="flex-1 flex items-center gap-[2.5px] h-6 min-w-[78px]" aria-hidden="true">
        {WAVEFORM_BARS.map((heightPct, idx) => {
          const filled = isActive && idx < activeBarCount;
          const activePulse = isActive && (isGeneratingAudio || (isPlaying && !isPaused && idx === activeBarCount));
          return (
            <span
              key={idx}
              className={`flex-1 rounded-full transition-colors duration-150 ${
                filled
                  ? 'bg-[var(--accent)]'
                  : activePulse
                    ? 'bg-[var(--accent)]/60 animate-pulse'
                    : 'bg-[var(--border)]'
              }`}
              style={{ height: `${heightPct}%` }}
            />
          );
        })}
      </div>

      <span className="text-[11px] font-mono-data num text-[var(--text-muted)] shrink-0">
        {formatMmSs(currentElapsed)}/{formatMmSs(durationSec)}
      </span>

      <button
        type="button"
        onClick={onCycleSpeed}
        aria-label={`Playback speed ${speed}x. Click to cycle speed`}
        className="min-w-[38px] h-7 px-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[11px] font-mono-data font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer shrink-0"
      >
        {speed}x
      </button>

      <button
        type="button"
        onClick={onReplay}
        aria-label="Replay voice note"
        title="Replay"
        className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] cursor-pointer shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

export const OptimoraGuide: React.FC<{ onJumpToSection: (sectionId: string) => void }> = ({
  onJumpToSection,
}) => {
  const { state, results, reportWeights, tourActive: globalTourActive } = useOptimora();

  const [open, setOpen] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [messages, setMessages] = useState<GuideMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Network & server TTS capability
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [hasServerTts, setHasServerTts] = useState<boolean>(false);

  // Voice & Listener Controls (session memory only)
  const speechSynthSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [voiceStyle, setVoiceStyle] = useState<VoiceStyleId>('normal');
  const [playerSpeed, setPlayerSpeed] = useState<PlayerSpeed>(1);
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState<boolean>(false);

  // Voice list state: "gemini:Kore" | "synth:<voiceURI>"
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceKey, setSelectedVoiceKey] = useState<string>('auto');

  // Playback state (single shared coordinator so nothing ever overlaps)
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number>(-1);
  const [activeCaptionText, setActiveCaptionText] = useState<string>('');
  const [isGeneratingAudio, setIsGeneratingAudio] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [actualAudioDuration, setActualAudioDuration] = useState<number | null>(null);

  // Speech recognition (mic) state
  const recognitionSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const [isListening, setIsListening] = useState(false);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [heardTranscript, setHeardTranscript] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // Guided 6-stop tour inside Optimora Guide
  const [guideTourStop, setGuideTourStop] = useState<number | null>(null);

  // Refs for cancellation, audio cache, and timers
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const playbackRunIdRef = useRef<number>(0);
  const synthPauseTimerRef = useRef<number | null>(null);
  const activePayloadRef = useRef<{
    id: string;
    displayText: string;
    spokenText: string;
  } | null>(null);
  const synthResumeIndexRef = useRef<number>(0);
  const openerIndexRef = useRef<number>(0);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const voiceAvailable = hasServerTts || speechSynthSupported;

  // Compute effective playback rate: Normal defaults to 0.95, Calm 0.9, Quick 1.1; speed chip scales naturally
  const effectiveRate = useMemo(() => {
    const styleBase = VOICE_STYLES[voiceStyle].rate;
    if (playerSpeed === 1) return styleBase;
    return Number((playerSpeed * (styleBase / 0.95)).toFixed(2));
  }, [voiceStyle, playerSpeed]);

  // Mark page-level interaction for strict autoplay policy compliance
  useEffect(() => {
    const onFirstInteract = () => setHasUserInteracted(true);
    window.addEventListener('pointerdown', onFirstInteract, { once: true, passive: true });
    window.addEventListener('keydown', onFirstInteract, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstInteract);
      window.removeEventListener('keydown', onFirstInteract);
    };
  }, []);

  // Online/offline listeners & initial /api/health probe for Gemini TTS availability
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ttsSupported?: boolean } | null) => {
        if (data && typeof data.ttsSupported === 'boolean') {
          setHasServerTts(data.ttsSupported);
        }
      })
      .catch(() => {
        setHasServerTts(false);
      });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Discover and rank English voices when loaded (and re-check when browsers populate asynchronously)
  useEffect(() => {
    if (!speechSynthSupported) return;
    const refreshVoices = () => {
      const raw = window.speechSynthesis.getVoices();
      const ranked = rankEnglishVoices(raw);
      if (ranked.length > 0) {
        setBrowserVoices(ranked);
      }
    };
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    const lateCheck1 = window.setTimeout(refreshVoices, 300);
    const lateCheck2 = window.setTimeout(refreshVoices, 1200);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
      window.clearTimeout(lateCheck1);
      window.clearTimeout(lateCheck2);
    };
  }, [speechSynthSupported]);

  // Unified immediate stop function — guarantees zero overlapping speech anywhere
  const stopAllAudio = useCallback(() => {
    playbackRunIdRef.current += 1;

    if (synthPauseTimerRef.current !== null) {
      window.clearTimeout(synthPauseTimerRef.current);
      synthPauseTimerRef.current = null;
    }

    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.ontimeupdate = null;
      audioElRef.current = null;
    }

    if (speechSynthSupported) {
      window.speechSynthesis.cancel();
    }

    setIsGeneratingAudio(false);
    setIsSpeaking(false);
    setIsPaused(false);
    setElapsedSec(0);
    setActualAudioDuration(null);
    setActiveSentenceIdx(-1);
    setActiveCaptionText('');
    setActiveAudioId(null);
  }, [speechSynthSupported]);

  // Elapsed timer when SpeechSynthesis is running
  useEffect(() => {
    if (!isSpeaking || isPaused || audioElRef.current) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 0.2);
    }, 200);
    return () => window.clearInterval(timer);
  }, [isSpeaking, isPaused]);

  const resolveSelectedBrowserVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (selectedVoiceKey.startsWith('synth:')) {
      const targetUri = selectedVoiceKey.slice('synth:'.length);
      const found = browserVoices.find((v) => v.voiceURI === targetUri);
      if (found) return found;
    }
    return browserVoices[0] || null;
  }, [selectedVoiceKey, browserVoices]);

  // Speak using browser SpeechSynthesis sentence-by-sentence with natural 250ms / 450ms pauses
  const playWithSpeechSynthesis = useCallback(
    (
      runId: number,
      messageId: string,
      displayText: string,
      spokenText: string,
      rate: number,
      startIdx = 0,
    ) => {
      if (!speechSynthSupported) {
        stopAllAudio();
        return;
      }

      const displaySentences = splitIntoParagraphSentences(displayText);
      const spokenSentences = splitIntoParagraphSentences(spokenText);
      const chosenVoice = resolveSelectedBrowserVoice();

      activePayloadRef.current = { id: messageId, displayText, spokenText };
      synthResumeIndexRef.current = startIdx;
      setActiveAudioId(messageId);
      setIsGeneratingAudio(false);
      setActualAudioDuration(null);
      setIsPaused(false);
      setIsSpeaking(true);
      if (startIdx === 0) setElapsedSec(0);

      const speakSentenceAt = (idx: number) => {
        if (playbackRunIdRef.current !== runId) return;
        if (idx >= spokenSentences.length) {
          setIsSpeaking(false);
          setIsPaused(false);
          setActiveSentenceIdx(-1);
          setActiveCaptionText('');
          setElapsedSec(0);
          return;
        }

        synthResumeIndexRef.current = idx;
        const spokenPart = spokenSentences[idx];
        const mappedDisplayIdx = Math.min(idx, Math.max(0, displaySentences.length - 1));

        setActiveSentenceIdx(mappedDisplayIdx);
        setActiveCaptionText(displaySentences[mappedDisplayIdx]?.text || spokenPart.text);

        const utterance = new SpeechSynthesisUtterance(spokenPart.text);
        utterance.lang = chosenVoice?.lang || 'en-US';
        if (chosenVoice) utterance.voice = chosenVoice;
        utterance.rate = rate;
        utterance.pitch = spokenPart.isQuestion ? 1.06 : 1.0;
        utterance.volume = 1.0;

        utterance.onend = () => {
          if (playbackRunIdRef.current !== runId) return;
          const pauseMs = spokenPart.paragraphBreakAfter ? 450 : 250;
          synthPauseTimerRef.current = window.setTimeout(() => {
            speakSentenceAt(idx + 1);
          }, pauseMs);
        };

        utterance.onerror = () => {
          if (playbackRunIdRef.current !== runId) return;
          stopAllAudio();
        };

        window.speechSynthesis.speak(utterance);
      };

      window.speechSynthesis.cancel();
      speakSentenceAt(startIdx);
    },
    [speechSynthSupported, resolveSelectedBrowserVoice, stopAllAudio],
  );

  // Primary voice orchestrator: tries Gemini TTS first (cached), falls back seamlessly to SpeechSynthesis
  const speakAnswer = useCallback(
    async (
      messageId: string,
      displayText: string,
      spokenText: string,
      overrideRate?: number,
    ) => {
      stopAllAudio();
      const runId = playbackRunIdRef.current;
      const rateToUse = overrideRate ?? effectiveRate;

      activePayloadRef.current = { id: messageId, displayText, spokenText };
      setActiveAudioId(messageId);

      const displaySentences = splitIntoParagraphSentences(displayText);

      const playWavAudio = (dataUrl: string) => {
        if (playbackRunIdRef.current !== runId) return;
        const audio = new Audio(dataUrl);
        audio.playbackRate = rateToUse;
        audio.volume = 1.0;
        audioElRef.current = audio;

        setIsGeneratingAudio(false);
        setIsPaused(false);
        setIsSpeaking(true);
        setElapsedSec(0);
        if (displaySentences[0]) {
          setActiveSentenceIdx(0);
          setActiveCaptionText(displaySentences[0].text);
        }

        audio.onloadedmetadata = () => {
          if (playbackRunIdRef.current !== runId) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            setActualAudioDuration(audio.duration);
          }
        };

        audio.ontimeupdate = () => {
          if (playbackRunIdRef.current !== runId) return;
          setElapsedSec(audio.currentTime);
          const dur = audio.duration && Number.isFinite(audio.duration) ? audio.duration : 0;
          if (dur > 0 && displaySentences.length > 0) {
            const frac = Math.min(0.999, audio.currentTime / dur);
            const idx = Math.floor(frac * displaySentences.length);
            setActiveSentenceIdx(idx);
            setActiveCaptionText(displaySentences[idx]?.text || '');
          }
        };

        audio.onended = () => {
          if (playbackRunIdRef.current !== runId) return;
          audioElRef.current = null;
          setIsSpeaking(false);
          setIsPaused(false);
          setActiveSentenceIdx(-1);
          setActiveCaptionText('');
          setElapsedSec(0);
        };

        audio.onerror = () => {
          if (playbackRunIdRef.current !== runId) return;
          audioElRef.current = null;
          playWithSpeechSynthesis(runId, messageId, displayText, spokenText, rateToUse, 0);
        };

        audio.play().catch(() => {
          if (playbackRunIdRef.current !== runId) return;
          audioElRef.current = null;
          playWithSpeechSynthesis(runId, messageId, displayText, spokenText, rateToUse, 0);
        });
      };

      const wantGemini =
        hasServerTts &&
        !isOffline &&
        (selectedVoiceKey === 'auto' || selectedVoiceKey.startsWith('gemini:'));

      if (wantGemini) {
        const geminiVoice = selectedVoiceKey.startsWith('gemini:')
          ? selectedVoiceKey.slice('gemini:'.length)
          : 'Kore';
        const cacheKey = `${messageId}:${geminiVoice}:${voiceStyle}`;
        const cached = ttsCacheRef.current.get(cacheKey);
        if (cached) {
          playWavAudio(cached);
          return;
        }

        setIsGeneratingAudio(true);
        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 15000);
          const resp = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              text: spokenText,
              style: VOICE_STYLES[voiceStyle].geminiPromptStyle,
              voiceName: geminiVoice,
            }),
          });
          window.clearTimeout(timer);

          if (playbackRunIdRef.current !== runId) return;

          if (resp.ok) {
            const payload = (await resp.json().catch(() => ({}))) as {
              fallback?: boolean;
              audioBase64?: string;
              mimeType?: string;
            };
            if (!payload.fallback && payload.audioBase64) {
              const dataUrl = `data:${payload.mimeType || 'audio/wav'};base64,${payload.audioBase64}`;
              ttsCacheRef.current.set(cacheKey, dataUrl);
              playWavAudio(dataUrl);
              return;
            }
          }
        } catch {
          // Smooth silent fallback to SpeechSynthesis
        }
        if (playbackRunIdRef.current !== runId) return;
      }

      playWithSpeechSynthesis(runId, messageId, displayText, spokenText, rateToUse, 0);
    },
    [
      stopAllAudio,
      effectiveRate,
      hasServerTts,
      isOffline,
      selectedVoiceKey,
      voiceStyle,
      playWithSpeechSynthesis,
    ],
  );

  const handleTogglePlay = useCallback(
    (msg: GuideMessage) => {
      setHasUserInteracted(true);
      const spoken = msg.spokenText || convertToSpokenScript(msg.text);

      if (activeAudioId === msg.id && (isSpeaking || isGeneratingAudio)) {
        if (audioElRef.current) {
          if (isPaused) {
            void audioElRef.current.play();
            setIsPaused(false);
          } else {
            audioElRef.current.pause();
            setIsPaused(true);
          }
          return;
        }

        if (speechSynthSupported) {
          if (isPaused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
          } else {
            window.speechSynthesis.pause();
            setIsPaused(true);
          }
          return;
        }
      }

      void speakAnswer(msg.id, msg.text, spoken);
    },
    [activeAudioId, isSpeaking, isGeneratingAudio, isPaused, speechSynthSupported, speakAnswer],
  );

  const handleReplay = useCallback(
    (msg: GuideMessage) => {
      setHasUserInteracted(true);
      const spoken = msg.spokenText || convertToSpokenScript(msg.text);
      void speakAnswer(msg.id, msg.text, spoken);
    },
    [speakAnswer],
  );

  const handleCycleSpeed = useCallback(() => {
    setHasUserInteracted(true);
    const idx = SPEEDS.indexOf(playerSpeed);
    const nextSpeed = SPEEDS[(idx + 1) % SPEEDS.length];
    setPlayerSpeed(nextSpeed);

    const nextEffective =
      nextSpeed === 1
        ? VOICE_STYLES[voiceStyle].rate
        : Number((nextSpeed * (VOICE_STYLES[voiceStyle].rate / 0.95)).toFixed(2));

    if (audioElRef.current && isSpeaking) {
      audioElRef.current.playbackRate = nextEffective;
      return;
    }

    if (activePayloadRef.current && isSpeaking && speechSynthSupported) {
      const payload = activePayloadRef.current;
      const runId = playbackRunIdRef.current + 1;
      playbackRunIdRef.current = runId;
      playWithSpeechSynthesis(
        runId,
        payload.id,
        payload.displayText,
        payload.spokenText,
        nextEffective,
        synthResumeIndexRef.current,
      );
    }
  }, [playerSpeed, voiceStyle, isSpeaking, speechSynthSupported, playWithSpeechSynthesis]);

  const handlePreviewVoice = () => {
    setHasUserInteracted(true);
    const sampleDisplay = "Hi! I'm Optimora Guide. I'll help you explore how this app works.";
    const sampleSpoken = convertToSpokenScript(sampleDisplay);
    void speakAnswer(`preview-${Date.now()}`, sampleDisplay, sampleSpoken);
  };

  // Spotlight Tour highlight management
  const clearTourHighlights = useCallback(() => {
    document.querySelectorAll('.guide-spotlight-target').forEach((el) => {
      el.classList.remove('guide-spotlight-target');
    });
  }, []);

  const stopGuideTour = useCallback(() => {
    setGuideTourStop(null);
    clearTourHighlights();
  }, [clearTourHighlights]);

  useEffect(() => {
    clearTourHighlights();
    if (guideTourStop === null) return;
    const stop = GUIDE_TOUR_STOPS[guideTourStop];
    if (!stop) return;

    onJumpToSection(stop.targetId);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(stop.targetId);
      if (target) target.classList.add('guide-spotlight-target');
    }, 110);

    return () => {
      window.clearTimeout(timer);
      clearTourHighlights();
    };
  }, [guideTourStop, onJumpToSection, clearTourHighlights]);

  const goToTourStop = useCallback(
    (index: number, shouldSpeak = true) => {
      const clamped = Math.max(0, Math.min(GUIDE_TOUR_STOPS.length - 1, index));
      const stop = GUIDE_TOUR_STOPS[clamped];
      const displayText = stop.buildText(state, results);
      const spokenText = convertToSpokenScript(displayText);
      const msgId = `tour-${stop.id}-${Date.now()}`;

      setGuideTourStop(clamped);
      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          role: 'assistant',
          text: displayText,
          spokenText,
          badge: `Tour ${clamped + 1}/6 · ${stop.label.replace(/^\d+\.\s*/, '')}`,
        },
      ]);

      if (shouldSpeak && voiceEnabled && voiceAvailable) {
        void speakAnswer(msgId, displayText, spokenText);
      }
    },
    [state, results, voiceEnabled, voiceAvailable, speakAnswer],
  );

  const startGuideTour = useCallback(() => {
    setHasUserInteracted(true);
    setOpen(true);
    goToTourStop(0, true);
  }, [goToTourStop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
      recognitionRef.current?.abort();
      clearTourHighlights();
    };
  }, [stopAllAudio, clearTourHighlights]);

  // Escape stops speech immediately and closes chat/tour
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAllAudio();
        stopGuideTour();
        setVoiceMenuOpen(false);
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stopAllAudio, stopGuideTour]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, guideTourStop, activeCaptionText]);

  const askGuide = useCallback(
    async (rawQuestion: string, fromMic = false) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || loading) return;

      setHasUserInteracted(true);
      setMicNotice(null);
      stopAllAudio();

      const userMsg: GuideMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        heardViaMic: fromMic,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');

      const kbResult = matchLocalKnowledgeBase(trimmed, state, results, reportWeights);

      if (kbResult.isTourRequest) {
        goToTourStop(0, true);
        return;
      }

      const nextOpener =
        CONVERSATIONAL_OPENERS[openerIndexRef.current % CONVERSATIONAL_OPENERS.length];
      openerIndexRef.current += 1;

      if (!kbResult.inScope) {
        const msgId = `a-${Date.now()}`;
        const spoken = convertToSpokenScript(kbResult.answer);
        setMessages((prev) => [
          ...prev,
          { id: msgId, role: 'assistant', text: kbResult.answer, spokenText: spoken },
        ]);
        if (voiceEnabled && voiceAvailable) {
          void speakAnswer(msgId, kbResult.answer, spoken);
        }
        return;
      }

      if (isOffline) {
        const msgId = `a-${Date.now()}`;
        const spoken = convertToSpokenScript(kbResult.answer, nextOpener);
        setMessages((prev) => [
          ...prev,
          {
            id: msgId,
            role: 'assistant',
            text: kbResult.answer,
            spokenText: spoken,
            badge: 'Offline guide',
          },
        ]);
        if (voiceEnabled && voiceAvailable) {
          void speakAnswer(msgId, kbResult.answer, spoken);
        }
        return;
      }

      setLoading(true);
      let finalAnswer = kbResult.answer;
      try {
        const controller = new AbortController();
        const clientTimeout = window.setTimeout(() => controller.abort(), 32000);

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: trimmed,
            history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            modelContext: buildLiveModelSummary(state, results, reportWeights),
            localKbHint: kbResult.answer,
          }),
        });
        window.clearTimeout(clientTimeout);

        if (response.ok) {
          const data = (await response.json().catch(() => ({}))) as {
            reply?: string;
            fallback?: boolean;
          };
          if (data.reply && !data.fallback) {
            finalAnswer = enforceWordLimit(data.reply, isLongAnswerRequested(trimmed), 69);
          }
        }
      } catch {
        // Silent, seamless fallback to built-in KB
      } finally {
        setLoading(false);
      }

      const msgId = `a-${Date.now()}`;
      const spoken = convertToSpokenScript(finalAnswer, nextOpener);
      setMessages((prev) => [
        ...prev,
        { id: msgId, role: 'assistant', text: finalAnswer, spokenText: spoken },
      ]);
      if (voiceEnabled && voiceAvailable && hasUserInteracted) {
        void speakAnswer(msgId, finalAnswer, spoken);
      }
    },
    [
      loading,
      stopAllAudio,
      state,
      results,
      reportWeights,
      goToTourStop,
      voiceEnabled,
      voiceAvailable,
      speakAnswer,
      isOffline,
      messages,
      hasUserInteracted,
    ],
  );

  const toggleMicrophone = () => {
    setHasUserInteracted(true);
    setMicNotice(null);
    setHeardTranscript(null);
    stopAllAudio();

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      let capturedFinal = '';

      rec.onresult = (event) => {
        let interim = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (res.isFinal) {
            capturedFinal += `${transcript} `;
          } else {
            interim += transcript;
          }
        }
        const liveText = (capturedFinal || interim).trim();
        setInput(liveText);
        if (liveText) setHeardTranscript(liveText);
      };

      rec.onerror = (ev) => {
        setIsListening(false);
        setHeardTranscript(null);
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setMicNotice('Microphone access was denied. Type your question below instead.');
        } else if (ev.error === 'no-speech') {
          setMicNotice("Didn't catch any speech. Tap the mic again or type below.");
        } else if (ev.error !== 'aborted') {
          setMicNotice('Voice input unavailable right now. Type your question below.');
        }
      };

      rec.onend = () => {
        setIsListening(false);
        const finalClean = capturedFinal.trim();
        if (finalClean) {
          setHeardTranscript(`Heard: "${finalClean}"`);
          void askGuide(finalClean, true);
          window.setTimeout(() => setHeardTranscript(null), 4500);
        }
      };

      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setMicNotice('Microphone could not start. Type your question below.');
    }
  };

  const handleClose = () => {
    stopAllAudio();
    stopGuideTour();
    if (isListening) recognitionRef.current?.abort();
    setVoiceMenuOpen(false);
    setOpen(false);
  };

  const handleClear = () => {
    setHasUserInteracted(true);
    setMessages([]);
    setMicNotice(null);
    setHeardTranscript(null);
    stopAllAudio();
    stopGuideTour();
    inputRef.current?.focus();
  };

  if (globalTourActive && !open) {
    return null;
  }

  const currentTourStop = guideTourStop !== null ? GUIDE_TOUR_STOPS[guideTourStop] : null;
  const statusDotColor = isListening
    ? 'bg-[var(--negative)] animate-pulse'
    : isOffline
      ? 'bg-[var(--warning)]'
      : 'bg-[var(--positive)]';
  const statusText = isListening
    ? 'Listening…'
    : isOffline
      ? 'Offline · Built-in guide'
      : `${state.preset} · ${results.scorecard.verdictLabel}`;

  return (
    <div className="no-print">
      {!open && (
        <button
          type="button"
          onClick={() => {
            setHasUserInteracted(true);
            setOpen(true);
          }}
          aria-label="Open Optimora Guide"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 min-h-[52px] pl-2.5 pr-4 py-2 rounded-2xl bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-xl hover:border-[var(--accent)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <OptimoraGuideLogo size={32} />
          <span className="text-sm font-semibold">Optimora Guide</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Optimora Guide assistant"
          className={`fixed z-50 border border-[var(--border)] bg-[var(--surface)] flex flex-col overflow-hidden shadow-2xl ${
            currentTourStop
              ? 'inset-x-0 bottom-0 h-[48vh] rounded-t-2xl sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[430px] sm:h-[min(660px,calc(100vh-5.5rem))] sm:rounded-2xl'
              : 'inset-0 sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[430px] sm:h-[min(660px,calc(100vh-5.5rem))] sm:rounded-2xl'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-2)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <OptimoraGuideLogo size={34} className="shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-serif-display text-base font-semibold text-[var(--text)] m-0 truncate">
                    Optimora Guide
                  </h2>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${statusDotColor}`}
                    title={statusText}
                    aria-hidden="true"
                  />
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate num">
                  {statusText} · {formatBillions(results.headroom.headroomUSD, 1)} headroom
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  const next = !voiceEnabled;
                  setVoiceEnabled(next);
                  if (!next) stopAllAudio();
                }}
                disabled={!voiceAvailable}
                aria-pressed={voiceEnabled}
                aria-label={voiceEnabled ? 'Voice on. Click to turn voice off' : 'Voice off. Click to turn voice on'}
                className={`min-h-[38px] inline-flex items-center gap-1 px-2 rounded-lg border text-xs font-semibold cursor-pointer disabled:opacity-40 ${
                  voiceEnabled && voiceAvailable
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                }`}
              >
                {voiceEnabled && voiceAvailable ? (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{voiceEnabled && voiceAvailable ? 'Voice' : 'Muted'}</span>
              </button>

              <button
                type="button"
                onClick={() => setVoiceMenuOpen((v) => !v)}
                aria-expanded={voiceMenuOpen}
                aria-label="Voice style and voice picker settings"
                title="Voice settings"
                className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                  voiceMenuOpen
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Settings2 className="w-4 h-4" aria-hidden="true" />
              </button>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close Optimora Guide"
                className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Listener Controls Drawer (Voice style, Voice picker, Preview voice, Show captions) */}
          {voiceMenuOpen && (
            <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-2)] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text)]">Voice style</span>
                <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                  {(['calm', 'normal', 'quick'] as VoiceStyleId[]).map((styleId) => (
                    <button
                      key={styleId}
                      type="button"
                      onClick={() => {
                        setHasUserInteracted(true);
                        setVoiceStyle(styleId);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                        voiceStyle === styleId
                          ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {VOICE_STYLES[styleId].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <label htmlFor="guide-voice-picker" className="font-semibold text-[var(--text)] shrink-0">
                  English voice
                </label>
                <select
                  id="guide-voice-picker"
                  value={selectedVoiceKey}
                  onChange={(e) => {
                    setHasUserInteracted(true);
                    setSelectedVoiceKey(e.target.value);
                  }}
                  className="flex-1 min-w-0 min-h-[34px] px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text)]"
                >
                  <option value="auto">
                    {hasServerTts ? 'Auto (Gemini Studio English)' : 'Auto (Best Natural English)'}
                  </option>
                  {hasServerTts && (
                    <optgroup label="Gemini Natural Voices (Server TTS)">
                      {GEMINI_VOICE_OPTIONS.map((gv) => (
                        <option key={gv.id} value={`gemini:${gv.id}`}>
                          {gv.label}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {browserVoices.length > 0 && (
                    <optgroup label="Device English Voices">
                      {browserVoices.map((bv) => (
                        <option key={bv.voiceURI} value={`synth:${bv.voiceURI}`}>
                          {bv.name} ({bv.lang})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowCaptions((c) => !c)}
                  aria-pressed={showCaptions}
                  className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    showCaptions
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                  }`}
                >
                  <Captions className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showCaptions ? 'Captions on' : 'Show captions'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePreviewVoice}
                  disabled={!voiceAvailable}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer disabled:opacity-40"
                >
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>Preview voice</span>
                </button>
              </div>
            </div>
          )}

          {/* Offline or Live Telemetry Snapshot Bar */}
          {isOffline ? (
            <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--warning-soft)] text-xs text-[var(--text)] flex items-center gap-2">
              <WifiOff className="w-3.5 h-3.5 text-[var(--warning)] shrink-0" aria-hidden="true" />
              <span>Offline mode: built-in guide &amp; voice answers still work.</span>
            </div>
          ) : (
            <div className="px-4 py-1.5 border-b border-[var(--border)] bg-[var(--bg)] flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] num">
              <span>
                Capex: <strong className="text-[var(--text)]">{formatBillions(results.headroom.capexBase, 0)}</strong>
              </span>
              <span>
                Routing:{' '}
                <strong className={results.router.falseEconomy ? 'text-[var(--negative)]' : 'text-[var(--text)]'}>
                  {results.router.falseEconomy ? 'False economy' : `${formatPct(results.router.savingPct, 0)} saved`}
                </strong>
              </span>
              <span>
                Scale: <strong className="text-[var(--text)]">{formatBillions(results.stageGates.capitalReleasedNow, 0)}</strong>
              </span>
            </div>
          )}

          {/* Active 6-Stop Guided Tour Controller */}
          {currentTourStop && (
            <div
              className="px-4 py-2.5 border-b border-[var(--accent)] bg-[var(--accent-soft)] flex flex-wrap items-center justify-between gap-2"
              aria-label={`Guided tour stop ${currentTourStop.index + 1} of 6`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Compass className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--text)] truncate num">
                  Tour {currentTourStop.index + 1}/6: {currentTourStop.label.replace(/^\d+\.\s*/, '')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setHasUserInteracted(true);
                    if (guideTourStop !== null && guideTourStop > 0) goToTourStop(guideTourStop - 1, true);
                  }}
                  disabled={guideTourStop === 0}
                  className="min-h-[32px] px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHasUserInteracted(true);
                    if (guideTourStop !== null && guideTourStop < GUIDE_TOUR_STOPS.length - 1) {
                      goToTourStop(guideTourStop + 1, true);
                    } else {
                      stopGuideTour();
                    }
                  }}
                  className="min-h-[32px] px-3 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-semibold hover:brightness-95 cursor-pointer"
                >
                  {guideTourStop === GUIDE_TOUR_STOPS.length - 1 ? 'Done' : 'Next'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    stopGuideTour();
                  }}
                  className="min-h-[32px] px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  Stop
                </button>
              </div>
            </div>
          )}

          {/* Chat Feed with Read-Along Sentence Highlighting */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
            {messages.length === 0 ? (
              <div className="space-y-3 py-1">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <OptimoraGuideLogo size={26} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                      App Guide &amp; Voice Tour
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text)] m-0 mb-1.5 font-medium leading-snug">
                    Ask how any calculator, slider, status, or Product Report Card grade works—or start the 6-stop voice tour.
                  </p>
                  <p className="text-xs text-[var(--text-muted)] m-0 num">
                    Current {state.preset} view: {formatBillions(results.headroom.headroomUSD, 1)} headroom · {results.scorecard.verdictLabel} verdict.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startGuideTour}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold hover:brightness-95 cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>Take the 6-stop voice tour</span>
                </button>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const sentences = !isUser ? splitIntoParagraphSentences(msg.text) : [];
                const isMsgActiveAudio = activeAudioId === msg.id && (isSpeaking || isPaused);

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && <OptimoraGuideLogo size={26} className="shrink-0 mt-0.5" />}
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                        isUser
                          ? 'bg-[var(--accent)] text-[var(--on-accent)] rounded-br-sm'
                          : 'bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border)] rounded-bl-sm'
                      }`}
                    >
                      {msg.badge && !isUser && (
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)] mb-1">
                          {msg.badge}
                        </div>
                      )}
                      {isUser && msg.heardViaMic && (
                        <div className="text-[10px] opacity-85 mb-0.5">Spoken question</div>
                      )}

                      {isUser ? (
                        <p className="m-0 leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      ) : (
                        <p className="m-0 leading-relaxed">
                          {sentences.map((sent, sIdx) => {
                            const highlighted = isMsgActiveAudio && activeSentenceIdx === sIdx;
                            return (
                              <React.Fragment key={sIdx}>
                                <span
                                  className={
                                    highlighted
                                      ? 'bg-[var(--accent-soft)] text-[var(--text)] rounded px-0.5 underline decoration-[var(--accent)]'
                                      : ''
                                  }
                                >
                                  {sent.text}
                                </span>
                                {sIdx < sentences.length - 1 ? ' ' : ''}
                              </React.Fragment>
                            );
                          })}
                        </p>
                      )}

                      {!isUser && (
                        <VoiceNotePlayer
                          messageId={msg.id}
                          spokenText={msg.spokenText || convertToSpokenScript(msg.text)}
                          voiceAvailable={voiceAvailable}
                          isActive={activeAudioId === msg.id}
                          isPlaying={isSpeaking}
                          isPaused={isPaused}
                          isGeneratingAudio={isGeneratingAudio}
                          elapsedSec={elapsedSec}
                          actualDurationSec={activeAudioId === msg.id ? actualAudioDuration : null}
                          speed={playerSpeed}
                          effectiveRate={effectiveRate}
                          onTogglePlay={() => handleTogglePlay(msg)}
                          onReplay={() => handleReplay(msg)}
                          onCycleSpeed={handleCycleSpeed}
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start gap-2.5" aria-label="Optimora Guide is thinking">
                <OptimoraGuideLogo size={26} className="shrink-0" />
                <div className="rounded-2xl rounded-bl-sm bg-[var(--surface-2)] border border-[var(--border)] px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Live Read-Along Captions Strip (when enabled & actively speaking) */}
          {showCaptions && (isSpeaking || isGeneratingAudio) && (
            <div
              className="px-3.5 py-2 border-t border-[var(--border)] bg-[var(--surface-2)] text-xs text-[var(--text)] flex items-center gap-2"
              aria-live="polite"
            >
              <Captions className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span className="line-clamp-2">
                {isGeneratingAudio ? 'Preparing natural voice note…' : activeCaptionText}
              </span>
            </div>
          )}

          {/* Quick-Reply Chips */}
          <div
            className="px-3 py-2 border-t border-[var(--border)] bg-[var(--bg)] flex items-center gap-1.5 overflow-x-auto"
            aria-label="Quick questions"
          >
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => {
                  if (chip === 'Take the tour') startGuideTour();
                  else void askGuide(chip);
                }}
                className="min-h-[34px] px-3 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] text-xs font-medium text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Mic Status / Heard Transcript / Permission Notice */}
          {(micNotice || isListening || heardTranscript) && (
            <div
              className={`px-3.5 py-2 border-t border-[var(--border)] text-xs flex items-center gap-2 ${
                isListening
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                  : heardTranscript
                    ? 'bg-[var(--positive-soft)] text-[var(--positive)] font-medium'
                    : 'bg-[var(--warning-soft)] text-[var(--text)]'
              }`}
              role="status"
            >
              {isListening ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--negative)] animate-pulse" aria-hidden="true" />
                  <span>{heardTranscript ? `Hearing: "${heardTranscript}"` : 'Listening in English… speak now.'}</span>
                </>
              ) : heardTranscript ? (
                <span>{heardTranscript}</span>
              ) : (
                <span>{micNotice}</span>
              )}
            </div>
          )}

          {/* Composer & Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askGuide(input);
            }}
            className="p-3 border-t border-[var(--border)] bg-[var(--surface-2)]"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="optimora-guide-input" className="sr-only">
                Ask Optimora Guide a question
              </label>
              <input
                ref={inputRef}
                id="optimora-guide-input"
                type="text"
                value={input}
                onChange={(e) => {
                  // Immediately stop any active speech when user starts typing
                  if (isSpeaking || isGeneratingAudio || isPaused) {
                    stopAllAudio();
                  }
                  setInput(e.target.value);
                }}
                placeholder="Ask about headroom, Pause, Instagram grade..."
                disabled={loading}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />

              {recognitionSupported && (
                <button
                  type="button"
                  onClick={toggleMicrophone}
                  disabled={loading}
                  aria-pressed={isListening}
                  aria-label={isListening ? 'Stop listening' : 'Ask using microphone'}
                  title={isListening ? 'Stop listening' : 'Voice question (English)'}
                  className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors ${
                    isListening
                      ? 'bg-[var(--negative)] text-white border-transparent animate-pulse'
                      : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Mic className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:brightness-95"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 text-[11px] text-[var(--text-muted)] text-center">
              Prototype guide. Figures marked Illustrative are examples.
            </div>
          </form>
        </section>
      )}
    </div>
  );
};
