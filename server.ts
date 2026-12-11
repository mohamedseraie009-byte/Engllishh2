import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  buildTutorSystemInstruction,
  type TutorLessonContext,
  type TutorTeachingMode,
} from './src/constants/tutorPrompts.ts';
import type { LevelId, SpeechAccent } from './src/types/curriculum.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CONFIGURED_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

export interface AiModelOption {
  id: string;
  displayName: string;
}

const CURATED_TEXT_VISION_MODELS: AiModelOption[] = [
  { id: 'gemini-4-hydrogen', displayName: 'Gemini 4 Flash' },
  { id: 'gemini-3.5-flash-lite', displayName: 'Gemini 3.5 Flash Lite' },
];

const BLOCKED_MODEL_PATTERNS = [
  /^gemini-1\./i,
  /^gemini-2\.0/i,
  /^gemini-pro$/i,
  /^gemini-4-(carbon|neon|argon)$/i,
  /-(image|tts|transcribe|live|embedding|translate)/i,
  /^(veo|imagen|lyria|genie|aqa|text-embedding|embedding|gemini-decision|gemini-omni|gemini-nano-banana|gemini-3-pro-image|gemini-3\.1-flash-lite-image)/i,
];

function stripModelsPrefix(name: string): string {
  return name.replace(/^models\//i, '').trim();
}

function isAllowedTextVisionModel(rawId: string): boolean {
  const id = stripModelsPrefix(rawId);
  if (!id || !/^gemini-[a-z0-9._-]+$/i.test(id)) return false;
  if (BLOCKED_MODEL_PATTERNS.some((re) => re.test(id))) return false;
  return /^gemini-(2\.5|3|4)/i.test(id) && !/pro/i.test(id);
}

function formatModelDisplayName(id: string, apiDisplayName?: string): string {
  const curated = CURATED_TEXT_VISION_MODELS.find((m) => m.id === id);
  if (curated) return curated.displayName;
  if (apiDisplayName && apiDisplayName.trim()) return apiDisplayName.trim();
  return id
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

function resolveRequestedModel(rawModel: unknown): string {
  if (typeof rawModel !== 'string') return CONFIGURED_MODEL;
  const cleaned = stripModelsPrefix(rawModel);
  if (cleaned === CONFIGURED_MODEL || isAllowedTextVisionModel(cleaned)) {
    return cleaned;
  }
  return CONFIGURED_MODEL;
}

function buildThinkingConfig(modelId: string, level: ThinkingLevel) {
  if (/^gemini-(3|4)/i.test(modelId)) {
    return { thinkingConfig: { thinkingLevel: level } };
  }
  return {};
}

const VALID_LEVELS = new Set<LevelId>([
  '3ap',
  '4ap',
  '5ap',
  '1am',
  '2am',
  '3am',
  '4am',
  '1as',
  '2as',
  '3as',
  'pro',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeShortText(input: unknown, maxLen = 1200): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const allowedMobileOrigins = new Set([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
    'ionic://localhost',
  ]);
  const appUrlOrigin = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (appUrlOrigin) {
    allowedMobileOrigins.add(appUrlOrigin);
  }

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (allowedMobileOrigins.has(origin) || origin.startsWith('http://localhost:'))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      model: CONFIGURED_MODEL,
      aiConfigured: Boolean(ai),
    });
  });

  app.get('/api/models', async (_req: Request, res: Response) => {
    const ai = getGeminiClient();
    const modelMap = new Map<string, AiModelOption>();

    for (const item of CURATED_TEXT_VISION_MODELS) {
      modelMap.set(item.id, item);
    }
    if (!modelMap.has(CONFIGURED_MODEL)) {
      modelMap.set(CONFIGURED_MODEL, {
        id: CONFIGURED_MODEL,
        displayName: formatModelDisplayName(CONFIGURED_MODEL),
      });
    }

    let source: 'live' | 'curated' = 'curated';
    if (ai) {
      try {
        const pager = await ai.models.list({ config: { pageSize: 50 } });
        let count = 0;
        for await (const m of pager) {
          count += 1;
          const rawName = typeof m.name === 'string' ? stripModelsPrefix(m.name) : '';
          const actions = Array.isArray(m.supportedActions) ? m.supportedActions : [];
          const supportsGenerate =
            actions.length === 0 || actions.includes('generateContent');
          if (rawName && supportsGenerate && isAllowedTextVisionModel(rawName)) {
            if (!modelMap.has(rawName)) {
              modelMap.set(rawName, {
                id: rawName,
                displayName: formatModelDisplayName(
                  rawName,
                  typeof m.displayName === 'string' ? m.displayName : undefined
                ),
              });
            }
          }
          if (count >= 50) break;
        }
        source = 'live';
      } catch {
        source = 'curated';
      }
    }

    res.json({
      ok: true,
      models: Array.from(modelMap.values()),
      defaultModel: CONFIGURED_MODEL,
      source,
      aiConfigured: Boolean(ai),
    });
  });

  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_UNAVAILABLE',
        message: 'Gemini API key is not configured on the server yet.',
      });
      return;
    }

    const levelId = req.body?.levelId as LevelId;
    const message = sanitizeShortText(req.body?.message, 1000);
    const scenarioContext = sanitizeShortText(req.body?.scenarioContext, 280);
    const learnerName = sanitizeShortText(req.body?.learnerName, 24);
    const allowedWords = Array.isArray(req.body?.allowedWords)
      ? req.body.allowedWords.filter((w: unknown): w is string => typeof w === 'string').slice(0, 25)
      : [];
    const arabicSupportLevel =
      req.body?.arabicSupportLevel === 'always' || req.body?.arabicSupportLevel === 'minimal'
        ? req.body.arabicSupportLevel
        : 'when_needed';
    const teachingMode: TutorTeachingMode =
      req.body?.teachingMode === 'explain' ||
      req.body?.teachingMode === 'pronunciation' ||
      req.body?.teachingMode === 'quiz'
        ? req.body.teachingMode
        : 'conversation';
    const speechAccent: SpeechAccent = req.body?.speechAccent === 'en-US' ? 'en-US' : 'en-GB';
    const rawLesson = req.body?.lessonContext;
    const lessonContext: TutorLessonContext | undefined =
      rawLesson && typeof rawLesson === 'object'
        ? {
            title: sanitizeShortText((rawLesson as { title?: unknown }).title, 120),
            grammarFocus: Array.isArray((rawLesson as { grammarFocus?: unknown }).grammarFocus)
              ? (rawLesson as { grammarFocus: unknown[] }).grammarFocus
                  .filter((g): g is string => typeof g === 'string')
                  .map((g) => sanitizeShortText(g, 100))
                  .slice(0, 4)
              : undefined,
            phonicsFocus: Array.isArray((rawLesson as { phonicsFocus?: unknown }).phonicsFocus)
              ? (rawLesson as { phonicsFocus: unknown[] }).phonicsFocus
                  .filter((p): p is string => typeof p === 'string')
                  .map((p) => sanitizeShortText(p, 80))
                  .slice(0, 4)
              : undefined,
          }
        : undefined;

    if (!VALID_LEVELS.has(levelId) || !message) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Valid levelId and message are required.' });
      return;
    }

    const historyItems: Array<{ role: 'user' | 'model'; text: string }> = Array.isArray(req.body?.history)
      ? req.body.history
          .filter(
            (item: unknown): item is { role: 'user' | 'model'; text: string } =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as { role?: unknown }).role === 'user' || (item as { role?: unknown }).role === 'model') &&
              typeof (item as { text?: unknown }).text === 'string'
          )
          .slice(-10)
      : [];

    try {
      const isPrimary = levelId === '3ap' || levelId === '4ap' || levelId === '5ap';
      const systemInstruction = `${buildTutorSystemInstruction(
        levelId,
        allowedWords,
        arabicSupportLevel,
        scenarioContext,
        learnerName,
        teachingMode,
        speechAccent,
        lessonContext
      )}

RESPONSE FORMAT (JSON ONLY):
- reply: Your warm, fluent English teaching response${isPrimary && teachingMode === 'conversation' ? ' (strictly <= 8 words per sentence, max 2-3 short sentences, ending with 1 simple question)' : ''}.
- recastCorrection: If the learner made a grammar, spelling, or phrasing mistake, write a gentle natural recast (e.g., "Nice try! You can say: I like apples."). Otherwise "".
- grammarNote: Brief, high-value English rule, usage tip, or pronunciation/stress cue (e.g., "Stress: PEN-cil (first syllable)" or "Use 'an' before vowel sounds.") when helpful; otherwise "".
- arabicTip: ${
        arabicSupportLevel === 'minimal'
          ? 'Must be empty string "".'
          : 'Brief, accurate Arabic explanation ONLY if helpful for understanding the rule, word, or correction; otherwise "".'
      }
- suggestedReplies: Array of 2 or 3 short natural English follow-up responses the learner can tap next${isPrimary ? ' (max 6 words each)' : ''}.`;

      const contents = [
        ...historyItems.map((h) => ({
          role: h.role,
          parts: [{ text: sanitizeShortText(h.text, 800) }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: message }],
        },
      ];

      const activeModel = resolveRequestedModel(req.body?.model);
      const response = await ai.models.generateContent({
        model: activeModel,
        contents,
        config: {
          systemInstruction,
          ...buildThinkingConfig(activeModel, ThinkingLevel.LOW),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              recastCorrection: { type: Type.STRING },
              grammarNote: { type: Type.STRING },
              arabicTip: { type: Type.STRING },
              suggestedReplies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['reply', 'suggestedReplies'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        reply: typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'Great try! Let us practice together.',
        recastCorrection: typeof parsed.recastCorrection === 'string' ? parsed.recastCorrection.trim() : '',
        grammarNote: typeof parsed.grammarNote === 'string' ? parsed.grammarNote.trim() : '',
        arabicTip:
          arabicSupportLevel === 'minimal'
            ? ''
            : typeof parsed.arabicTip === 'string'
              ? parsed.arabicTip.trim()
              : '',
        suggestedReplies: Array.isArray(parsed.suggestedReplies)
          ? parsed.suggestedReplies.filter((s: unknown): s is string => typeof s === 'string').slice(0, 3)
          : [],
        model: activeModel,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Failed to generate tutor reply.';
      const status = errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({ error: 'UPSTREAM_AI_ERROR', message: errMsg });
    }
  });

  app.post('/api/vision/analyze', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_UNAVAILABLE',
        message: 'Gemini API key is not configured on the server yet.',
      });
      return;
    }

    const levelId = req.body?.levelId as LevelId;
    const rawBase64 = sanitizeShortText(req.body?.imageBase64, 4_500_000);
    const imageBase64 = rawBase64.replace(/^data:image\/(png|jpeg|webp);base64,/, '');
    const mimeType = req.body?.mimeType === 'image/jpeg' ? 'image/jpeg' : 'image/png';
    const userDescription = sanitizeShortText(req.body?.userDescription, 1200);
    const targetPrompt = sanitizeShortText(req.body?.targetPrompt, 200);
    const learnerName = sanitizeShortText(req.body?.learnerName, 24);
    const mode =
      req.body?.mode === 'guided_color' || req.body?.mode === 'describe_picture'
        ? req.body.mode
        : 'free_draw';
    const arabicSupportLevel =
      req.body?.arabicSupportLevel === 'always' || req.body?.arabicSupportLevel === 'minimal'
        ? req.body.arabicSupportLevel
        : 'when_needed';

    if (!VALID_LEVELS.has(levelId) || !imageBase64) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Valid levelId and imageBase64 are required.' });
      return;
    }

    try {
      const isPrimary = levelId === '3ap' || levelId === '4ap' || levelId === '5ap';
      const isProfessional = levelId === 'pro';

      const safetyHeader =
        'SAFETY RULE: Always keep content 100% safe for minors, warm, respectful, and strictly focused on English learning. Never request personal data. Return valid JSON only.';
      const nameHeader = learnerName
        ? ` LEARNER FIRST NAME: "${learnerName}". Address "${learnerName}" warmly by name in encouragement.`
        : '';

      const arabicRule =
        arabicSupportLevel === 'minimal'
          ? 'Keep arabicHint empty string "".'
          : 'Provide a very short helpful Arabic translation or tip in arabicHint.';

      let systemInstruction = `${safetyHeader}${nameHeader} ${arabicRule}`;
      let promptText = '';

      if (mode === 'guided_color') {
        systemInstruction +=
          ' You are Bibo, a cheerful Algerian Fennec Fox English tutor for young kids. Use <= 8 words per English sentence. Never criticize.';
        promptText = `The child followed the coloring instruction: "${targetPrompt}". Look at the colored drawing. Praise warmly in encouragement, name the colored object and color in identifiedWord (e.g., "Red apple"), and write one tiny <= 8 word sentence in simpleSentence (e.g., "The apple is red!"). Give grammarTip as a fun 1-line color tip or praise, and score from 1 to 5.`;
      } else if (isPrimary || mode === 'free_draw') {
        systemInstruction += isPrimary
          ? ' You are Bibo, a cheerful kids English tutor. Max 8 words per sentence. Never criticize. Only use simple A1 vocabulary.'
          : ' You are an encouraging EFL teacher. Identify the sketch clearly and give a natural level-appropriate sentence.';
        promptText = `Identify the main object or scene in this learner drawing. Put the English word in identifiedWord (1-3 words), teach a clear short English sentence about it in simpleSentence${isPrimary ? ' (strictly <= 8 words)' : ''}, write warm praise in encouragement, add 1 helpful word/pronunciation tip in grammarTip, and score 1-5 based on visual clarity.`;
      } else {
        const levelContext = isProfessional
          ? 'a Business English coach (CEFR B1-C1) reviewing workplace/professional clarity, tone, and vocabulary precision'
          : levelId.endsWith('as')
            ? `an Algerian Secondary (${levelId.toUpperCase()} Baccalaureate) English teacher reviewing cohesion, vocabulary register, and grammar`
            : `an Algerian Middle School (${levelId.toUpperCase()} BEM) English teacher reviewing sentence structure and descriptive vocabulary`;
        systemInstruction += ` You are ${levelContext}.`;
        promptText = `Inspect the picture AND evaluate this learner's written English description: "${userDescription || '(No written description provided yet)'}".
Return JSON where:
- identifiedWord: concise topic or key vocabulary phrase from the image (2-4 words)
- encouragement: what the learner wrote well (or friendly opening if empty)
- grammarTip: 1 specific, constructive grammar, punctuation, or vocabulary upgrade tip
- simpleSentence: a natural, level-appropriate model sentence or improved version of their description
- arabicHint: ${arabicSupportLevel === 'minimal' ? '""' : 'a brief Arabic clarification of the tip'}
- score: integer 1-5 reflecting effort and accuracy (or 3 if description was brief).`;
      }

      const activeModel = resolveRequestedModel(req.body?.model);
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: promptText },
          ],
        },
        config: {
          systemInstruction,
          ...buildThinkingConfig(activeModel, ThinkingLevel.LOW),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifiedWord: { type: Type.STRING },
              simpleSentence: { type: Type.STRING },
              encouragement: { type: Type.STRING },
              grammarTip: { type: Type.STRING },
              arabicHint: { type: Type.STRING },
              score: { type: Type.INTEGER },
            },
            required: ['identifiedWord', 'simpleSentence', 'encouragement'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        identifiedWord: typeof parsed.identifiedWord === 'string' ? parsed.identifiedWord : 'Great artwork',
        simpleSentence: typeof parsed.simpleSentence === 'string' ? parsed.simpleSentence : 'Look at this nice picture!',
        encouragement: typeof parsed.encouragement === 'string' ? parsed.encouragement : 'Well done!',
        grammarTip: typeof parsed.grammarTip === 'string' ? parsed.grammarTip : '',
        arabicHint: arabicSupportLevel === 'minimal' ? '' : (typeof parsed.arabicHint === 'string' ? parsed.arabicHint : ''),
        score: typeof parsed.score === 'number' ? Math.min(5, Math.max(1, Math.round(parsed.score))) : 4,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Failed to analyze drawing.';
      const status = errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({ error: 'UPSTREAM_AI_ERROR', message: errMsg });
    }
  });

  function sanitizeSvgArtwork(rawSvg: string): string {
    const trimmed = rawSvg.trim();
    const match = trimmed.match(/<svg[\s\S]*?<\/svg>/i);
    let svg = match ? match[0] : '';
    if (!svg) return '';

    // Remove unsafe elements, event handlers, and external/script URLs
    svg = svg
      .replace(/<\s*(script|foreignObject|iframe|object|embed|link|meta|style)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
      .replace(/<\s*(script|foreignObject|iframe|object|embed|link|meta|image|use)[^>]*\/?>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*(?:javascript:|https?:|data:)[^"]*"|'\s*(?:javascript:|https?:|data:)[^']*')/gi, '')
      .replace(/url\(\s*['"]?\s*(?:https?:|javascript:|data:)[^)]*\)/gi, 'none');

    // Enforce safe dimensions & viewBox on the root <svg> tag
    svg = svg.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
      const cleanedAttrs = attrs
        .replace(/\b(?:width|height|viewBox|xmlns)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
        .trim();
      return `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="360" viewBox="0 0 560 360"${cleanedAttrs ? ` ${cleanedAttrs}` : ''}>`;
    });

    return svg;
  }

  app.post('/api/vision/enhance', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_UNAVAILABLE',
        message: 'Gemini API key is not configured on the server yet.',
      });
      return;
    }

    const levelId = req.body?.levelId as LevelId;
    const rawBase64 = sanitizeShortText(req.body?.imageBase64, 4_500_000);
    const imageBase64 = rawBase64.replace(/^data:image\/(png|jpeg|webp);base64,/, '');
    const mimeType = req.body?.mimeType === 'image/jpeg' ? 'image/jpeg' : 'image/png';
    const learnerName = sanitizeShortText(req.body?.learnerName, 24);
    const creativeStyle = sanitizeShortText(req.body?.creativeStyle, 60) || 'storybook';

    if (!VALID_LEVELS.has(levelId) || !imageBase64) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Valid levelId and imageBase64 are required.' });
      return;
    }

    try {
      const systemInstruction = `You are a joyful, imaginative children's book illustrator and English tutor${
        learnerName ? ` helping ${learnerName}` : ''
      }. Look carefully at the learner's hand-drawn sketch on the 560x360 canvas.
Your job is to TRANSFORM and CREATIVELY ENHANCE their exact drawing into a rich, colorful, polished vector illustration (SVG) that honors what they drew (same subject, same approximate positions, and inspired by their colors) while adding artistic flair: soft sky/ground gradients, clean curved outlines, highlights, expressive cute eyes/details when appropriate, and charming background scenery (clouds, stars, leaves, sparkles, shadows).
CRITICAL SVG RULES:
- Return ONLY a complete, valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 360" width="560" height="360">...</svg> string in svgArtwork.
- Start with a full 560x360 background <rect> (never transparent blank background) using a soft <linearGradient> or warm pastel backdrop.
- Use rich layered shapes (<path>, <circle>, <ellipse>, <rect>, <polygon>, <g>, <defs> with <linearGradient>/<radialGradient>) and smooth stroke-linecap="round" stroke-linejoin="round".
- NEVER include <script>, <image>, <foreignObject>, <text>, or external URLs.
- Keep content 100% safe, cheerful, and age-appropriate. Return valid JSON only.`;

      const promptText = `Inspect this 560x360 learner sketch and creatively redraw & upgrade it in a "${creativeStyle}" illustration style while preserving the core subject and composition of what the learner drew.
Return JSON with:
- title: 2-4 word English title of the enhanced artwork
- englishSentence: 1 cheerful natural English sentence describing the upgraded artwork${
        learnerName ? ` praising ${learnerName}` : ''
      }
- arabicNote: very brief friendly Arabic note explaining what creative details were added
- svgArtwork: complete self-contained SVG markup (viewBox="0 0 560 360") with rich colors, gradients, and creative details.`;

      const activeModel = resolveRequestedModel(req.body?.model);
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: promptText },
          ],
        },
        config: {
          systemInstruction,
          ...buildThinkingConfig(activeModel, ThinkingLevel.MEDIUM),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              englishSentence: { type: Type.STRING },
              arabicNote: { type: Type.STRING },
              svgArtwork: { type: Type.STRING },
            },
            required: ['title', 'englishSentence', 'svgArtwork'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const safeSvg = sanitizeSvgArtwork(typeof parsed.svgArtwork === 'string' ? parsed.svgArtwork : '');
      if (!safeSvg) {
        res.status(502).json({
          error: 'UPSTREAM_AI_ERROR',
          message: 'Could not generate a creative SVG enhancement for this sketch. Please try again.',
        });
        return;
      }

      res.json({
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : 'Creative Artwork',
        englishSentence:
          typeof parsed.englishSentence === 'string' && parsed.englishSentence.trim()
            ? parsed.englishSentence.trim()
            : 'Look how creative and colorful your drawing looks now!',
        arabicNote: typeof parsed.arabicNote === 'string' ? parsed.arabicNote.trim() : '',
        svgArtwork: safeSvg,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Failed to enhance drawing.';
      const status = errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({ error: 'UPSTREAM_AI_ERROR', message: errMsg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LinguaKids AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
