import type { CycleId, LevelId } from '../types/curriculum';

export interface CycleMeta {
  id: CycleId;
  imagePath: string;
  mascotImagePath?: string;
  accentHex: string;
  surfaceHex: string;
  canvasHex: string;
  borderHex: string;
  textHex: string;
  cefrLabel: string;
  uiDensity: 'playful' | 'structured' | 'academic' | 'executive';
}

export interface LevelMeta {
  id: LevelId;
  cycle: CycleId;
  code: string;
  yearLabelEn: string;
  yearLabelAr: string;
  yearLabelFr: string;
  focusEn: string;
  focusAr: string;
  focusFr: string;
  cefr: string;
  examBadge?: string;
}

export const CYCLES: Record<CycleId, CycleMeta> = {
  primary: {
    id: 'primary',
    imagePath: '/src/assets/images/study_desk_path_1796927538527.jpg',
    mascotImagePath: '/src/assets/images/word_journey_explorer_1796927539525.jpg',
    accentHex: '#2563EB',
    surfaceHex: '#FFFFFF',
    canvasHex: '#FFFDF7',
    borderHex: '#FDE68A',
    textHex: '#1E293B',
    cefrLabel: 'Pre-A1 – A1.1',
    uiDensity: 'playful',
  },
  middle: {
    id: 'middle',
    imagePath: '/src/assets/images/study_desk_path_1796927538527.jpg',
    accentHex: '#0D9488',
    surfaceHex: '#FFFFFF',
    canvasHex: '#F8FAFC',
    borderHex: '#CBD5E1',
    textHex: '#0F172A',
    cefrLabel: 'A1 – A2',
    uiDensity: 'structured',
  },
  secondary: {
    id: 'secondary',
    imagePath: '/src/assets/images/study_desk_path_1796927538527.jpg',
    accentHex: '#4338CA',
    surfaceHex: '#FFFFFF',
    canvasHex: '#F9FAFB',
    borderHex: '#E2E8F0',
    textHex: '#111827',
    cefrLabel: 'A2+ – B2-',
    uiDensity: 'academic',
  },
  professional: {
    id: 'professional',
    imagePath: '/src/assets/images/study_desk_path_1796927538527.jpg',
    accentHex: '#059669',
    surfaceHex: '#FFFFFF',
    canvasHex: '#F8FAFC',
    borderHex: '#E2E8F0',
    textHex: '#0F172A',
    cefrLabel: 'B1 – C1',
    uiDensity: 'executive',
  },
};

export const LEVELS: LevelMeta[] = [
  {
    id: '3ap',
    cycle: 'primary',
    code: '3AP',
    yearLabelEn: '3rd Year Primary',
    yearLabelAr: 'السنة الثالثة ابتدائي',
    yearLabelFr: '3ème Année Primaire',
    focusEn: 'Oral-first family, school, home, playtime, pets & birthday (6 sequences)',
    focusAr: 'شفهي أولاً: العائلة، المدرسة، البيت، الألعاب، الحيوانات الأليفة وعيد الميلاد',
    focusFr: 'Oral d’abord : famille, école, maison, jouets, animaux et anniversaire',
    cefr: 'Pre-A1',
  },
  {
    id: '4ap',
    cycle: 'primary',
    code: '4AP',
    yearLabelEn: '4th Year Primary',
    yearLabelAr: 'السنة الرابعة ابتدائي',
    yearLabelFr: '4ème Année Primaire',
    focusEn: 'Extended family, school facilities, games, healthy food & animals (5 sequences)',
    focusAr: 'العائلة والمهن، مرافق المدرسة، الألعاب، الغذاء الصحي والحيوانات',
    focusFr: 'Famille élargie, école, loisirs, alimentation saine et animaux',
    cefr: 'Pre-A1 / A1.1',
  },
  {
    id: '5ap',
    cycle: 'primary',
    code: '5AP',
    yearLabelEn: '5th Year Primary',
    yearLabelAr: 'السنة الخامسة ابتدائي',
    yearLabelFr: '5ème Année Primaire',
    focusEn: 'Jobs, hobbies, hometown amenities, directions, holidays & travelling',
    focusAr: 'المهن، الهوايات، مرافق المدينة، الاتجاهات، العطل والسفر',
    focusFr: 'Métiers, loisirs, équipements urbains, itinéraires et voyages',
    cefr: 'A1.1',
  },
  {
    id: '1am',
    cycle: 'middle',
    code: '1AM',
    yearLabelEn: '1st Year Middle',
    yearLabelAr: 'السنة الأولى متوسط',
    yearLabelFr: '1ère Année Moyenne',
    focusEn: 'Identity, country, school & guided short paragraphs',
    focusAr: 'الهوية، الوطن، المدرسة وكتابة فقرات موجّهة',
    focusFr: 'Identité, pays, école et paragraphes guidés',
    cefr: 'A1',
  },
  {
    id: '2am',
    cycle: 'middle',
    code: '2AM',
    yearLabelEn: '2nd Year Middle',
    yearLabelAr: 'السنة الثانية متوسط',
    yearLabelFr: '2ème Année Moyenne',
    focusEn: 'Physical traits, hobbies & present simple habits',
    focusAr: 'الوصف الجسدي، الهوايات والمضارع البسيط',
    focusFr: 'Description physique, loisirs et présent simple',
    cefr: 'A1+',
  },
  {
    id: '3am',
    cycle: 'middle',
    code: '3AM',
    yearLabelEn: '3rd Year Middle',
    yearLabelAr: 'السنة الثالثة متوسط',
    yearLabelFr: '3ème Année Moyenne',
    focusEn: 'Abilities, personality, prefixes & reading comprehension',
    focusAr: 'القدرات، الشخصية، فهم المقروء والكتابة',
    focusFr: 'Capacités, personnalité et compréhension écrite',
    cefr: 'A2-',
  },
  {
    id: '4am',
    cycle: 'middle',
    code: '4AM',
    yearLabelEn: '4th Year Middle',
    yearLabelAr: 'السنة الرابعة متوسط',
    yearLabelFr: '4ème Année Moyenne',
    focusEn: 'BEM prep: landmarks, passive voice & situations of integration',
    focusAr: 'تحضير شهادة التعليم المتوسط: المعالم والوضعية الإدماجية',
    focusFr: 'Préparation BEM : monuments, passif et intégration',
    cefr: 'A2',
    examBadge: 'BEM',
  },
  {
    id: '1as',
    cycle: 'secondary',
    code: '1AS',
    yearLabelEn: '1st Year Secondary',
    yearLabelAr: 'السنة الأولى ثانوي',
    yearLabelFr: '1ère Année Secondaire',
    focusEn: 'Formal communication, purpose clauses & study texts',
    focusAr: 'التواصل الرسمي، جمل الغاية وتحليل النصوص',
    focusFr: 'Communication formelle et analyse de textes',
    cefr: 'A2+ / B1-',
  },
  {
    id: '2as',
    cycle: 'secondary',
    code: '2AS',
    yearLabelEn: '2nd Year Secondary',
    yearLabelAr: 'السنة الثانية ثانوي',
    yearLabelFr: '2ème Année Secondaire',
    focusEn: 'Compare & contrast essays, coherence & social innovation',
    focusAr: 'مقالات المقارنة، الترابط النصي والابتكار',
    focusFr: 'Essais comparatifs, cohérence et innovation',
    cefr: 'B1',
  },
  {
    id: '3as',
    cycle: 'secondary',
    code: '3AS',
    yearLabelEn: '3rd Year Secondary',
    yearLabelAr: 'السنة الثالثة ثانوي',
    yearLabelFr: '3ème Année Secondaire',
    focusEn: 'Baccalaureate text analysis, ethics & argumentative essays',
    focusAr: 'تحضير البكالوريا: تحليل النصوص والمقال الحجاجي',
    focusFr: 'Préparation BAC : analyse et essai argumentatif',
    cefr: 'B1+ / B2-',
    examBadge: 'BAC',
  },
  {
    id: 'pro',
    cycle: 'professional',
    code: 'PRO',
    yearLabelEn: 'Professional Track',
    yearLabelAr: 'المسار المهني',
    yearLabelFr: 'Parcours Professionnel',
    focusEn: 'Executive emails, meetings, job interviews & presentations',
    focusAr: 'البريد المهني، الاجتماعات، مقابلات العمل والعروض',
    focusFr: 'E-mails, réunions, entretiens et présentations',
    cefr: 'B1 – C1',
    examBadge: 'CEFR B1–C1',
  },
];

export function getLevelMeta(levelId: LevelId): LevelMeta {
  return LEVELS.find((item) => item.id === levelId) ?? LEVELS[0];
}
