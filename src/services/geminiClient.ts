// geminiClient.ts — direct calls to the Gemini REST API using the user's own key.
// The key is read from keyVault right before each request and never logged.

import { loadKey } from './keyVault';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const TIMEOUT_MS = 30_000;

export const DEFAULT_MODEL = 'gemini-flash-lite-latest';
const LS_MODEL = 'lk-model';
const LS_USAGE = 'lk-usage';
const LS_MODELS_CACHE = 'lk-models-cache';

// ---------- errors (Arabic messages for the UI) ----------
export type GeminiErrorCode =
  | 'no_key' | 'invalid_key' | 'quota' | 'offline' | 'timeout'
  | 'blocked' | 'model_not_found' | 'unknown';

const MESSAGES: Record<GeminiErrorCode, string> = {
  no_key: 'لم يتم إدخال مفتاح Gemini بعد. أضفه من الإعدادات.',
  invalid_key: 'المفتاح غير صالح. تأكد من نسخه كاملاً دون مسافات.',
  quota: 'تم استهلاك الحصة المجانية للمفتاح. جرّب لاحقاً أو أضف مفتاحاً احتياطياً.',
  offline: 'لا يوجد اتصال بالإنترنت.',
  timeout: 'استغرق الطلب وقتاً طويلاً. حاول مرة أخرى.',
  blocked: 'تعذّر الرد على هذه الرسالة. جرّب صياغة أخرى.',
  model_not_found: 'النموذج المختار غير متاح. اضغط «تحديث النماذج» واختر نموذجاً آخر.',
  unknown: 'حدث خطأ غير متوقع. حاول مرة أخرى.',
};

export class GeminiError extends Error {
  constructor(public code: GeminiErrorCode) {
    super(MESSAGES[code]);
    this.name = 'GeminiError';
  }
}

// ---------- local settings: model + monthly usage ----------
export function getModel(): string {
  return localStorage.getItem(LS_MODEL) || DEFAULT_MODEL;
}
export function setModel(id: string): void {
  localStorage.setItem(LS_MODEL, id);
}

interface Usage { month: string; count: number }
const monthKey = () => new Date().toISOString().slice(0, 7);

export function getUsage(): Usage {
  try {
    const u = JSON.parse(localStorage.getItem(LS_USAGE) || 'null') as Usage | null;
    if (u && u.month === monthKey()) return u;
  } catch { /* ignore */ }
  return { month: monthKey(), count: 0 };
}
function bumpUsage(): void {
  const u = getUsage();
  u.count += 1;
  localStorage.setItem(LS_USAGE, JSON.stringify(u));
}

// ---------- low-level request ----------
async function request(path: string, key: string, init: RequestInit = {}): Promise<any> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new GeminiError('offline');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...init,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    });
  } catch (e) {
    throw new GeminiError((e as Error).name === 'AbortError' ? 'timeout' : 'offline');
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    let msg = '', status = '';
    try {
      const body = await res.json();
      msg = body?.error?.message ?? '';
      status = body?.error?.status ?? '';
    } catch { /* ignore */ }
    if (res.status === 429 || status === 'RESOURCE_EXHAUSTED') throw new GeminiError('quota');
    if (res.status === 401 || res.status === 403 || /API key/i.test(msg)) throw new GeminiError('invalid_key');
    if (res.status === 404) throw new GeminiError('model_not_found');
    throw new GeminiError('unknown');
  }
  return res.json();
}

/** Tries the primary key, then the backup key on quota / invalid-key errors. */
async function withKeys<T>(run: (key: string) => Promise<T>, countUsage = true): Promise<T> {
  const keys = (await Promise.all([loadKey('primary'), loadKey('backup')])).filter(
    (k): k is string => !!k
  );
  if (keys.length === 0) throw new GeminiError('no_key');

  let last: GeminiError | null = null;
  for (const key of keys) {
    try {
      const out = await run(key);
      if (countUsage) bumpUsage();
      return out;
    } catch (e) {
      if (e instanceof GeminiError && (e.code === 'quota' || e.code === 'invalid_key')) {
        last = e;
        continue;
      }
      throw e;
    }
  }
  throw last ?? new GeminiError('unknown');
}

// ---------- helpers ----------
const SAFETY = [
  'HARM_CATEGORY_HARASSMENT',
  'HARM_CATEGORY_HATE_SPEECH',
  'HARM_CATEGORY_SEXUALLY_EXPLICIT',
  'HARM_CATEGORY_DANGEROUS_CONTENT',
].map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' }));

function extractText(data: any): string {
  const text = (data?.candidates?.[0]?.content?.parts ?? [])
    .map((p: any) => p?.text ?? '')
    .join('')
    .trim();
  if (!text) throw new GeminiError(data?.promptFeedback?.blockReason ? 'blocked' : 'unknown');
  return text;
}

// ---------- public API ----------
export interface ChatTurn { role: 'user' | 'model'; text: string }

/** Tutor chat. `systemPrompt` = the level-specific tutor prompt (keep your child-safety rules in it). */
export function chatDirect(opts: {
  systemPrompt: string;
  history: ChatTurn[];
  message: string;
  maxOutputTokens?: number;
}): Promise<string> {
  const contents = [
    ...opts.history.slice(-12).map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    { role: 'user', parts: [{ text: opts.message.slice(0, 1000) }] },
  ];
  const body = {
    systemInstruction: { parts: [{ text: opts.systemPrompt }] },
    contents,
    generationConfig: { temperature: 0.7, maxOutputTokens: opts.maxOutputTokens ?? 300 },
    safetySettings: SAFETY,
  };
  return withKeys(async (key) =>
    extractText(
      await request(`/models/${getModel()}:generateContent`, key, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    )
  );
}

/** Drawing / picture analysis (vision). `imageBase64` = raw base64 without the data: prefix. */
export function analyzeImageDirect(opts: {
  systemPrompt: string;
  imageBase64: string;
  mimeType?: string;
  question?: string;
}): Promise<string> {
  const body = {
    systemInstruction: { parts: [{ text: opts.systemPrompt }] },
    contents: [
      {
        role: 'user',
        parts: [
          { inline_data: { mime_type: opts.mimeType ?? 'image/png', data: opts.imageBase64 } },
          { text: opts.question ?? 'What is in this drawing? Answer for a child learning English.' },
        ],
      },
    ],
    generationConfig: { temperature: 0.4, maxOutputTokens: 250 },
    safetySettings: SAFETY,
  };
  return withKeys(async (key) =>
    extractText(
      await request(`/models/${getModel()}:generateContent`, key, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    )
  );
}

/** Validates a key (typed or stored) with a cheap, read-only call. */
export async function testKey(key: string): Promise<true> {
  await request('/models?pageSize=1', key.trim());
  return true;
}

export interface ModelInfo { id: string; label: string }

export function getCachedModels(): ModelInfo[] {
  try { return JSON.parse(localStorage.getItem(LS_MODELS_CACHE) || '[]'); } catch { return []; }
}

/** Refreshes the list of models that support generateContent. */
export async function refreshModels(): Promise<ModelInfo[]> {
  const list = await withKeys((key) => request('/models?pageSize=200', key), false);
  const models: ModelInfo[] = (list.models ?? [])
    .filter((m: any) => (m.supportedGenerationMethods ?? []).includes('generateContent'))
    .filter((m: any) => /gemini/i.test(m.name))
    .map((m: any) => ({
      id: String(m.name).replace(/^models\//, ''),
      label: m.displayName ? `${m.displayName} (${String(m.name).replace(/^models\//, '')})` : String(m.name),
    }));
  localStorage.setItem(LS_MODELS_CACHE, JSON.stringify(models));
  return models;
}
