export type CycleId = 'primary' | 'middle' | 'secondary' | 'professional';

export type LevelId =
  | '3ap'
  | '4ap'
  | '5ap'
  | '1am'
  | '2am'
  | '3am'
  | '4am'
  | '1as'
  | '2as'
  | '3as'
  | 'pro';

export type UiLanguage = 'ar' | 'fr' | 'en';
export type SpeechAccent = 'en-US' | 'en-GB';

export interface VocabularyItem {
  id: string;
  word: string;
  phonetic?: string;
  arabicHint: string;
  frenchHint?: string;
  exampleSentence: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'expression' | 'number' | 'pronoun';
  visualEmoji?: string;
}

export interface LearningSituation {
  id: string;
  type: 'initial' | 'installing_resources' | 'integration' | 'assessment';
  titleEn: string;
  titleAr: string;
  objectiveEn: string;
  promptEn: string;
}

export interface PhonicsFocus {
  targetSounds: string[];
  examples: string[];
  note?: string;
}

export interface ListeningScriptLine {
  speaker?: string;
  text: string;
}

export interface ListeningScript {
  title?: string;
  lines: ListeningScriptLine[];
}

export interface ReadingText {
  title?: string;
  text: string;
  wordCount?: number;
}

export interface ComprehensionQuestion {
  id: string;
  skill: 'main_idea' | 'specific_detail';
  promptEn: string;
  promptAr?: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
}

export interface PracticeItem {
  id: string;
  kind:
    | 'meaning'
    | 'gap_fill'
    | 'word_order'
    | 'phonics'
    | 'intruder'
    | 'spelling_puzzle'
    | 'true_false'
    | 'dialogue_order';
  promptEn: string;
  promptAr?: string;
  audioPrompt?: string;
  options: string[];
  correctAnswer: string;
  explanationEn?: string;
  explanationAr?: string;
}

export interface HandwritingPractice {
  strokeFamilyName: string;
  strokeFamilyNameAr?: string;
  letters: string[];
  sampleWords?: string[];
  guideNote?: string;
}

export interface CurriculumSection {
  id: string;
  titleEn: string;
  titleAr: string;
  titleFr: string;
  focusSkills: Array<'listening' | 'speaking' | 'reading' | 'writing'>;
  maxNewWords: number;
  vocabulary: VocabularyItem[];
  grammarFocus: string[];
  communicativeFunctions: string[];
  learningSituations: LearningSituation[];
  tasks: string[];
  formativeAssessment: string;
  phonicsFocus?: PhonicsFocus;
  handwritingNote?: string;
  handwritingPractice?: HandwritingPractice;
  listeningScript?: ListeningScript;
  readingText?: ReadingText;
  communicativeSituation?: string[];
  comprehensionQuestions?: ComprehensionQuestion[];
  practiceItems?: PracticeItem[];
}

export interface CurriculumSequence {
  id: string;
  number: number;
  titleEn: string;
  titleAr: string;
  titleFr: string;
  theme: string;
  estimatedMinutes: number;
  sections: CurriculumSection[];
}

export interface OfficialSyllabusPlaceholder {
  status:
    | 'OFFICIAL_CNP_GUIDE_2023'
    | 'OFFICIAL_CNP_GUIDE_2024'
    | 'PLACEHOLDER_FOR_OFFICIAL_MEN_SYLLABUS';
  pasteOfficialSyllabusHere: string;
  targetCompetenciesPlaceholder: string[];
  officialReferenceNote: string;
}

export interface LevelCurriculum {
  levelId: LevelId;
  cycle: CycleId;
  code: string;
  cefrRange: string;
  examAlignment?: string;
  globalCompetence?: string;
  projectTitle?: string;
  officialSyllabusPlaceholder: OfficialSyllabusPlaceholder;
  sequences: CurriculumSequence[];
}
