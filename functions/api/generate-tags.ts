type VideoFormat = 'video' | 'shorts' | 'live';
type VideoTone =
  | 'natural'
  | 'emotional'
  | 'educational'
  | 'entertaining'
  | 'professional'
  | 'trending';
type TagLanguage = 'bn' | 'en' | 'mixed' | 'banglish';

interface Env {
  GEMINI_API_KEY?: string;
  CUSTOM_AI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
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
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

let cachedModel: { name: string; expiresAt: number } | null = null;

function resolveApiKey(env: Env): string {
  for (const raw of [env.GEMINI_API_KEY, env.CUSTOM_AI_API_KEY]) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().replace(/^["']|["']$/g, '').trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') return trimmed;
  }
  return '';
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
}

function isAllowedScript(value: string): boolean {
  return !/[^\u0980-\u09FF\u0020-\u007E\u200C\u200D।–—’‘“”]/.test(value);
}

function normalizeHashtag(raw: string): string {
  const trimmed = raw.trim().replace(/^#+/, '').replace(/\s+/g, '');
  const cleaned = trimmed.replace(/[^\p{L}\p{M}\p{N}_]/gu, '');
  if (!cleaned || !isAllowedScript(cleaned)) return '';
  return `#${cleaned.slice(0, 60)}`;
}

function normalizeStudioTag(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^#+/, '')
    .replace(/[,;|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || !isAllowedScript(cleaned)) return '';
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
    const first = candidate.indexOf('{');
    const last = candidate.lastIndexOf('}');
    if (first >= 0 && last > first) {
      try {
        const sliced = JSON.parse(candidate.slice(first, last + 1));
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
  language: TagLanguage,
  count: number,
) {
  const hashtags = dedupe(coerceStringList(parsed.hashtags).map(normalizeHashtag).filter(Boolean)).slice(
    0,
    Math.max(10, Math.min(45, count + 5)),
  );
  const studioCandidates = dedupe(
    coerceStringList(parsed.studioTags).map(normalizeStudioTag).filter(Boolean),
  );
  const studioTags: string[] = [];
  let charTotal = 0;
  for (const tag of studioCandidates) {
    const nextLen = studioTags.length === 0 ? tag.length : charTotal + 2 + tag.length;
    if (nextLen > 485) break;
    studioTags.push(tag);
    charTotal = nextLen;
  }

  const rawGroups =
    parsed.groups && typeof parsed.groups === 'object' && !Array.isArray(parsed.groups)
      ? (parsed.groups as Record<string, unknown>)
      : {};

  const core = dedupe(coerceStringList(rawGroups.core).map(normalizeHashtag).filter(Boolean)).slice(0, 12);
  const mood = dedupe(coerceStringList(rawGroups.mood).map(normalizeHashtag).filter(Boolean)).slice(0, 12);
  const discovery = dedupe(coerceStringList(rawGroups.discovery).map(normalizeHashtag).filter(Boolean)).slice(0, 12);
  const longTail = dedupe(coerceStringList(rawGroups.longTail).map(normalizeHashtag).filter(Boolean)).slice(0, 12);

  const mergedHashtags =
    hashtags.length > 0
      ? hashtags
      : dedupe([...core, ...mood, ...discovery, ...longTail]).slice(0, count);

  if (mergedHashtags.length === 0 && studioTags.length === 0) return null;

  const chunk = Math.max(1, Math.ceil(mergedHashtags.length / 4));
  const groups = {
    core: core.length > 0 ? core : mergedHashtags.slice(0, chunk),
    mood: mood.length > 0 ? mood : mergedHashtags.slice(chunk, chunk * 2),
    discovery: discovery.length > 0 ? discovery : mergedHashtags.slice(chunk * 2, chunk * 3),
    longTail: longTail.length > 0 ? longTail : mergedHashtags.slice(chunk * 3),
  };

  const intentRaw = typeof parsed.intentSummary === 'string' ? parsed.intentSummary.trim() : '';
  const intentSummary =
    intentRaw && isAllowedScript(intentRaw)
      ? intentRaw.slice(0, 220)
      : language === 'en'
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
  const langLine =
    language === 'bn'
      ? 'Write hashtags, studioTags, intentSummary, and titleSuggestions in clean natural Bengali (বাংলা script only; keep matras intact, no Hindi/Gujarati/other scripts).'
      : language === 'en'
        ? 'Write hashtags, studioTags, intentSummary, and titleSuggestions in clean natural English (ASCII Latin letters only).'
        : language === 'banglish'
          ? 'Write hashtags and studioTags primarily in natural Banglish (Bengali words spelled cleanly in English Latin letters) mixed with clear English search phrases.'
          : 'Write a balanced natural mix of Bengali (বাংলা script, preserving all matras) and English hashtags and studioTags. Keep intentSummary and titleSuggestions natural in Bengali or bilingual.';

  const fmtLine =
    format === 'shorts'
      ? 'Optimize for YouTube Shorts discovery (concise vertical/shorts-friendly tags without spamming).'
      : format === 'live'
        ? 'Optimize for YouTube Live streams and podcasts (Q&A, long-session discovery).'
        : 'Optimize for standard long-form YouTube videos (search intent + browse discovery).';

  return [
    'You are a YouTube metadata specialist. Read the user video title or natural description and understand the real story, emotion, topic, and viewer intent.',
    fmtLine,
    `Target tone: ${tone}.`,
    langLine,
    `Generate about ${count} focused hashtags (each starting with # and without internal spaces) and 15 to 22 concise YouTube Studio search phrases (studioTags, NO # symbol, totaling under 480 characters).`,
    'Never use outdated years like 2024. Never include unrelated viral spam. Use ONLY clean Bengali and/or English Latin characters.',
    'Return ONLY a single valid JSON object with exact keys: {"intentSummary":"1 short sentence","hashtags":["#tag1"],"studioTags":["phrase 1"],"groups":{"core":["#..."],"mood":["#..."],"discovery":["#..."],"longTail":["#..."]},"titleSuggestions":["Clean title 1","Clean title 2"]}.',
  ].join('\n');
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

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function discoverFallbackModel(apiKey: string): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/models?pageSize=50`,
      { headers: { 'x-goog-api-key': apiKey } },
      LIST_MODELS_TIMEOUT_MS,
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { models?: Array<{ name?: string }> };
    const names = (json.models || [])
      .map((m) => (m.name || '').replace(/^models\//, ''))
      .filter((n) => n && !isExcludedModel(n) && (n.startsWith('gemini-3') || n.startsWith('gemini-4-') || n === FALLBACK_MODEL));
    return names.find((n) => n.includes('flash-lite')) || names.find((n) => n === FALLBACK_MODEL) || names[0] || null;
  } catch {
    return null;
  }
}

function thinkingLevelFor(model: string): 'minimal' | 'low' {
  return model === PRIMARY_MODEL || model === FALLBACK_MODEL ? 'minimal' : 'low';
}

function readInteractionText(data: Record<string, unknown>): string {
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text;
  }
  const steps = Array.isArray(data.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const step = steps[i] as { type?: string; content?: Array<{ type?: string; text?: string }> };
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      const joined = step.content
        .filter((c) => c?.type === 'text' && typeof c.text === 'string')
        .map((c) => c.text)
        .join('');
      if (joined.trim()) return joined;
    }
  }
  const outputs = Array.isArray(data.outputs) ? data.outputs : [];
  for (let i = outputs.length - 1; i >= 0; i -= 1) {
    const item = outputs[i] as { type?: string; text?: string };
    if (item?.type === 'text' && typeof item.text === 'string' && item.text.trim()) {
      return item.text;
    }
  }
  return '';
}

function readGenerateContentText(data: Record<string, unknown>): string {
  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  const first = candidates[0] as { content?: { parts?: Array<{ text?: string }> } } | undefined;
  const parts = Array.isArray(first?.content?.parts) ? first!.content!.parts : [];
  return parts
    .map((p) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();
}

async function callModel(
  apiKey: string,
  model: string,
  systemInstruction: string,
  prompt: string,
): Promise<{ text: string; status: number }> {
  const interactionRes = await fetchWithTimeout(
    `${API_BASE}/interactions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model,
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
        generation_config: { thinking_level: thinkingLevelFor(model) },
        response_format: { type: 'text', mime_type: 'application/json' },
      }),
    },
    REQUEST_TIMEOUT_MS,
  );

  if (interactionRes.ok) {
    const json = (await interactionRes.json()) as Record<string, unknown>;
    return { text: readInteractionText(json), status: 200 };
  }

  if (interactionRes.status === 404 || interactionRes.status === 405) {
    const fallbackRes = await fetchWithTimeout(
      `${API_BASE}/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      },
      REQUEST_TIMEOUT_MS,
    );
    if (fallbackRes.ok) {
      const json = (await fallbackRes.json()) as Record<string, unknown>;
      return { text: readGenerateContentText(json), status: 200 };
    }
    return { text: '', status: fallbackRes.status };
  }

  if (interactionRes.status === 400) {
    const errText = await interactionRes.text().catch(() => '');
    if (/API_KEY_INVALID|API key not valid/i.test(errText)) {
      return { text: '', status: 401 };
    }
  }

  return { text: '', status: interactionRes.status };
}

export function onRequestOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const apiKey = resolveApiKey(context.env || {});
  if (!apiKey) {
    return jsonResponse(
      {
        error: 'SERVICE_UNAVAILABLE',
        messageBn: 'ট্যাগ সেবাটি এখন সাময়িকভাবে প্রস্তুত নয়। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      },
      503,
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const raw = await context.request.text();
    if (raw.length > 64 * 1024) {
      return jsonResponse(
        {
          error: 'PROMPT_TOO_LONG',
          messageBn: 'অনুগ্রহ করে বর্ণনাটি ১৫০০ অক্ষরের মধ্যে রাখুন।',
        },
        400,
      );
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return jsonResponse(
      {
        error: 'INVALID_PROMPT',
        messageBn: 'কমপক্ষে ৩টি অক্ষরে ভিডিওর টাইটেল বা সংক্ষিপ্ত বর্ণনা লিখুন।',
      },
      400,
    );
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (prompt.length < 3) {
    return jsonResponse(
      {
        error: 'INVALID_PROMPT',
        messageBn: 'কমপক্ষে ৩টি অক্ষরে ভিডিওর টাইটেল বা সংক্ষিপ্ত বর্ণনা লিখুন।',
      },
      400,
    );
  }
  if (prompt.length > 1500) {
    return jsonResponse(
      {
        error: 'PROMPT_TOO_LONG',
        messageBn: 'অনুগ্রহ করে বর্ণনাটি ১৫০০ অক্ষরের মধ্যে রাখুন।',
      },
      400,
    );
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

  const candidates: string[] = [];
  if (cachedModel && cachedModel.expiresAt > Date.now()) candidates.push(cachedModel.name);
  for (const m of [PRIMARY_MODEL, FALLBACK_MODEL]) {
    if (!candidates.includes(m)) candidates.push(m);
  }

  let outputText = '';
  let lastStatus = 0;
  let allNotFound = true;

  for (const model of candidates) {
    try {
      const result = await callModel(apiKey, model, systemInstruction, prompt);
      lastStatus = result.status;
      if (result.status !== 404) allNotFound = false;
      if (result.text) {
        outputText = result.text;
        cachedModel = { name: model, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
        break;
      }
      if (result.status === 401 || result.status === 403 || result.status === 429) break;
    } catch (err) {
      allNotFound = false;
      lastStatus = err instanceof Error && err.name === 'AbortError' ? 504 : 502;
      if (lastStatus === 504) break;
    }
  }

  if (!outputText && allNotFound) {
    const discovered = await discoverFallbackModel(apiKey);
    if (discovered && !candidates.includes(discovered)) {
      try {
        const result = await callModel(apiKey, discovered, systemInstruction, prompt);
        lastStatus = result.status;
        if (result.text) {
          outputText = result.text;
          cachedModel = { name: discovered, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
        }
      } catch (err) {
        lastStatus = err instanceof Error && err.name === 'AbortError' ? 504 : 502;
      }
    }
  }

  if (!outputText) {
    if (lastStatus === 504) {
      return jsonResponse(
        { error: 'REQUEST_TIMEOUT', messageBn: 'অনুরোধটি সময়মতো সম্পন্ন হয়নি। আবার চেষ্টা করুন।' },
        504,
      );
    }
    if (lastStatus === 429) {
      return jsonResponse(
        { error: 'RATE_LIMITED', messageBn: 'একসাথে অনেক অনুরোধ এসেছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।' },
        429,
      );
    }
    if (lastStatus === 401 || lastStatus === 403) {
      return jsonResponse(
        { error: 'SERVICE_UNAVAILABLE', messageBn: 'ট্যাগ সেবাটি এখন সাময়িকভাবে অনুপলব্ধ। পরে আবার চেষ্টা করুন।' },
        503,
      );
    }
    return jsonResponse(
      { error: 'GENERATION_FAILED', messageBn: 'ট্যাগ তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।' },
      502,
    );
  }

  const parsed = extractJsonObject(outputText);
  if (!parsed) {
    return jsonResponse(
      { error: 'INVALID_RESPONSE', messageBn: 'ট্যাগের উত্তরটি সঠিকভাবে পড়া যায়নি। আবার চেষ্টা করুন।' },
      502,
    );
  }

  const data = sanitizePayload(parsed, language, count);
  if (!data) {
    return jsonResponse(
      { error: 'INVALID_RESPONSE', messageBn: 'পর্যাপ্ত মানসম্মত ট্যাগ তৈরি হয়নি। একটু বিস্তারিত লিখে আবার চেষ্টা করুন।' },
      502,
    );
  }

  return jsonResponse({ data }, 200);
}
