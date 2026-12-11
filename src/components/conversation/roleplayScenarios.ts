import type { CycleId } from '../../types/curriculum';

export interface RoleplayScenario {
  id: string;
  emoji: string;
  cycles: CycleId[];
  titleAr: string;
  titleFr: string;
  titleEn: string;
  contextPrompt: string;
  openingEn: string;
  starterReplies: string[];
}

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'primary_greetings',
    emoji: '👋',
    cycles: ['primary'],
    titleAr: 'التحية والتعارف',
    titleFr: 'Salutations & Présentation',
    titleEn: 'Greetings & Hello',
    contextPrompt: 'Friendly first greeting, family, or favorite color conversation for a Primary child.',
    openingEn: 'Hello! I am Bibo. What is your favorite color?',
    starterReplies: ['My favorite color is blue.', 'Hello Bibo! I like red.', 'I am happy today!'],
  },
  {
    id: 'primary_school',
    emoji: '🎒',
    cycles: ['primary'],
    titleAr: 'في القسم والأدوات المدرسية',
    titleFr: 'En classe & Fournitures',
    titleEn: 'At School',
    contextPrompt: 'Talking about school objects (pen, book, bag, ruler) in a playful classroom.',
    openingEn: 'Look at my bag! Do you have a blue pen?',
    starterReplies: ['Yes, I have a pen.', 'I have a book.', 'My bag is green!'],
  },
  {
    id: 'primary_shop',
    emoji: '🍎',
    cycles: ['primary'],
    titleAr: 'في متجر الفواكه والألعاب',
    titleFr: 'À la boutique',
    titleEn: 'At the Shop',
    contextPrompt: 'Buying simple fruits or toys politely with please and thank you.',
    openingEn: 'Welcome to my shop! Do you want an apple?',
    starterReplies: ['Yes, please! One red apple.', 'No, thank you.', 'I like bananas!'],
  },
  {
    id: 'middle_school',
    emoji: '🏫',
    cycles: ['middle'],
    titleAr: 'الحياة المدرسية والمواد',
    titleFr: 'Vie scolaire & Matières',
    titleEn: 'At School',
    contextPrompt: 'Algerian Middle School conversation about favorite subjects, timetable, and school rules.',
    openingEn: 'Hello! Let us chat about your school day. Which school subject do you enjoy most and why?',
    starterReplies: ['I enjoy English because it is fun.', 'My favorite subject is Science.', 'I have Maths on Sunday morning.'],
  },
  {
    id: 'middle_shop',
    emoji: '🛍️',
    cycles: ['middle'],
    titleAr: 'التسوّق في المتجر',
    titleFr: 'Faire les courses',
    titleEn: 'At the Shop',
    contextPrompt: 'Customer and shopkeeper roleplay asking prices, sizes, and polite requests.',
    openingEn: 'Good afternoon! Welcome to our shop. What would you like to buy today?',
    starterReplies: ['Excuse me, how much is this blue jacket?', 'I would like to buy a notebook, please.', 'Do you have a smaller size?'],
  },
  {
    id: 'middle_airport',
    emoji: '✈️',
    cycles: ['middle', 'secondary'],
    titleAr: 'في المطار والسفر',
    titleFr: 'À l’aéroport',
    titleEn: 'At the Airport',
    contextPrompt: 'Checking in at an airport desk, boarding pass, luggage, and travel plans.',
    openingEn: 'Good morning! Welcome to the check-in desk. Where are you travelling today?',
    starterReplies: ['I am flying to London with my family.', 'Here is my ticket. Where is gate 4?', 'I have one suitcase to check in.'],
  },
  {
    id: 'secondary_eco',
    emoji: '🌿',
    cycles: ['secondary'],
    titleAr: 'حماية البيئة والطاقة النظيفة',
    titleFr: 'Environnement & Énergie',
    titleEn: 'Green Cities & Ethics',
    contextPrompt: 'Baccalaureate-style discussion about sustainable energy, recycling, and civic responsibility.',
    openingEn: 'Welcome! Today we are exploring clean energy solutions. What is one practical step schools can take to protect nature?',
    starterReplies: ['Schools can encourage recycling and tree planting.', 'Solar panels can reduce electricity waste.', 'Students should save water every day.'],
  },
  {
    id: 'secondary_interview',
    emoji: '🎓',
    cycles: ['secondary'],
    titleAr: 'مقابلة منحة دراسية',
    titleFr: 'Entretien académique',
    titleEn: 'Student Exchange Interview',
    contextPrompt: 'Academic interview discussing study goals, teamwork, and strengths.',
    openingEn: 'Hello and welcome! Tell me about an academic subject or project you feel proud of.',
    starterReplies: ['I led a school science project on clean water.', 'I enjoy writing essays in English.', 'Teamwork helps us solve hard problems.'],
  },
  {
    id: 'pro_interview',
    emoji: '💼',
    cycles: ['professional'],
    titleAr: 'مقابلة عمل احترافية',
    titleFr: 'Entretien d’embauche',
    titleEn: 'Job Interview',
    contextPrompt: 'Realistic hiring manager interview assessing clarity, achievements, and diplomatic tone.',
    openingEn: 'Good morning, thank you for joining us today. Could you walk me through your background and key strengths for this role?',
    starterReplies: ['Thank you for having me. I have three years of project experience.', 'My key strength is organizing cross-functional teams.', 'I enjoy solving client problems with clear communication.'],
  },
  {
    id: 'pro_meeting',
    emoji: '📊',
    cycles: ['professional'],
    titleAr: 'اجتماع متابعة المشروع',
    titleFr: 'Réunion de projet',
    titleEn: 'Status Meeting',
    contextPrompt: 'Workplace status meeting covering milestones, risks, and diplomatic recommendations.',
    openingEn: 'Hi! Let us review this week’s project milestones. What progress has your team made, and do we face any blockers?',
    starterReplies: ['We completed the first milestone ahead of schedule.', 'There is a minor delay with testing, so I propose shifting review to Thursday.', 'Could we align on next week’s priorities?'],
  },
  {
    id: 'pro_airport',
    emoji: '🛫',
    cycles: ['professional'],
    titleAr: 'سفر الأعمال والتواصل',
    titleFr: 'Voyage d’affaires',
    titleEn: 'Business Travel',
    contextPrompt: 'Professional networking conversation at an airport business lounge before an international summit.',
    openingEn: 'Hello! Good to meet you here at the departure lounge. Which conference or client visit brings you abroad this week?',
    starterReplies: ['Nice to meet you! I am attending a technology summit.', 'I am visiting partners to discuss our annual roadmap.', 'How has your trip been so far?'],
  },
];

export function getScenariosForCycle(cycle: CycleId): RoleplayScenario[] {
  const matched = ROLEPLAY_SCENARIOS.filter((s) => s.cycles.includes(cycle));
  return matched.length > 0 ? matched : ROLEPLAY_SCENARIOS.slice(0, 3);
}
