export type VoiceStyleId = 'calm' | 'normal' | 'quick';
export type PlayerSpeed = 0.8 | 1 | 1.25 | 1.5;

export interface VoiceStyleConfig {
  id: VoiceStyleId;
  label: string;
  rate: number;
  geminiPromptStyle: string;
}

export const VOICE_STYLES: Record<VoiceStyleId, VoiceStyleConfig> = {
  calm: {
    id: 'calm',
    label: 'Calm (0.9)',
    rate: 0.9,
    geminiPromptStyle: 'Warm, unhurried, gentle conversational guide speaking clearly in English',
  },
  normal: {
    id: 'normal',
    label: 'Normal (0.95)',
    rate: 0.95,
    geminiPromptStyle: 'Warm, friendly, natural conversational guide with clear pacing in English',
  },
  quick: {
    id: 'quick',
    label: 'Quick (1.1)',
    rate: 1.1,
    geminiPromptStyle: 'Crisp, upbeat, friendly conversational guide in clear English',
  },
};

export interface GeminiVoiceOption {
  id: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  label: string;
}

export const GEMINI_VOICE_OPTIONS: GeminiVoiceOption[] = [
  { id: 'Kore', label: 'Kore (Studio English · Warm)' },
  { id: 'Zephyr', label: 'Zephyr (Studio English · Bright)' },
  { id: 'Puck', label: 'Puck (Studio English · Conversational)' },
  { id: 'Charon', label: 'Charon (Studio English · Calm Deep)' },
];

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(n: number): string {
  const num = Math.floor(Math.abs(n));
  if (num < 20) return ONES[num] ?? String(num);
  if (num < 100) {
    const t = Math.floor(num / 10);
    const o = num % 10;
    return o === 0 ? TENS[t] : `${TENS[t]}-${ONES[o]}`;
  }
  if (num < 1000) {
    const h = Math.floor(num / 100);
    const rem = num % 100;
    return rem === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${intToWords(rem)}`;
  }
  if (num < 1000000) {
    const k = Math.floor(num / 1000);
    const rem = num % 1000;
    return rem === 0 ? `${intToWords(k)} thousand` : `${intToWords(k)} thousand ${intToWords(rem)}`;
  }
  return String(num);
}

export function decimalToWords(raw: string): string {
  const negative = raw.startsWith('-');
  const clean = raw.replace(/^-/, '');
  const parts = clean.split('.');
  const whole = Number(parts[0]);
  if (!Number.isFinite(whole)) return raw;

  const wholeWords = intToWords(whole);
  let out = negative ? `minus ${wholeWords}` : wholeWords;
  if (parts.length === 2 && parts[1].length > 0) {
    const fracDigits = parts[1]
      .split('')
      .map((d) => ONES[Number(d)] ?? d)
      .join(' ');
    out += ` point ${fracDigits}`;
  }
  return out;
}

function currencyToWords(negative: boolean, numStr: string, unitChar?: string): string {
  const prefix = negative ? 'negative ' : '';
  const unit = (unitChar || '').toUpperCase();
  if (unit === 'B') {
    return `${prefix}${decimalToWords(numStr)} billion dollars`;
  }
  if (unit === 'M') {
    return `${prefix}${decimalToWords(numStr)} million dollars`;
  }
  if (unit === 'K') {
    return `${prefix}${decimalToWords(numStr)} thousand dollars`;
  }
  if (numStr.includes('.')) {
    const [wholeStr, centsStr] = numStr.split('.');
    const wholeNum = Number(wholeStr);
    if (centsStr.length === 2 && wholeNum > 0) {
      const centsNum = Number(centsStr);
      const dollarsPart = `${intToWords(wholeNum)} ${wholeNum === 1 ? 'dollar' : 'dollars'}`;
      if (centsNum === 0) return `${prefix}${dollarsPart}`;
      const centsPart = `${intToWords(centsNum)} ${centsNum === 1 ? 'cent' : 'cents'}`;
      return `${prefix}${dollarsPart} and ${centsPart}`;
    }
    return `${prefix}${decimalToWords(numStr)} dollars`;
  }
  const n = Number(numStr);
  return `${prefix}${intToWords(n)} ${n === 1 ? 'dollar' : 'dollars'}`;
}

/**
 * Converts numbers, currency, percentages, and technical abbreviations into a warm,
 * spoken-friendly English script meant specifically to be heard aloud.
 */
export function convertToSpokenScript(displayText: string, opener?: string): string {
  let s = displayText
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\u2009/g, ' ')
    .trim();

  // Quarter & fiscal labels: Q3 FY26 -> the third quarter of fiscal twenty twenty-six; Q3 2026 -> the third quarter of twenty twenty-six
  s = s.replace(/\bQ([1-4])\s*FY\s*20(\d{2})\b/gi, (_m, q, yy) => {
    const ord = ['first', 'second', 'third', 'fourth'][Number(q) - 1];
    return `the ${ord} quarter of fiscal twenty ${intToWords(Number(yy))}`;
  });
  s = s.replace(/\bQ([1-4])\s*FY\s*(\d{2})\b/gi, (_m, q, yy) => {
    const ord = ['first', 'second', 'third', 'fourth'][Number(q) - 1];
    return `the ${ord} quarter of fiscal twenty ${intToWords(Number(yy))}`;
  });
  s = s.replace(/\bQ([1-4])\s+20(\d{2})\b/gi, (_m, q, yy) => {
    const ord = ['first', 'second', 'third', 'fourth'][Number(q) - 1];
    return `the ${ord} quarter of twenty ${intToWords(Number(yy))}`;
  });
  s = s.replace(/\bFY\s*20(\d{2})\b/gi, (_m, yy) => `fiscal twenty ${intToWords(Number(yy))}`);
  s = s.replace(/\bFY\s*(\d{2})\b/gi, (_m, yy) => `fiscal twenty ${intToWords(Number(yy))}`);

  // Range with currency: $135B–$145B -> one hundred thirty-five to one hundred forty-five billion dollars
  s = s.replace(/\$(\d+(?:\.\d+)?)\s*([BM])?\s*[–—-]\s*\$(\d+(?:\.\d+)?)\s*([BM])\b/gi, (_m, a, ua, b, ub) => {
    const unitWord = (ub || ua || '').toUpperCase() === 'B' ? ' billion dollars' : ' million dollars';
    return `${decimalToWords(a)} to ${decimalToWords(b)}${unitWord}`;
  });

  // Per 1k tasks pattern: $12.20 per 1k -> twelve dollars and twenty cents per thousand
  s = s.replace(/(-?)\$(\d+(?:\.\d+)?)\s*(?:\/|per)\s*1k\b/gi, (_m, neg, num) => {
    return `${currencyToWords(neg === '-', num)} per thousand`;
  });
  s = s.replace(/\bper\s+1k\b/gi, 'per thousand');
  s = s.replace(/\b1k\b/gi, 'one thousand');

  // Single currency amounts: -$2.12B, $8.4 B, $0.004
  s = s.replace(/(-?)\$(\d+(?:\.\d+)?)\s*([BMK])?\b/gi, (_m, neg, num, unit) =>
    currencyToWords(neg === '-', num, unit),
  );

  // Percentage ranges: 5–8% or 5-8% -> five to eight percent
  s = s.replace(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)\s*%/g, (_m, a, b) => {
    return `${decimalToWords(a)} to ${decimalToWords(b)} percent`;
  });

  // Single percentages: 39% -> thirty-nine percent
  s = s.replace(/(-?\d+(?:\.\d+)?)\s*%/g, (_m, num) => {
    return `${decimalToWords(num)} percent`;
  });

  // Billions/millions shorthand without $: 3.64B -> three point six four billion; 500M+ -> over five hundred million
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*B\+/gi, (_m, n) => `over ${decimalToWords(n)} billion`);
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*B\b/g, (_m, n) => `${decimalToWords(n)} billion`);
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*M\+/gi, (_m, n) => `over ${decimalToWords(n)} million`);
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*M\b/g, (_m, n) => `${decimalToWords(n)} million`);

  // Ratios and scores like 3/3 or 85.3/100 or 4.5 yrs
  s = s.replace(
    /\b(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\b/g,
    (_m, a, b) => `${decimalToWords(a)} out of ${decimalToWords(b)}`,
  );
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*yrs?\b/gi, (_m, n) => `${decimalToWords(n)} years`);
  s = s.replace(/\b10x\b/gi, 'ten times');

  // Expand abbreviations gently on first use & replace stiff symbols
  const expansions: Array<[RegExp, string]> = [
    [/\bCapEx\b|\bcapex\b/g, 'capital spending'],
    [/\bNet FCF\b/gi, 'net free cash flow'],
    [/\bFCF\b/g, 'free cash flow'],
    [/\bOCF\b/g, 'operating cash flow'],
    [/\bROI\b/g, 'return on investment'],
    [/\bFoA\b/g, 'Family of Apps'],
    [/\bRL\b/g, 'Reality Labs'],
    [/\bDAP\b/g, 'daily active people'],
    [/\bMAUs?\b/g, 'monthly active users'],
    [/\bARPU\b/g, 'average revenue per user'],
    [/\bMTIA\b/g, 'custom M T I A chips'],
    [/\bP&L\b/gi, 'profit and loss'],
    [/\bGPUs?\b/g, 'G P Us'],
    [/\bSMB(s)?\b/gi, 'small businesses'],
    [/\b(\d+)\s*x\s*(\d+)\b/gi, '$1 by $2'],
    [/\s+x\s+/g, ' times '],
    [/\s+\/\s+/g, ' divided by '],
    [/—|–/g, ', '],
  ];
  for (const [pattern, replacement] of expansions) {
    s = s.replace(pattern, replacement);
  }

  // Remaining standalone small numbers inside sentences (skip years >= 2000 handled naturally)
  s = s.replace(/\b(\d{1,3}(?:\.\d+)?)\b/g, (m) => {
    const val = Number(m);
    if (val >= 2000 && val <= 2099) return m;
    return decimalToWords(m);
  });

  // Gentle contractions & warmer phrasing
  s = s
    .replace(/\bIt is\b/g, "It's")
    .replace(/\bit is\b/g, "it's")
    .replace(/\bThat is\b/g, "That's")
    .replace(/\bthat is\b/g, "that's")
    .replace(/\bYou will\b/g, "You'll")
    .replace(/\byou will\b/g, "you'll")
    .replace(/\bYou are\b/g, "You're")
    .replace(/\bdoes not\b/g, "doesn't")
    .replace(/\bdo not\b/g, "don't")
    .replace(/\bcannot\b/g, "can't")
    .replace(/\bRecommended action:\s*/gi, "Here's the next step: ")
    .replace(/\s+/g, ' ')
    .trim();

  if (opener) {
    const lowerFirst = s.toLowerCase();
    const startsWithGreeting =
      lowerFirst.startsWith('hi') ||
      lowerFirst.startsWith('sure') ||
      lowerFirst.startsWith('good question') ||
      lowerFirst.startsWith('stop ');
    if (!startsWithGreeting) {
      s = `${opener} ${s}`;
    }
  }

  return s;
}

export const CONVERSATIONAL_OPENERS = [
  'Sure.',
  'Good question.',
  "Here's how it works.",
  'Of course.',
  'Great question.',
];

export interface ParsedSentence {
  text: string;
  isQuestion: boolean;
  paragraphBreakAfter: boolean;
}

export function splitIntoParagraphSentences(text: string): ParsedSentence[] {
  const paragraphs = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const result: ParsedSentence[] = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const para = paragraphs[pIdx];
    // Split on sentence punctuation followed by whitespace + start of next sentence, preserving abbreviations/decimals
    const rawParts = para.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || [para];
    const cleaned = rawParts.map((part) => part.trim()).filter(Boolean);

    for (let sIdx = 0; sIdx < cleaned.length; sIdx += 1) {
      const sentence = cleaned[sIdx];
      result.push({
        text: sentence,
        isQuestion: sentence.endsWith('?'),
        paragraphBreakAfter: sIdx === cleaned.length - 1 && pIdx < paragraphs.length - 1,
      });
    }
  }

  return result;
}

/**
 * Ranks available SpeechSynthesis voices by naturalness for English listeners:
 * 1. Voices containing "Natural" or "Online" (e.g., Microsoft Aria, Jenny, Guy)
 * 2. Google US English or Google UK English
 * 3. Any en-US or en-GB voice
 * 4. Any English voice
 */
export function rankEnglishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  const tierScore = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    const isUsOrGb = lang.startsWith('en-us') || lang.startsWith('en-gb');

    if (name.includes('natural') || name.includes('online')) {
      return isUsOrGb ? 100 : 90;
    }
    if (name.includes('google us english') || name.includes('google uk english')) {
      return 80;
    }
    if (isUsOrGb) {
      return lang.startsWith('en-us') ? 65 : 60;
    }
    return 40;
  };

  return [...english].sort((a, b) => {
    const diff = tierScore(b) - tierScore(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}
