import type { CycleId } from '../types/curriculum';
import type { ModuleId } from '../types/learner';

export interface ModuleMeta {
  id: ModuleId;
  targetPhase: number;
  titleAr: string;
  titleFr: string;
  titleEn: string;
  adaptedSummaryByCycle: Record<
    CycleId,
    { ar: string; fr: string; en: string }
  >;
}

export const LEARNING_MODULES: ModuleMeta[] = [
  {
    id: 'lessons',
    targetPhase: 2,
    titleAr: 'الدروس والمراجعة',
    titleFr: 'Leçons & Révision',
    titleEn: 'Lessons & Review',
    adaptedSummaryByCycle: {
      primary: {
        ar: '5–6 كلمات جديدة بالصوت والصور مع مراجعة ممتعة',
        fr: '5 à 6 nouveaux mots audio-visuels et révision douce',
        en: '5–6 oral-first words with audio cards and mini checks',
      },
      middle: {
        ar: 'فهم النص، القواعد في السياق والتحضير لشهادة التعليم المتوسط',
        fr: 'Compréhension, grammaire en contexte et préparation BEM',
        en: 'Reading comprehension, contextual grammar, and BEM tasks',
      },
      secondary: {
        ar: 'تحليل النصوص الحجاجية ومنهجية المقال للبكالوريا',
        fr: 'Analyse de texte et méthodologie de rédaction BAC',
        en: 'Text exploration, essay structure, and BAC readiness',
      },
      professional: {
        ar: 'وحدات مركّزة للبريد المهني والاجتماعات والمقابلات',
        fr: 'Modules ciblés : e-mails, réunions et entretiens',
        en: 'Focused briefs for emails, meetings, and presentations',
      },
    },
  },
  {
    id: 'games',
    targetPhase: 3,
    titleAr: 'الألعاب التفاعلية',
    titleFr: 'Jeux Éducatifs',
    titleEn: 'Interactive Games',
    adaptedSummaryByCycle: {
      primary: {
        ar: 'بطاقات الذاكرة، مطابقة الصور والأصوات، وجمع النجوم',
        fr: 'Mémoire, glisser-déposer image-mot et collecte d’étoiles',
        en: 'Memory cards, drag-and-drop pictures, and listening quizzes',
      },
      middle: {
        ar: 'ترتيب الجمل، تحديات الإملاء والسباق الزمني للمفردات',
        fr: 'Remise en ordre de phrases, orthographe et défis chronométrés',
        en: 'Sentence scramble, spelling builder, and timed BEM sprints',
      },
      secondary: {
        ar: 'تحديات اشتقاق الكلمات والروابط المنطقية السريعة',
        fr: 'Défis de morphologie et connecteurs logiques chronométrés',
        en: 'Morphology builders, logic linkers, and speed challenges',
      },
      professional: {
        ar: 'تمارين تحسين الأسلوب المهني واختيار التعبير الدقيق',
        fr: 'Jeux de reformulation diplomatique et précision lexicale',
        en: 'Tone-matching drills and concise phrasing sprints',
      },
    },
  },
  {
    id: 'draw',
    targetPhase: 4,
    titleAr: 'ارسم ولوّن مع الذكاء الاصطناعي',
    titleFr: 'Dessiner & Colorier (IA)',
    titleEn: 'Draw & Color with AI',
    adaptedSummaryByCycle: {
      primary: {
        ar: 'لوّن وفق تعليمات إنجليزية أو ارسم بحرية ليتعرف المساعد على رسمتك',
        fr: 'Colorie selon la consigne ou dessine librement avec l’IA',
        en: 'Follow color commands or free-draw for AI word discovery',
      },
      middle: {
        ar: 'رسم مشاهد ووصفها كتابياً مع تصحيح ذكي فوري',
        fr: 'Illustrer une scène et rédiger une description corrigée par l’IA',
        en: 'Sketch scenes and get instant AI feedback on your description',
      },
      secondary: {
        ar: 'تحليل الصور والرسوم البيانية وكتابة فقرة وصفية/حجاجية',
        fr: 'Décrire un visuel avec précision et retour argumentatif',
        en: 'Describe visual prompts in writing with structured AI feedback',
      },
      professional: {
        ar: 'وصف المخططات والشرائح المهنية والحصول على تقييم للوضوح',
        fr: 'Commenter un graphique ou une diapositive avec retour de clarté',
        en: 'Describe charts and slides with clarity and tone feedback',
      },
    },
  },
  {
    id: 'conversation',
    targetPhase: 5,
    titleAr: 'المحادثة الصوتية بالذكاء الاصطناعي',
    titleFr: 'Conversation IA Vocale',
    titleEn: 'AI Voice Conversation',
    adaptedSummaryByCycle: {
      primary: {
        ar: 'حوار لطيف بصوت واضح وجمل قصيرة مع الثعلب بيبو',
        fr: 'Dialogue doux et phrases très courtes avec Bibo',
        en: 'Gentle spoken chat with Bibo using short sequence words',
      },
      middle: {
        ar: 'تمثيل أدوار (المدرسة، المتجر، السفر) مع تصحيح هادئ',
        fr: 'Jeux de rôle (école, boutique, voyage) avec correction douce',
        en: 'School, shop & travel roleplays with gentle grammar recasts',
      },
      secondary: {
        ar: 'مناقشة مواضيع البكالوريا صوتياً وكتابياً بطلاقة متدرجة',
        fr: 'Débats guidés sur les thèmes du BAC à l’oral et à l’écrit',
        en: 'Guided oral & written discussions on Baccalaureate themes',
      },
      professional: {
        ar: 'محاكاة مقابلات العمل والاجتماعات مع تقييم النبرة والدقة',
        fr: 'Simulations d’entretien et réunions avec feedback de registre',
        en: 'Interview & meeting simulations with tone and accuracy feedback',
      },
    },
  },
  {
    id: 'progress',
    targetPhase: 6,
    titleAr: 'التقدم ولوحة الأولياء',
    titleFr: 'Progrès & Vue Parent',
    titleEn: 'Progress & Parent View',
    adaptedSummaryByCycle: {
      primary: {
        ar: 'النجوم، الشارات، الشخصيات القابلة للفتح وتقرير للأولياء',
        fr: 'Étoiles, badges, avatars débloqués et suivi parental',
        en: 'Stars, streaks, unlockable avatars, and parent summary',
      },
      middle: {
        ar: 'تتبع السلاسل، مراجعة المفردات المتباعدة وتقدم BEM',
        fr: 'Suivi des séquences, révision espacée et préparation BEM',
        en: 'Sequence mastery, spaced repetition queue, and BEM readiness',
      },
      secondary: {
        ar: 'تحليل المهارات الأربع ومؤشرات الجاهزية للبكالوريا',
        fr: 'Suivi des 4 compétences et indicateurs de préparation BAC',
        en: 'Skill breakdown across reading, writing, speaking & BAC goals',
      },
      professional: {
        ar: 'تطور المستوى من B1 إلى C1 وسجل المفردات المهنية',
        fr: 'Progression B1–C1 et suivi du vocabulaire professionnel',
        en: 'CEFR B1–C1 growth tracker and workplace vocabulary retention',
      },
    },
  },
];
