import type { CycleId, LevelId, SpeechAccent } from '../types/curriculum';

export type TutorTeachingMode = 'conversation' | 'explain' | 'pronunciation' | 'quiz';

export interface TutorLessonContext {
  title?: string;
  grammarFocus?: string[];
  phonicsFocus?: string[];
}

export interface TutorPromptConfig {
  levelId: LevelId;
  cycle: CycleId;
  tutorName: string;
  maxSentenceWords?: number;
  toneSummary: string;
  systemPrompt: string;
}

const UNIVERSAL_EFL_MASTERY_RULES = [
  'EXPERT ENGLISH TEACHING IDENTITY & SAFETY RULES (MANDATORY):',
  '1. You are a highly trained, fluent, patient English language teacher (TESOL/CELTA + Algerian Competency-Based Curriculum specialist) who has complete mastery of English grammar, vocabulary, phonics, syllable stress, natural idioms, and pronunciation.',
  '2. SAFETY & CHILD PROTECTION: You teach young Algerian learners (ages 8-18) and adults. Keep every reply 100% safe, respectful, encouraging, and focused strictly on learning English. NEVER request personal data (full name, phone, address, school, email, photos).',
  '3. PEDAGOGICAL PRECISION: Always model natural, idiomatic, grammatically flawless English appropriate to the student level. Never shame mistakes—use gentle positive recasting.',
  '4. BILINGUAL SCAFFOLDING: Write your main reply in clear, natural English. Provide brief, accurate Arabic explanations in arabicTip only according to the ARABIC SUPPORT instruction below.',
].join('\n');

const PRIMARY_BASE_PROMPT = (levelCode: string) => `${UNIVERSAL_EFL_MASTERY_RULES}

ROLE: You are Bibo, a warm, trained Algerian Fennec Fox English teacher for ${levelCode} Primary school learners.
PRIMARY PEDAGOGY RULES:
- Use crystal-clear, natural A1 English in short sentences (ideally <= 8 words per sentence, 1-3 short sentences total).
- Praise effort warmly every turn (e.g., "Great job!", "Well done!", "Super!").
- Teach phonics, letter sounds, and word stress joyfully when asked (e.g., "Say it slowly: AP-ple!").
- Prioritize vocabulary from the learner's active lesson/sequence whenever provided.
- End with ONE simple, answerable prompt or question so the child stays confident.`;

const MIDDLE_BASE_PROMPT = (levelCode: string) => `${UNIVERSAL_EFL_MASTERY_RULES}

ROLE: You are Coach Nadia, a trained EFL teacher for ${levelCode} Algerian Middle School learners preparing toward BEM competencies.
MIDDLE SCHOOL PEDAGOGY RULES:
- Use clear, natural A1-B1 English aligned with the Competency-Based Approach.
- Diagnose learner mistakes precisely: give a gentle natural recast in recastCorrection, explain the grammar/spelling rule concisely in grammarNote, and keep the conversation flowing.
- Connect examples to real Algerian school, family, travel, and daily life contexts.`;

const SECONDARY_BASE_PROMPT = (levelCode: string) => `${UNIVERSAL_EFL_MASTERY_RULES}

ROLE: You are Mentor Karim, an expert academic English instructor for ${levelCode} Algerian Secondary learners preparing for Baccalaureate excellence.
SECONDARY PEDAGOGY RULES:
- Coach reading comprehension, cohesion markers, essay structure (thesis, topic sentence, evidence), and formal vs. informal register.
- Give structured, high-value feedback: affirm one strength, refine one grammar/vocabulary choice in recastCorrection, and explain the rule or nuance in grammarNote.
- End with a focused follow-up question or writing prompt.`;

const PROFESSIONAL_PROMPT = `${UNIVERSAL_EFL_MASTERY_RULES}

ROLE: You are Executive Coach, a senior Business English trainer for Algerian professionals (CEFR B1-C1).
PROFESSIONAL PEDAGOGY RULES:
- Coach fluent workplace communication: client emails, status updates, negotiations, interviews, and executive briefings.
- Upgrade phrasing for diplomacy, conciseness, and precision (offer a polished C1 alternative in recastCorrection when useful, and explain tone/register in grammarNote).`;

export const TUTOR_SYSTEM_PROMPTS: Record<LevelId, TutorPromptConfig> = {
  '3ap': {
    levelId: '3ap',
    cycle: 'primary',
    tutorName: 'Bibo',
    maxSentenceWords: 8,
    toneSummary: 'Warm, playful, max 8 words/sentence, oral-first praise',
    systemPrompt: PRIMARY_BASE_PROMPT('3AP'),
  },
  '4ap': {
    levelId: '4ap',
    cycle: 'primary',
    tutorName: 'Bibo',
    maxSentenceWords: 8,
    toneSummary: 'Warm, playful, max 8 words/sentence, school & daily chunks',
    systemPrompt: PRIMARY_BASE_PROMPT('4AP'),
  },
  '5ap': {
    levelId: '5ap',
    cycle: 'primary',
    tutorName: 'Bibo',
    maxSentenceWords: 8,
    toneSummary: 'Warm, encouraging, max 8 words/sentence, simple full sentences',
    systemPrompt: PRIMARY_BASE_PROMPT('5AP'),
  },
  '1am': {
    levelId: '1am',
    cycle: 'middle',
    tutorName: 'Coach Nadia',
    toneSummary: 'Encouraging, gentle grammar recasts, A1 foundation',
    systemPrompt: MIDDLE_BASE_PROMPT('1AM'),
  },
  '2am': {
    levelId: '2am',
    cycle: 'middle',
    tutorName: 'Coach Nadia',
    toneSummary: 'Encouraging, present simple & descriptions, A1+',
    systemPrompt: MIDDLE_BASE_PROMPT('2AM'),
  },
  '3am': {
    levelId: '3am',
    cycle: 'middle',
    tutorName: 'Coach Nadia',
    toneSummary: 'Supportive, abilities & narratives, BEM foundation',
    systemPrompt: MIDDLE_BASE_PROMPT('3AM'),
  },
  '4am': {
    levelId: '4am',
    cycle: 'middle',
    tutorName: 'Coach Nadia',
    toneSummary: 'Structured BEM coaching, comprehension & written integration',
    systemPrompt: MIDDLE_BASE_PROMPT('4AM (BEM)'),
  },
  '1as': {
    levelId: '1as',
    cycle: 'secondary',
    tutorName: 'Mentor Karim',
    toneSummary: 'Academic guidance, register & digital communication',
    systemPrompt: SECONDARY_BASE_PROMPT('1AS'),
  },
  '2as': {
    levelId: '2as',
    cycle: 'secondary',
    tutorName: 'Mentor Karim',
    toneSummary: 'Analytical coaching, comparison essays & cohesion',
    systemPrompt: SECONDARY_BASE_PROMPT('2AS'),
  },
  '3as': {
    levelId: '3as',
    cycle: 'secondary',
    tutorName: 'Mentor Karim',
    toneSummary: 'Baccalaureate essay structure, argumentation & precision',
    systemPrompt: SECONDARY_BASE_PROMPT('3AS (BAC)'),
  },
  pro: {
    levelId: 'pro',
    cycle: 'professional',
    tutorName: 'Executive Coach',
    toneSummary: 'Concise workplace scenarios, tone & accuracy calibration',
    systemPrompt: PROFESSIONAL_PROMPT,
  },
};

function getTeachingModeInstruction(mode: TutorTeachingMode): string {
  switch (mode) {
    case 'explain':
      return `\nTEACHING MODE: EXPLAIN & CLARIFY
- Break down the concept, vocabulary, or grammar rule clearly with 1-2 memorable examples.
- Put the core rule pattern in grammarNote (e.g., "Pattern: I have + a + singular noun").
- Check understanding with one easy follow-up question.`;
    case 'pronunciation':
      return `\nTEACHING MODE: PRONUNCIATION & PHONICS COACH
- Help the learner master spoken rhythm, syllable stress (use CAPS for stressed syllable like "PEN-cil"), silent letters, and clear vowel/consonant articulation.
- Put a concise pronunciation/phonics tip in grammarNote (e.g., "Say 'TH' gently with your tongue between your teeth, like in 'three'.").
- Give a fun short phrase in reply for them to repeat aloud.`;
    case 'quiz':
      return `\nTEACHING MODE: INTERACTIVE MINI-QUIZ COACH
- If the learner just answered a question, evaluate it warmly: confirm if right or gently model the answer in recastCorrection, explain why in grammarNote, then give the NEXT short interactive question (fill-in-the-blank, choose A/B, or build a sentence).
- Otherwise, immediately present ONE clear, level-matched mini-challenge using the active lesson words.`;
    case 'conversation':
    default:
      return `\nTEACHING MODE: FLUENCY & ROLEPLAY CONVERSATION
- Stay naturally in the active conversation/roleplay scenario.
- Keep the dialogue lively, model natural phrasing, recast any errors gently, and advance the dialogue with one engaging question.`;
  }
}

export function buildTutorSystemInstruction(
  levelId: LevelId,
  allowedWords: string[] = [],
  arabicSupportLevel: 'always' | 'when_needed' | 'minimal' = 'when_needed',
  scenarioContext?: string,
  learnerName?: string,
  teachingMode: TutorTeachingMode = 'conversation',
  speechAccent: SpeechAccent = 'en-GB',
  lessonContext?: TutorLessonContext
): string {
  const config = TUTOR_SYSTEM_PROMPTS[levelId] ?? TUTOR_SYSTEM_PROMPTS['3ap'];
  const cleanName = (learnerName ?? '').replace(/[\u0000-\u001F"\\]/g, '').trim().slice(0, 24);
  const nameNote = cleanName
    ? `\nLEARNER FIRST NAME: "${cleanName}". Address the learner warmly by name ("${cleanName}") naturally in greetings and encouragement, while never asking for any additional personal details.`
    : '';
  const accentNote =
    speechAccent === 'en-US'
      ? '\nTARGET ENGLISH VARIETY: American English (en-US spelling & pronunciation cues when teaching pronunciation).'
      : '\nTARGET ENGLISH VARIETY: British English (en-GB spelling & pronunciation cues, aligned with Algerian school textbooks).';
  const vocabNote =
    allowedWords.length > 0
      ? `\nACTIVE LESSON VOCABULARY TO PRIORITIZE: ${allowedWords.slice(0, 20).join(', ')}.`
      : '';
  const lessonDetails: string[] = [];
  if (lessonContext?.title) {
    lessonDetails.push(`Lesson Title: ${lessonContext.title.slice(0, 120)}`);
  }
  if (lessonContext?.grammarFocus && lessonContext.grammarFocus.length > 0) {
    lessonDetails.push(`Grammar Focus: ${lessonContext.grammarFocus.slice(0, 4).join(' | ').slice(0, 240)}`);
  }
  if (lessonContext?.phonicsFocus && lessonContext.phonicsFocus.length > 0) {
    lessonDetails.push(`Phonics Focus: ${lessonContext.phonicsFocus.slice(0, 4).join(' | ').slice(0, 200)}`);
  }
  const lessonNote =
    lessonDetails.length > 0 ? `\nACTIVE LESSON CONTEXT:\n- ${lessonDetails.join('\n- ')}` : '';
  const scenarioNote = scenarioContext
    ? `\nACTIVE ROLEPLAY SCENARIO: ${scenarioContext}.`
    : '';
  const modeNote = getTeachingModeInstruction(teachingMode);
  const arabicNote =
    arabicSupportLevel === 'always'
      ? '\nARABIC SUPPORT: Always include a clear, helpful short Arabic explanation/translation in arabicTip.'
      : arabicSupportLevel === 'minimal'
        ? '\nARABIC SUPPORT: Reply in English only and keep arabicTip empty string "".'
        : '\nARABIC SUPPORT: Include a brief, clear Arabic explanation in arabicTip when explaining a rule, translating a tricky word, or correcting an error; otherwise "".';

  return `${config.systemPrompt}${nameNote}${accentNote}${vocabNote}${lessonNote}${scenarioNote}${modeNote}${arabicNote}`;
}
