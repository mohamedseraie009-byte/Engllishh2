export interface BadgeDefinition {
  id: string;
  emoji: string;
  titleAr: string;
  titleFr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionFr: string;
  descriptionEn: string;
}

export interface AvatarDefinition {
  id: string;
  emoji: string;
  requiredStars: number;
  nameAr: string;
  nameFr: string;
  nameEn: string;
}

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: 'first-step',
    emoji: '🌱',
    titleAr: 'الخطوة الأولى',
    titleFr: 'Premier pas',
    titleEn: 'First Step',
    descriptionAr: 'بدأت رحلة تعلّم الإنجليزية.',
    descriptionFr: 'Vous avez commencé votre parcours en anglais.',
    descriptionEn: 'Started your English learning journey.',
  },
  {
    id: 'first-lesson',
    emoji: '📘',
    titleAr: 'مستكشف الدروس',
    titleFr: 'Explorateur de leçons',
    titleEn: 'Lesson Explorer',
    descriptionAr: 'أكملت أول حصة تعليمية.',
    descriptionFr: 'Première leçon terminée.',
    descriptionEn: 'Completed your first guided lesson.',
  },
  {
    id: 'five-sections',
    emoji: '🏔️',
    titleAr: 'متسلق المقاطع',
    titleFr: 'As des séquences',
    titleEn: 'Curriculum Climber',
    descriptionAr: 'أكملت 5 حصص تعليمية بنجاح.',
    descriptionFr: '5 sections complétées avec succès.',
    descriptionEn: 'Completed 5 curriculum sections.',
  },
  {
    id: 'vocab-20',
    emoji: '🧠',
    titleAr: 'جامع المفردات',
    titleFr: 'Collectionneur de mots',
    titleEn: 'Word Collector',
    descriptionAr: 'تدرّبت على 20 كلمة في المراجعة المتباعدة.',
    descriptionFr: '20 mots enregistrés en révision espacée.',
    descriptionEn: 'Tracked 20+ words in spaced repetition.',
  },
  {
    id: 'first-game',
    emoji: '🎮',
    titleAr: 'نجم الألعاب',
    titleFr: 'Joueur motivé',
    titleEn: 'Game Starter',
    descriptionAr: 'أنهيت أول جولة لعبة تعليمية.',
    descriptionFr: 'Première partie éducative terminée.',
    descriptionEn: 'Completed your first educational mini-game.',
  },
  {
    id: 'memory-master',
    emoji: '🃏',
    titleAr: 'بطل الذاكرة',
    titleFr: 'Maître de mémoire',
    titleEn: 'Memory Ace',
    descriptionAr: 'أكملت لعبة بطاقات الذاكرة بنجاح.',
    descriptionFr: 'Jeu de mémoire réussi.',
    descriptionEn: 'Cleared the Memory Cards challenge.',
  },
  {
    id: 'spelling-star',
    emoji: '🔤',
    titleAr: 'نجم الإملاء',
    titleFr: 'As de l’orthographe',
    titleEn: 'Spelling Star',
    descriptionAr: 'أكملت تحدي بناء الإملاء.',
    descriptionFr: 'Défi d’orthographe complété.',
    descriptionEn: 'Completed the Spelling Builder game.',
  },
  {
    id: 'speed-champion',
    emoji: '⚡',
    titleAr: 'متحدّي السرعة',
    titleFr: 'Champion chrono',
    titleEn: 'Speed Challenger',
    descriptionAr: 'حققت 5 إجابات صحيحة فأكثر في التحدي الزمني.',
    descriptionFr: '5 bonnes réponses ou plus au défi chrono.',
    descriptionEn: 'Scored 5+ right answers in the Timed Challenge.',
  },
  {
    id: 'star-25',
    emoji: '🌟',
    titleAr: 'حاصد النجوم',
    titleFr: 'Chasseur d’étoiles',
    titleEn: 'Star Collector',
    descriptionAr: 'جمعت 25 نجمة من الدروس والألعاب.',
    descriptionFr: '25 étoiles accumulées.',
    descriptionEn: 'Earned 25 stars across lessons and games.',
  },
  {
    id: 'streak-3',
    emoji: '🔥',
    titleAr: 'سلسلة 3 أيام',
    titleFr: 'Série de 3 jours',
    titleEn: '3-Day Streak',
    descriptionAr: 'تعلّمت لمدة 3 أيام متتالية.',
    descriptionFr: '3 jours d’apprentissage consécutifs.',
    descriptionEn: 'Learned for 3 consecutive days.',
  },
  {
    id: 'creative-artist',
    emoji: '🎨',
    titleAr: 'فنان اللغة',
    titleFr: 'Artiste créatif',
    titleEn: 'Creative Artist',
    descriptionAr: 'أكملت نشاطاً في الرسم أو وصف الصور.',
    descriptionFr: 'Activité de dessin ou description d’image réussie.',
    descriptionEn: 'Completed a Draw, Color, or Picture Description challenge.',
  },
  {
    id: 'chat-starter',
    emoji: '💬',
    titleAr: 'متحدّث واثق',
    titleFr: 'Orateur confiant',
    titleEn: 'Confident Speaker',
    descriptionAr: 'أجريت محادثة باللغة الإنجليزية مع المعلّم الذكي.',
    descriptionFr: 'Conversation pratiquée avec le tuteur IA.',
    descriptionEn: 'Practiced speaking and chatting with the AI tutor.',
  },
];

export const AVATAR_CATALOG: AvatarDefinition[] = [
  {
    id: 'fennec-scholar',
    emoji: '🦊',
    requiredStars: 0,
    nameAr: 'بيبو الفنك',
    nameFr: 'Bibo le Fennec',
    nameEn: 'Bibo Fennec',
  },
  {
    id: 'atlas-owl',
    emoji: '🦉',
    requiredStars: 5,
    nameAr: 'بومة الأطلس',
    nameFr: 'Hibou de l’Atlas',
    nameEn: 'Atlas Owl',
  },
  {
    id: 'sahara-falcon',
    emoji: '🦅',
    requiredStars: 12,
    nameAr: 'صقر الصحراء',
    nameFr: 'Faucon du Sahara',
    nameEn: 'Sahara Falcon',
  },
  {
    id: 'med-dolphin',
    emoji: '🐬',
    requiredStars: 20,
    nameAr: 'دلفين المتوسط',
    nameFr: 'Dauphin bleu',
    nameEn: 'Blue Dolphin',
  },
  {
    id: 'cedar-lion',
    emoji: '🦁',
    requiredStars: 35,
    nameAr: 'أسد الأرز',
    nameFr: 'Lion des Cèdres',
    nameEn: 'Cedar Lion',
  },
  {
    id: 'star-astronaut',
    emoji: '🚀',
    requiredStars: 50,
    nameAr: 'رائد النجوم',
    nameFr: 'Explorateur spatial',
    nameEn: 'Star Explorer',
  },
];

export function getUnlockedAvatarIdsForStars(stars: number): string[] {
  return AVATAR_CATALOG.filter((av) => stars >= av.requiredStars).map((av) => av.id);
}
