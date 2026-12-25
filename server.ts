import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CHAT_MODEL_ID = 'gemini-4-hydrogen';
const TTS_MODEL_ID = 'gemini-3.8-flash-lite-tts';
const REQUEST_TIMEOUT_MS = 15000;

const OFF_TOPIC_REFUSAL =
  'I can only help with Meta Optimora. Try asking how the cash headroom calculator works.';

const ALLOWED_TTS_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

// Module-scope v1beta audio client for Gemini TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatRequestBody {
  message?: unknown;
  history?: unknown;
  modelContext?: unknown;
  localKbHint?: unknown;
}

interface TtsRequestBody {
  text?: unknown;
  style?: unknown;
  voiceName?: unknown;
}

function buildSystemInstruction(modelContext: unknown, localKbHint: unknown): string {
  const serializedContext =
    modelContext && typeof modelContext === 'object'
      ? JSON.stringify(modelContext, null, 2)
      : 'No live state provided.';

  const hintText = typeof localKbHint === 'string' && localKbHint.trim() ? localKbHint.trim() : '';

  return [
    'You are "Optimora Guide", the warm, helpful built-in guide for the Meta Optimora web application.',
    '',
    '=== STRICT SCOPE & BEHAVIOR RULES ===',
    '1. Answer ONLY questions about Meta Optimora: its calculators, sections, sliders, scenarios (Low, Base, High, Custom), formulas, capital gates (Scale, Optimize, Partner/Lease, Pause), glossary terms, data labels (Reported, Guidance, Estimate, Analyst view, Illustrative), the Product Report Card (10 Meta products, weighted criteria, grades, capability, fix priority), exports, and tour.',
    `2. If asked ANYTHING outside this website (stock picks, investment advice, weather, coding, general news), reply with this exact sentence and nothing else: "${OFF_TOPIC_REFUSAL}"`,
    '3. Never give investment advice.',
    '4. Voice & tone: English only, calm, warm, plain words, short sentences under 18 words each, using contractions ("it\'s", "you\'ll", "that\'s"). Prefer "Here\'s how it works" over stiff phrasing.',
    '5. Length: Keep every answer strictly UNDER 70 WORDS unless the user explicitly asks for more detail ("more detail", "longer", "elaborate").',
    '6. Live awareness: Read LIVE APP STATE below and quote the user\'s actual numbers, active scenario, and current Product Report Card grades/weights.',
    '7. Transparency: Explain clearly that single-product P&L not broken out by Meta reads "Not disclosed" and relies on segment results, user counts, and capex proxies.',
    '',
    '=== APP FORMULAS & FACTS ===',
    '- Cash headroom = Capex Base x (Utilization + Routing + Timing). Target range: 5-8%.',
    '- Workload router: Routed Cost = Direct Large + Small Tier + Escalations. Pass rate <= Cost_small / Cost_large triggers False economy.',
    '- Capital gates: Scale, Optimize, Partner/Lease, Pause based on utilization & payback hurdles.',
    '- Cash-flow bridge: Net FCF = Operating Cash Flow - Capex + Efficiency Saved + AI Revenue.',
    '- Board scorecard: Healthy (3/3), Watch (2/3), At risk (0-1/3).',
    '- Product Report Card (as of Oct 21, 2026): 10 products scored 0-100 across Growth, Monetization, AI Fit, Cost/Capital discipline, and Competitive moat. Grades: A (80+), B (65-79), C (50-64), D (<50). Fix priority = Upside x Capability.',
    '',
    '=== LIVE APP STATE ===',
    serializedContext,
    ...(hintText ? ['', '=== REFERENCE GROUNDING ANSWER ===', hintText] : []),
  ].join('\n');
}

function buildInputPrompt(message: string, history: ChatHistoryTurn[]): string {
  const recent = history.slice(-6);
  if (recent.length === 0) return message;
  const transcript = recent
    .map((t) => `${t.role === 'user' ? 'Visitor' : 'Optimora Guide'}: ${t.text}`)
    .join('\n');
  return `Recent chat:\n${transcript}\n\nVisitor question: ${message}`;
}

async function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callGeminiChatWithRetry(
  ai: GoogleGenAI,
  systemInstruction: string,
  inputPrompt: string,
): Promise<string> {
  const runOnce = async () => {
    const interaction = await withTimeout(
      ai.interactions.create({
        model: CHAT_MODEL_ID,
        system_instruction: systemInstruction,
        input: inputPrompt,
        store: false,
      }),
      REQUEST_TIMEOUT_MS,
      'Gemini chat timed out after 15 seconds.',
    );
    const reply = typeof interaction.output_text === 'string' ? interaction.output_text.trim() : '';
    if (!reply) throw new Error('Empty response from Gemini.');
    return reply;
  };

  try {
    return await runOnce();
  } catch {
    return await runOnce();
  }
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
    res.json({
      ok: true,
      hasGeminiKey: hasKey,
      ttsSupported: hasKey,
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as ChatRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }
    if (message.length > 2000) {
      res.status(400).json({ error: 'Question is too long (max 2,000 characters).' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.json({
        fallback: true,
        reason: 'no_api_key',
        friendlyNotice: 'Answered using the built-in Optimora Guide knowledge base.',
      });
      return;
    }

    const history: ChatHistoryTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is ChatHistoryTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as ChatHistoryTurn).role === 'user' || (item as ChatHistoryTurn).role === 'assistant') &&
              typeof (item as ChatHistoryTurn).text === 'string' &&
              (item as ChatHistoryTurn).text.trim().length > 0,
          )
          .map((item) => ({
            role: item.role,
            text: item.text.slice(0, 2000),
          }))
      : [];

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const systemInstruction = buildSystemInstruction(body.modelContext, body.localKbHint);
      const inputPrompt = buildInputPrompt(message, history);
      const reply = await callGeminiChatWithRetry(ai, systemInstruction, inputPrompt);

      res.json({
        reply,
        fallback: false,
      });
    } catch {
      res.json({
        fallback: true,
        reason: 'gemini_unavailable',
        friendlyNotice: 'Answered using the built-in Optimora Guide knowledge base.',
      });
    }
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.json({ fallback: true, reason: 'no_api_key' });
      return;
    }

    const body = (req.body ?? {}) as TtsRequestBody;
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    if (!rawText) {
      res.status(400).json({ error: 'Text is required for speech generation.' });
      return;
    }

    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_TTS_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';

    const stylePrompt =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim().slice(0, 160)
        : 'Warm, calm, conversational English guide speaking naturally';

    try {
      const interaction = await withTimeout(
        audioAi.interactions.create({
          model: TTS_MODEL_ID,
          input: [
            {
              type: 'text',
              text: rawText.slice(0, 1200),
              annotations: [
                {
                  type: 'speech_metadata',
                  style: stylePrompt,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'en-US',
                voice: voiceName,
              },
            ],
          },
          store: false,
        }),
        REQUEST_TIMEOUT_MS,
        'Gemini TTS timed out after 15 seconds.',
      );

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.json({ fallback: true, reason: 'empty_audio' });
        return;
      }

      res.json({
        fallback: false,
        mimeType: 'audio/wav',
        audioBase64: audio.data,
        voiceUsed: voiceName,
      });
    } catch {
      res.json({ fallback: true, reason: 'tts_unavailable' });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meta Optimora server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
