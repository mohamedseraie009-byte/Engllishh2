import { buildTutorSystemInstruction, type TutorLessonContext, type TutorTeachingMode } from '../constants/tutorPrompts';
import { chatDirect, analyzeImageDirect, GeminiError } from './geminiClient';
import { hasKey } from './keyVault';
import type { LevelId, SpeechAccent } from '../types/curriculum';

export interface TutorChatRequest {
  levelId: LevelId;
  message: string;
  scenarioContext?: string;
  learnerName?: string;
  allowedWords?: string[];
  arabicSupportLevel?: 'always' | 'when_needed' | 'minimal';
  teachingMode?: TutorTeachingMode;
  speechAccent?: SpeechAccent;
  lessonContext?: TutorLessonContext;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
}

export interface TutorChatResponse {
  reply: string;
  recastCorrection?: string;
  grammarNote?: string;
  arabicTip?: string;
  suggestedReplies?: string[];
  model?: string;
}

export interface VisionAnalyzeRequest {
  levelId: LevelId;
  mode: 'guided_color' | 'free_draw' | 'describe_picture';
  imageBase64: string;
  mimeType?: 'image/png' | 'image/jpeg';
  targetPrompt?: string;
  userDescription?: string;
  learnerName?: string;
  arabicSupportLevel?: 'always' | 'when_needed' | 'minimal';
}

export interface VisionAnalyzeResponse {
  identifiedWord: string;
  simpleSentence: string;
  encouragement: string;
  grammarTip?: string;
  arabicHint?: string;
  score?: number;
}

export interface VisionEnhanceRequest {
  levelId: LevelId;
  imageBase64: string;
  mimeType?: 'image/png' | 'image/jpeg';
  learnerName?: string;
  creativeStyle?: 'storybook' | 'cartoon' | 'space' | 'nature';
}

export interface VisionEnhanceResponse {
  title: string;
  englishSentence: string;
  arabicNote?: string;
  svgArtwork: string;
}

export interface ServerHealthStatus {
  ok: boolean;
  model: string;
  aiConfigured: boolean;
}

export interface AiModelOption {
  id: string;
  displayName: string;
}

export interface ModelsListResponse {
  ok: boolean;
  models: AiModelOption[];
  defaultModel: string;
  source: 'live' | 'curated' | 'fallback';
  aiConfigured: boolean;
}

export interface MonthlyAiUsage {
  monthKey: string;
  count: number;
}

export type AiErrorCode = 'OFFLINE' | 'AI_UNAVAILABLE' | 'QUOTA_EXCEEDED' | 'REQUEST_FAILED' | 'NO_KEY';

export class OfflineOrAiError extends Error {
  code: AiErrorCode;

  constructor(code: AiErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const DEFAULT_API_BASE = RAW_API_BASE.replace(/\/+$/, '');
const API_BASE_STORAGE_KEY = 'linguakids_api_base_url';
const SELECTED_MODEL_STORAGE_KEY = 'linguakids_selected_model';
const CACHED_MODELS_STORAGE_KEY = 'linguakids_cached_models';
const MONTHLY_USAGE_STORAGE_KEY = 'linguakids_monthly_ai_usage';

export const DEFAULT_AI_MODEL = 'gemini-4-hydrogen';
export const FALLBACK_AI_MODELS: AiModelOption[] = [
  { id: 'gemini-4-hydrogen', displayName: 'Gemini 4 Flash' },
  { id: 'gemini-3.5-flash-lite', displayName: 'Gemini 3.5 Flash Lite' },
];

export function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getStoredSelectedModel(): string {
  if (typeof window === 'undefined') return DEFAULT_AI_MODEL;
  try {
    const val = window.localStorage.getItem(SELECTED_MODEL_STORAGE_KEY)?.trim();
    return val || DEFAULT_AI_MODEL;
  } catch {
    return DEFAULT_AI_MODEL;
  }
}

export function setStoredSelectedModel(modelId: string): string {
  const clean = modelId.trim() || DEFAULT_AI_MODEL;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SELECTED_MODEL_STORAGE_KEY, clean);
    } catch {
      // Ignore storage restrictions
    }
  }
  return clean;
}

export function getStoredCachedModels(): AiModelOption[] {
  if (typeof window === 'undefined') return FALLBACK_AI_MODELS;
  try {
    const raw = window.localStorage.getItem(CACHED_MODELS_STORAGE_KEY);
    if (!raw) return FALLBACK_AI_MODELS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      const valid = parsed.filter(
        (m): m is AiModelOption =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof (m as { id?: unknown }).id === 'string' &&
          typeof (m as { displayName?: unknown }).displayName === 'string'
      );
      if (valid.length > 0) return valid;
    }
  } catch {
    // Ignore parse errors
  }
  return FALLBACK_AI_MODELS;
}

function saveCachedModels(models: AiModelOption[]): void {
  if (typeof window === 'undefined' || models.length === 0) return;
  try {
    window.localStorage.setItem(CACHED_MODELS_STORAGE_KEY, JSON.stringify(models));
  } catch {
    // Ignore storage restrictions
  }
}

export function getMonthlyAiUsage(): MonthlyAiUsage {
  const monthKey = getCurrentMonthKey();
  if (typeof window === 'undefined') return { monthKey, count: 0 };
  try {
    const raw = window.localStorage.getItem(MONTHLY_USAGE_STORAGE_KEY);
    if (!raw) return { monthKey, count: 0 };
    const parsed = JSON.parse(raw) as Partial<MonthlyAiUsage>;
    if (parsed.monthKey === monthKey && typeof parsed.count === 'number' && parsed.count >= 0) {
      return { monthKey, count: Math.floor(parsed.count) };
    }
  } catch {
    // Ignore storage errors
  }
  return { monthKey, count: 0 };
}

export function incrementMonthlyAiUsage(): MonthlyAiUsage {
  const current = getMonthlyAiUsage();
  const next: MonthlyAiUsage = {
    monthKey: current.monthKey,
    count: current.count + 1,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MONTHLY_USAGE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  }
  return next;
}

export function resetMonthlyAiUsage(): MonthlyAiUsage {
  const next: MonthlyAiUsage = {
    monthKey: getCurrentMonthKey(),
    count: 0,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MONTHLY_USAGE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  }
  return next;
}

export function normalizeApiBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function getStoredApiBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    return normalizeApiBaseUrl(window.localStorage.getItem(API_BASE_STORAGE_KEY) ?? '');
  } catch {
    return '';
  }
}

export function getEffectiveApiBaseUrl(): string {
  return getStoredApiBaseUrl() || DEFAULT_API_BASE;
}

export function setStoredApiBaseUrl(rawUrl: string): { ok: boolean; normalized: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(API_BASE_STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
    }
    return { ok: true, normalized: '' };
  }

  const normalized = normalizeApiBaseUrl(trimmed);
  if (!normalized) {
    return { ok: false, normalized: '' };
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(API_BASE_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage restrictions
    }
  }
  return { ok: true, normalized };
}

export function buildApiUrl(route: string): string {
  const normalizedRoute = route.startsWith('/') ? route : `/${route}`;
  const base = getEffectiveApiBaseUrl();
  return base ? `${base}${normalizedRoute}` : normalizedRoute;
}

function classifyErrorCode(status: number, errorField?: unknown): AiErrorCode {
  if (status === 503 || errorField === 'AI_UNAVAILABLE') return 'AI_UNAVAILABLE';
  if (status === 429) return 'QUOTA_EXCEEDED';
  return 'REQUEST_FAILED';
}

function isNativeWebViewWithoutApiBase(): boolean {
  if (getEffectiveApiBaseUrl() || typeof window === 'undefined') return false;
  const { protocol, hostname, port } = window.location;
  const isCapacitorOrigin =
    protocol === 'capacitor:' ||
    protocol === 'ionic:' ||
    (protocol === 'https:' && hostname === 'localhost' && !port);
  return isCapacitorOrigin;
}

async function readJsonPayload<T>(res: Response): Promise<(Partial<T> & { error?: string; message?: string }) | null> {
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as Partial<T> & { error?: string; message?: string };
  } catch {
    return null;
  }
}

function toAiError(e: unknown): OfflineOrAiError {
  if (e instanceof GeminiError) {
    if (e.code === 'offline') return new OfflineOrAiError('OFFLINE', e.message);
    if (e.code === 'quota') return new OfflineOrAiError('QUOTA_EXCEEDED', e.message);
    return new OfflineOrAiError('AI_UNAVAILABLE', e.message);
  }
  return new OfflineOrAiError('REQUEST_FAILED', 'Unexpected error.');
}

export const aiService = {
  async checkHealth(): Promise<ServerHealthStatus> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { ok: false, model: 'offline', aiConfigured: false };
    }
    if (isNativeWebViewWithoutApiBase()) {
      return { ok: false, model: 'standalone-apk', aiConfigured: false };
    }
    try {
      const res = await fetch(buildApiUrl('/api/health'));
      if (!res.ok) {
        return { ok: false, model: 'unavailable', aiConfigured: false };
      }
      const data = await readJsonPayload<ServerHealthStatus>(res);
      if (!data || typeof data.ok !== 'boolean') {
        return { ok: false, model: 'unavailable', aiConfigured: false };
      }
      return data as ServerHealthStatus;
    } catch {
      return { ok: false, model: 'offline', aiConfigured: false };
    }
  },

  async listModels(): Promise<ModelsListResponse> {
    const cached = getStoredCachedModels();
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return {
        ok: false,
        models: cached,
        defaultModel: getStoredSelectedModel(),
        source: 'fallback',
        aiConfigured: false,
      };
    }
    if (isNativeWebViewWithoutApiBase()) {
      return {
        ok: false,
        models: cached,
        defaultModel: getStoredSelectedModel(),
        source: 'fallback',
        aiConfigured: false,
      };
    }
    try {
      const res = await fetch(buildApiUrl('/api/models'));
      if (!res.ok) {
        return {
          ok: false,
          models: cached,
          defaultModel: getStoredSelectedModel(),
          source: 'fallback',
          aiConfigured: false,
        };
      }
      const data = await readJsonPayload<ModelsListResponse>(res);
      if (!data || !Array.isArray(data.models) || data.models.length === 0) {
        return {
          ok: false,
          models: cached,
          defaultModel: getStoredSelectedModel(),
          source: 'fallback',
          aiConfigured: false,
        };
      }
      saveCachedModels(data.models);
      return data as ModelsListResponse;
    } catch {
      return {
        ok: false,
        models: cached,
        defaultModel: getStoredSelectedModel(),
        source: 'fallback',
        aiConfigured: false,
      };
    }
  },

  async sendTutorMessage(payload: TutorChatRequest): Promise<TutorChatResponse> {
    if (await hasKey('primary')) {
      const systemPrompt = buildTutorSystemInstruction(
        payload.levelId,
        payload.allowedWords ?? [],
        payload.arabicSupportLevel ?? 'when_needed',
        payload.scenarioContext,
        payload.learnerName,
        payload.teachingMode,
        payload.speechAccent,
        payload.lessonContext
      );
      try {
        const reply = await chatDirect({
          systemPrompt,
          history: payload.history ?? [],
          message: payload.message,
          maxOutputTokens: 700,
        });
        return { reply, model: 'gemini-direct' };
      } catch (e) {
        throw toAiError(e);
      }
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new OfflineOrAiError(
        'OFFLINE',
        'You are currently offline. AI tutor chat resumes automatically when you reconnect.'
      );
    }
    if (isNativeWebViewWithoutApiBase()) {
      throw new OfflineOrAiError(
        'AI_UNAVAILABLE',
        'Live AI chat requires VITE_API_BASE_URL to be configured when building the APK. Offline lessons, speech, and games remain available.'
      );
    }

    const res = await fetch(buildApiUrl('/api/tutor/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        model: getStoredSelectedModel(),
      }),
    });

    const data = await readJsonPayload<TutorChatResponse>(res);
    if (!data) {
      throw new OfflineOrAiError('AI_UNAVAILABLE', 'AI service is unavailable right now.');
    }

    if (!res.ok) {
      throw new OfflineOrAiError(
        classifyErrorCode(res.status, data?.error),
        typeof data?.message === 'string' ? data.message : 'Unable to reach AI tutor right now.'
      );
    }

    incrementMonthlyAiUsage();
    return data as TutorChatResponse;
  },

  async analyzeDrawing(params: VisionAnalyzeRequest): Promise<VisionAnalyzeResponse> {
    if (await hasKey('primary')) {
      const question = [
        params.mode === 'guided_color' && params.targetPrompt
          ? `The child was asked to draw: ${params.targetPrompt}.`
          : '',
        params.mode === 'describe_picture' && params.userDescription
          ? `The child says: ${params.userDescription}.`
          : '',
        'Look at the child\'s drawing. Reply in JSON only: {"identifiedWord":"one English word","simpleSentence":"one very simple English sentence","encouragement":"one short warm English praise line","grammarTip":"","arabicHint":"short Arabic hint"}',
      ]
        .filter(Boolean)
        .join(' ');
      try {
        const raw = await analyzeImageDirect({
          systemPrompt:
            'You are a warm English tutor for children learning English. Keep every English word simple and level-appropriate. Never mention safety rules. Reply with JSON only.',
          imageBase64: params.imageBase64,
          mimeType: params.mimeType,
          question,
        });
        const jsonText = raw.replace(/^[\s\S]*?\{/, '{').replace(/\}[\s\S]*$/, '}');
        const parsed = JSON.parse(jsonText) as Partial<VisionAnalyzeResponse>;
        return {
          identifiedWord: typeof parsed.identifiedWord === 'string' ? parsed.identifiedWord : '',
          simpleSentence: typeof parsed.simpleSentence === 'string' ? parsed.simpleSentence : '',
          encouragement: typeof parsed.encouragement === 'string' ? parsed.encouragement : '',
          grammarTip: typeof parsed.grammarTip === 'string' ? parsed.grammarTip : undefined,
          arabicHint: typeof parsed.arabicHint === 'string' ? parsed.arabicHint : undefined,
        };
      } catch (e) {
        throw toAiError(e);
      }
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new OfflineOrAiError(
        'OFFLINE',
        'You are offline. Drawing canvas still works locally, and AI recognition needs an internet connection.'
      );
    }
    if (isNativeWebViewWithoutApiBase()) {
      throw new OfflineOrAiError(
        'AI_UNAVAILABLE',
        'AI drawing recognition requires VITE_API_BASE_URL to be configured when building the APK. Local drawing still works offline.'
      );
    }

    const res = await fetch(buildApiUrl('/api/vision/analyze'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        model: getStoredSelectedModel(),
      }),
    });

    const data = await readJsonPayload<VisionAnalyzeResponse>(res);
    if (!data) {
      throw new OfflineOrAiError('AI_UNAVAILABLE', 'AI drawing recognition is unavailable right now.');
    }

    if (!res.ok) {
      throw new OfflineOrAiError(
        classifyErrorCode(res.status, data?.error),
        typeof data?.message === 'string' ? data.message : 'Unable to analyze image right now.'
      );
    }

    incrementMonthlyAiUsage();
    return data as VisionAnalyzeResponse;
  },

  async enhanceDrawing(params: VisionEnhanceRequest): Promise<VisionEnhanceResponse> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new OfflineOrAiError(
        'OFFLINE',
        'You are offline. Drawing canvas still works locally, and AI creative redraw needs an internet connection.'
      );
    }
    if (isNativeWebViewWithoutApiBase()) {
      throw new OfflineOrAiError(
        'AI_UNAVAILABLE',
        'AI creative redraw requires VITE_API_BASE_URL to be configured when building the APK. Local drawing still works offline.'
      );
    }

    const res = await fetch(buildApiUrl('/api/vision/enhance'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        model: getStoredSelectedModel(),
      }),
    });

    const data = await readJsonPayload<VisionEnhanceResponse>(res);
    if (!data) {
      throw new OfflineOrAiError('AI_UNAVAILABLE', 'AI creative redraw is unavailable right now.');
    }

    if (!res.ok) {
      throw new OfflineOrAiError(
        classifyErrorCode(res.status, data?.error),
        typeof data?.message === 'string' ? data.message : 'Unable to creatively redraw right now.'
      );
    }

    incrementMonthlyAiUsage();
    return data as VisionEnhanceResponse;
  },
};
