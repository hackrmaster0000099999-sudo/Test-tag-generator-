import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type VideoFormat = 'video' | 'shorts' | 'live';
type VideoTone =
  | 'natural'
  | 'emotional'
  | 'educational'
  | 'entertaining'
  | 'professional'
  | 'trending';
type TagLanguage = 'bn' | 'en' | 'mixed' | 'banglish';

interface TagGroups {
  core: string[];
  mood: string[];
  discovery: string[];
  longTail: string[];
}

interface GeneratedResultPayload {
  hashtags: string[];
  studioTags: string[];
  groups: TagGroups;
  intentSummary: string;
  titleSuggestions: string[];
}

const VALID_FORMATS = new Set<VideoFormat>(['video', 'shorts', 'live']);
const VALID_TONES = new Set<VideoTone>([
  'natural',
  'emotional',
  'educational',
  'entertaining',
  'professional',
  'trending',
]);
const VALID_LANGUAGES = new Set<TagLanguage>(['bn', 'en', 'mixed', 'banglish']);

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-helium';
const MODEL_CACHE_TTL_MS = 30 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 12_000;
const LIST_MODELS_TIMEOUT_MS = 5_000;

let cachedModel: { name: string; expiresAt: number } | null = null;

function resolveApiKey(): string {
  const candidates = [process.env.GEMINI_API_KEY, process.env.CUSTOM_AI_API_KEY];
  for (const value of candidates) {
    if (typeof value !== 'string') continue;
    const trimmed = value.trim().replace(/^["']|["']$/g, '').trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return '';
}

function createClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: REQUEST_TIMEOUT_MS,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  return new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => {
      const err = new Error('REQUEST_TIMEOUT');
      (err as { code?: string; status?: number }).code = 'REQUEST_TIMEOUT';
      (err as { code?: string; status?: number }).status = 504;
      reject(err);
    }, ms);
    promise.then(
      (value) => {
        if (timer) clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        if (timer) clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function isAllowedScript(value: string): boolean {
  return !/[^\u0980-\u09FF\u0020-\u007E\u200C\u200D।–—’‘“”]/.test(value);
}

function normalizeHashtag(raw: string): string {
  const trimmed = raw.trim().replace(/^#+/, '').replace(/\s+/g, '');
  const cleaned = trimmed.replace(/[^\p{L}\p{M}\p{N}_]/gu, '');
  if (!cleaned) return '';
  if (!isAllowedScript(cleaned)) return '';
  return `#${cleaned.slice(0, 60)}`;
}

function normalizeStudioTag(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^#+/, '')
    .replace(/[,;|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (!isAllowedScript(cleaned)) return '';
  return cleaned.slice(0, 60);
}

function coerceStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === 'string')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function dedupe(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    const parsed = JSON.parse(candidate);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        const sliced = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
        return sliced && typeof sliced === 'object' && !Array.isArray(sliced)
          ? (sliced as Record<string, unknown>)
          : null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function sanitizePayload(
  parsed: Record<string, unknown>,
  fallbackLanguage: TagLanguage,
  targetCount: number,
): GeneratedResultPayload | null {
  const rawHashtags = coerceStringList(parsed.hashtags);
  const rawStudioTags = coerceStringList(parsed.studioTags);
  const rawGroups =
    parsed.groups && typeof parsed.groups === 'object' && !Array.isArray(parsed.groups)
      ? (parsed.groups as Record<string, unknown>)
      : {};

  const hashtags = dedupe(rawHashtags.map(normalizeHashtag).filter(Boolean)).slice(
    0,
    Math.max(10, Math.min(45, targetCount + 5)),
  );

  let studioTags = dedupe(rawStudioTags.map(normalizeStudioTag).filter(Boolean));
  const boundedStudio: string[] = [];
  let charTotal = 0;
  for (const tag of studioTags) {
    const nextLen = boundedStudio.length === 0 ? tag.length : charTotal + 2 + tag.length;
    if (nextLen > 485) break;
    boundedStudio.push(tag);
    charTotal = nextLen;
  }
  studioTags = boundedStudio;

  const core = dedupe(coerceStringList(rawGroups.core).map(normalizeHashtag).filter(Boolean)).slice(0, 12);
  const mood = dedupe(coerceStringList(rawGroups.mood).map(normalizeHashtag).filter(Boolean)).slice(0, 12);
  const discovery = dedupe(
    coerceStringList(rawGroups.discovery).map(normalizeHashtag).filter(Boolean),
  ).slice(0, 12);
  const longTail = dedupe(
    coerceStringList(rawGroups.longTail).map(normalizeHashtag).filter(Boolean),
  ).slice(0, 12);

  const mergedHashtags =
    hashtags.length > 0
      ? hashtags
      : dedupe([...core, ...mood, ...discovery, ...longTail]).slice(0, targetCount);

  if (mergedHashtags.length === 0 && studioTags.length === 0) {
    return null;
  }

  // Ensure groups always have useful subsets even if model left them sparse
  const chunkSize = Math.max(1, Math.ceil(mergedHashtags.length / 4));
  const groups: TagGroups = {
    core: core.length > 0 ? core : mergedHashtags.slice(0, chunkSize),
    mood: mood.length > 0 ? mood : mergedHashtags.slice(chunkSize, chunkSize * 2),
    discovery: discovery.length > 0 ? discovery : mergedHashtags.slice(chunkSize * 2, chunkSize * 3),
    longTail: longTail.length > 0 ? longTail : mergedHashtags.slice(chunkSize * 3),
  };

  const intentRaw = typeof parsed.intentSummary === 'string' ? parsed.intentSummary.trim() : '';
  const intentSummary =
    intentRaw && isAllowedScript(intentRaw)
      ? intentRaw.slice(0, 220)
      : fallbackLanguage === 'en'
        ? 'Focused tags matched to your video topic, mood, and viewer search intent.'
        : 'আপনার ভিডিওর বিষয়, অনুভূতি ও দর্শকের সার্চ উদ্দেশ্য অনুযায়ী বাছাই করা ট্যাগ।';

  const titleSuggestions = coerceStringList(parsed.titleSuggestions)
    .filter((t) => isAllowedScript(t))
    .map((t) => t.slice(0, 100))
    .slice(0, 3);

  return {
    hashtags: mergedHashtags,
    studioTags,
    groups,
    intentSummary,
    titleSuggestions,
  };
}

function buildSystemInstruction(
  format: VideoFormat,
  tone: VideoTone,
  language: TagLanguage,
  count: number,
): string {
  const languageDirective =
    language === 'bn'
      ? 'Write hashtags, studioTags, intentSummary, and titleSuggestions in clean natural Bengali (বাংলা script only; keep matras intact, no Hindi/Gujarati/other scripts).'
      : language === 'en'
        ? 'Write hashtags, studioTags, intentSummary, and titleSuggestions in clean natural English (ASCII Latin letters only).'
        : language === 'banglish'
          ? 'Write hashtags and studioTags primarily in natural Banglish (Bengali words spelled cleanly in English Latin letters) mixed with clear English search phrases.'
          : 'Write a balanced natural mix of Bengali (বাংলা script, preserving all matras) and English hashtags and studioTags. Keep intentSummary and titleSuggestions natural in Bengali or bilingual.';

  const formatDirective =
    format === 'shorts'
      ? 'Optimize for YouTube Shorts discovery (include concise vertical/shorts-friendly tags without spamming).'
      : format === 'live'
        ? 'Optimize for YouTube Live streams and podcasts (long-session discovery, Q&A, discussion context).'
        : 'Optimize for standard long-form YouTube videos (search intent + browse discovery).';

  return [
    'You are a YouTube metadata specialist. Read the user video title or natural description and understand the real story, emotion, topic, and viewer intent.',
    formatDirective,
    `Target tone: ${tone}.`,
    languageDirective,
    `Generate about ${count} focused hashtags (each starting with # and without internal spaces) and 15 to 22 concise YouTube Studio search phrases (studioTags, NO # symbol, comma-friendly natural phrases totaling under 480 characters).`,
    'Never use outdated years like 2024. Never include unrelated viral spam. Use ONLY clean Bengali and/or English Latin characters.',
    'Return ONLY a single valid JSON object with these exact keys:',
    '{"intentSummary":"1 short sentence","hashtags":["#tag1","#tag2"],"studioTags":["search phrase 1","search phrase 2"],"groups":{"core":["#..."],"mood":["#..."],"discovery":["#..."],"longTail":["#..."]},"titleSuggestions":["Clean non-clickbait title 1","Clean non-clickbait title 2"]}',
    'No markdown fences, no extra commentary.',
  ].join('\n');
}

function getThinkingLevel(modelName: string): 'minimal' | 'low' {
  if (modelName === PRIMARY_MODEL || modelName === FALLBACK_MODEL) {
    return 'minimal';
  }
  return 'low';
}

function extractStatusCode(err: unknown): number {
  if (!err || typeof err !== 'object') return 0;
  const e = err as { status?: number; statusCode?: number; code?: string | number; message?: string };
  if (typeof e.status === 'number') return e.status;
  if (typeof e.statusCode === 'number') return e.statusCode;
  if (typeof e.code === 'number') return e.code;
  const msg = String(e.message || '');
  const match = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return match ? Number(match[1]) : 0;
}

function isExcludedModel(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    /(?:^|[-_/])(1\.5|2\.0|2\.5)(?:[-_/.]|$)/.test(lower) ||
    lower.includes('gemini-pro') ||
    lower.includes('image') ||
    lower.includes('video') ||
    lower.includes('omni') ||
    lower.includes('audio') ||
    lower.includes('tts') ||
    lower.includes('transcribe') ||
    lower.includes('live') ||
    lower.includes('lyria') ||
    lower.includes('embedding') ||
    lower.includes('decision') ||
    lower.includes('genie') ||
    lower.includes('agent') ||
    lower.includes('research')
  );
}

async function discoverFallbackModel(ai: GoogleGenAI): Promise<string | null> {
  try {
    const pager = await withTimeout(ai.models.list(), LIST_MODELS_TIMEOUT_MS);
    const names: string[] = [];
    for await (const m of pager as AsyncIterable<{ name?: string }>) {
      if (typeof m?.name === 'string') {
        const clean = m.name.replace(/^models\//, '');
        if (!isExcludedModel(clean) && (clean.startsWith('gemini-3') || clean.startsWith('gemini-4-') || clean === FALLBACK_MODEL)) {
          names.push(clean);
        }
      }
      if (names.length >= 20) break;
    }
    return names.find((n) => n.includes('flash-lite')) || names.find((n) => n === FALLBACK_MODEL) || names[0] || null;
  } catch {
    return null;
  }
}

async function runGeneration(
  ai: GoogleGenAI,
  model: string,
  systemInstruction: string,
  prompt: string,
): Promise<string> {
  const interaction = await withTimeout(
    ai.interactions.create({
      model,
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: getThinkingLevel(model),
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      },
    }),
    REQUEST_TIMEOUT_MS,
  );
  return interaction.output_text ?? '';
}

function sendError(res: Response, status: number, error: string, messageBn: string): void {
  res.status(status).json({ error, messageBn });
}

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '64kb' }));

app.post('/api/generate-tags', async (req: Request, res: Response) => {
  const apiKey = resolveApiKey();
  if (!apiKey) {
    sendError(
      res,
      503,
      'SERVICE_UNAVAILABLE',
      'ট্যাগ সেবাটি এখন সাময়িকভাবে প্রস্তুত নয়। কিছুক্ষণ পর আবার চেষ্টা করুন।',
    );
    return;
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';

  if (prompt.length < 3) {
    sendError(
      res,
      400,
      'INVALID_PROMPT',
      'কমপক্ষে ৩টি অক্ষরে ভিডিওর টাইটেল বা সংক্ষিপ্ত বর্ণনা লিখুন।',
    );
    return;
  }
  if (prompt.length > 1500) {
    sendError(
      res,
      400,
      'PROMPT_TOO_LONG',
      'অনুগ্রহ করে বর্ণনাটি ১৫০০ অক্ষরের মধ্যে রাখুন।',
    );
    return;
  }

  const format: VideoFormat =
    typeof body.format === 'string' && VALID_FORMATS.has(body.format as VideoFormat)
      ? (body.format as VideoFormat)
      : 'video';
  const tone: VideoTone =
    typeof body.tone === 'string' && VALID_TONES.has(body.tone as VideoTone)
      ? (body.tone as VideoTone)
      : 'natural';
  const language: TagLanguage =
    typeof body.language === 'string' && VALID_LANGUAGES.has(body.language as TagLanguage)
      ? (body.language as TagLanguage)
      : 'mixed';
  const rawCount = Number(body.count);
  const count = Number.isFinite(rawCount) ? Math.max(5, Math.min(45, Math.round(rawCount))) : 25;

  const systemInstruction = buildSystemInstruction(format, tone, language, count);
  const ai = createClient(apiKey);

  const candidates: string[] = [];
  if (cachedModel && cachedModel.expiresAt > Date.now()) {
    candidates.push(cachedModel.name);
  }
  for (const name of [PRIMARY_MODEL, FALLBACK_MODEL]) {
    if (!candidates.includes(name)) candidates.push(name);
  }

  let outputText = '';
  let lastError: unknown = null;
  let allNotFound = true;

  for (const modelName of candidates) {
    try {
      outputText = await runGeneration(ai, modelName, systemInstruction, prompt);
      cachedModel = { name: modelName, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
      allNotFound = false;
      break;
    } catch (err) {
      lastError = err;
      const status = extractStatusCode(err);
      if (status !== 404) {
        allNotFound = false;
      }
      if (status === 401 || status === 403 || status === 429 || status === 504) {
        break;
      }
    }
  }

  if (!outputText && allNotFound) {
    const discovered = await discoverFallbackModel(ai);
    if (discovered && !candidates.includes(discovered)) {
      try {
        outputText = await runGeneration(ai, discovered, systemInstruction, prompt);
        cachedModel = { name: discovered, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
      } catch (err) {
        lastError = err;
      }
    }
  }

  if (!outputText) {
    const status = extractStatusCode(lastError);
    if (status === 504 || (lastError instanceof Error && lastError.message === 'REQUEST_TIMEOUT')) {
      sendError(
        res,
        504,
        'REQUEST_TIMEOUT',
        'অনুরোধটি সময়মতো সম্পন্ন হয়নি। আবার চেষ্টা করুন।',
      );
      return;
    }
    if (status === 429) {
      sendError(
        res,
        429,
        'RATE_LIMITED',
        'একসাথে অনেক অনুরোধ এসেছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।',
      );
      return;
    }
    if (status === 401 || status === 403) {
      sendError(
        res,
        503,
        'SERVICE_UNAVAILABLE',
        'ট্যাগ সেবাটি এখন সাময়িকভাবে অনুপলব্ধ। পরে আবার চেষ্টা করুন।',
      );
      return;
    }
    sendError(
      res,
      502,
      'GENERATION_FAILED',
      'ট্যাগ তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    );
    return;
  }

  const parsed = extractJsonObject(outputText);
  if (!parsed) {
    sendError(
      res,
      502,
      'INVALID_RESPONSE',
      'ট্যাগের উত্তরটি সঠিকভাবে পড়া যায়নি। আবার চেষ্টা করুন।',
    );
    return;
  }

  const data = sanitizePayload(parsed, language, count);
  if (!data) {
    sendError(
      res,
      502,
      'INVALID_RESPONSE',
      'পর্যাপ্ত মানসম্মত ট্যাগ তৈরি হয়নি। একটু বিস্তারিত লিখে আবার চেষ্টা করুন।',
    );
    return;
  }

  res.status(200).json({ data });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
