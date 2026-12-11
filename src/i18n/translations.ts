import type { CycleId, UiLanguage } from '../types/curriculum';

export interface TranslationDictionary {
  brandName: string;
  navLevels: string;
  navModules: string;
  navSyllabus: string;
  navParents: string;
  ctaPlacement: string;
  offlineBanner: string;
  onlineReadyLabel: string;
  heroKicker: string;
  heroTitleByCycle: Record<CycleId, string>;
  heroSubtitleByCycle: Record<CycleId, string>;
  selectCycleHeading: string;
  selectLevelHeading: string;
  cycleNames: Record<CycleId, string>;
  cycleTaglines: Record<CycleId, string>;
  activeLevelLabel: string;
  cefrLabel: string;
  sequencesCountLabel: string;
  openSyllabusBtn: string;
  listenBtn: string;
  takePlacementBtn: string;
  modulesHeading: string;
  modulesSubheading: string;
  openModulePreview: string;
  phaseBadgePrefix: string;
  mascotGreetingPrimary: string;
  mascotGreetingOlder: string;
  mascotListenPrompt: string;
  syllabusDrawerTitle: string;
  officialPlaceholderTitle: string;
  officialPlaceholderHint: string;
  sequencePrefix: string;
  vocabularyHeading: string;
  grammarHeading: string;
  functionsHeading: string;
  situationsHeading: string;
  assessmentHeading: string;
  closeLabel: string;
  parentGateTitle: string;
  parentGateSubtitle: string;
  parentGateQuestionPrefix: string;
  parentGateUnlockBtn: string;
  parentGateWrongAnswer: string;
  parentSettingsTitle: string;
  settingSoundLabel: string;
  settingAutoSpeakLabel: string;
  settingArabicSupportLabel: string;
  settingAccentLabel: string;
  settingCacheOfflineBtn: string;
  settingCacheDone: string;
  settingResetProgressBtn: string;
  settingResetConfirm: string;
  arabicSupportOptions: {
    always: string;
    when_needed: string;
    minimal: string;
  };
  placementTitle: string;
  placementSubtitle: string;
  placementResultPrefix: string;
  placementApplyBtn: string;
  placementNextBtn: string;
  placementFinishBtn: string;
  accentLabel: string;
  soundOn: string;
  soundOff: string;
  privacyFooterNote: string;
  architectureNote: string;
  startLessonBtn: string;
  reviewVocabBtn: string;
  openWorkspaceBtn: string;
  officialCnpBadgeTitle: string;
  sectionPrefix: string;
  phonicsHeading: string;
  handwritingHeading: string;
  startThisLessonBtn: string;
  backToHubBtn: string;
  lessonsTabLabel: string;
  srsReviewTabLabel: string;
  dueCardsLabel: string;
  completedLabel: string;
  stepDiscoverLabel: string;
  stepContextLabel: string;
  stepPracticeLabel: string;
  stepCheckLabel: string;
  hearSentenceBtn: string;
  prevBtn: string;
  nextBtn: string;
  playDialogueBtn: string;
  readAloudBtn: string;
  checkComprehensionHeading: string;
  correctFeedback: string;
  tryAgainFeedback: string;
  practiceCompleteHint: string;
  exitTicketTitle: string;
  exitLearnedLabel: string;
  exitNeedHelpLabel: string;
  exitFeelingLabel: string;
  feelingExcited: string;
  feelingHappy: string;
  feelingUnsure: string;
  finishLessonBtn: string;
  lessonCompletedBanner: string;
  srsRevealBtn: string;
  srsHardLabel: string;
  srsGoodLabel: string;
  srsEasyLabel: string;
  srsDaysUnit: string;
  srsEmptyTitle: string;
  srsEmptyHint: string;
  srsReviewAllBtn: string;
  srsModeDueOnly: string;
  srsModeAllWords: string;
  playGamesBtn: string;
  gamesTitle: string;
  gamesAllSequences: string;
  gamesRewardsToggle: string;
  gamesAvatarsTitle: string;
  gamesBadgesTitle: string;
  gamesEquipAvatarBtn: string;
  gamesEquippedLabel: string;
  gamesUnlockStarsPrefix: string;
  gameRewardBannerPrefix: string;
  gameNewRoundBtn: string;
  gameRoundCleared: string;
  gameMovesLabel: string;
  gameMatchPrompt: string;
  gameMemoryPrompt: string;
  gameDragPrompt: string;
  gameWordBankLabel: string;
  gameDropHereLabel: string;
  gameSpellingPrompt: string;
  gameUndoBtn: string;
  gameClearBtn: string;
  gameListeningPrompt: string;
  gameScramblePrompt: string;
  gameTapWordsBelow: string;
  gameCheckAnswerBtn: string;
  gameTimedPrompt: string;
  gameTimedIntro: string;
  gameStartTimedBtn: string;
  gameTimedScoreLabel: string;
  gameModeNames: {
    matching: string;
    memory: string;
    dragdrop: string;
    spelling: string;
    listening: string;
    scramble: string;
    timed: string;
  };
  drawBtn: string;
  drawTitle: string;
  drawSubtitle: string;
  drawModeGuided: string;
  drawModeFree: string;
  drawModeDescribe: string;
  drawToolFill: string;
  drawToolBrush: string;
  drawToolEraser: string;
  drawFreePrompt: string;
  drawWriteLabel: string;
  drawCheckColorsBtn: string;
  drawAskBiboBtn: string;
  drawIdentifyAiBtn: string;
  drawFeedbackAiBtn: string;
  drawAnalyzingBtn: string;
  drawTryColorHint: string;
  drawWriteMoreHint: string;
  drawAiOfflineHint: string;
  drawAiResultTitle: string;
  drawModelSentenceLabel: string;
  drawAutoRecognizeLabel: string;
  drawAutoWaitingHint: string;
  drawAutoSpeakingHint: string;
  drawFullscreenBtn: string;
  drawExitFullscreenBtn: string;
  drawEnhanceAiBtn: string;
  drawEnhancingBtn: string;
  drawEnhancedBadge: string;
  drawNeedSketchHint: string;
  drawStrokeColorLabel: string;
  drawStrokeSizeLabel: string;
  drawCustomColorLabel: string;
  aiUnavailableError: string;
  aiQuotaError: string;
  aiGenericError: string;
  chatBtn: string;
  chatTitle: string;
  chatSubtitle: string;
  chatAutoSpeakLabel: string;
  chatScenariosTitle: string;
  chatFocusVocabTitle: string;
  chatResetBtn: string;
  chatThinkingLabel: string;
  chatOfflineHint: string;
  chatSuggestionsLabel: string;
  chatSpeakBtn: string;
  chatListeningLabel: string;
  chatStartMicBtn: string;
  chatStopMicBtn: string;
  chatSendBtn: string;
  chatInputPlaceholder: string;
  chatMicUnsupported: string;
  chatMicPermissionDenied: string;
  chatMicRetryHint: string;
  tutorModes: {
    conversation: string;
    explain: string;
    pronunciation: string;
    quiz: string;
  };
  lessonAskAssistantBtn: string;
  lessonAssistantTitle: string;
  lessonAssistantSubtitle: string;
  lessonAssistantExplainPrompt: string;
  lessonAssistantPronouncePrompt: string;
  lessonAssistantQuizPrompt: string;
  lessonAssistantDialoguePrompt: string;
  tutorGrammarNoteLabel: string;
  progressBtn: string;
  progressTitle: string;
  progressLearnerTab: string;
  progressParentTab: string;
  progressKpiStars: string;
  progressKpiStreak: string;
  progressKpiLessons: string;
  progressKpiWords: string;
  progressKpiActivities: string;
  progressProfileTitle: string;
  progressNicknameLabel: string;
  progressNicknamePlaceholder: string;
  progressSaveBtn: string;
  progressSavedNote: string;
  progressSequencesTitle: string;
  progressSrsTitle: string;
  progressSrsMastered: string;
  progressSrsLearning: string;
  progressSrsDue: string;
  progressParentSummaryTitle: string;
  progressParentSummaryHint: string;
  progressPrintBtn: string;
  progressParentGames: string;
  progressParentArt: string;
  progressParentChats: string;
  progressExitLogTitle: string;
  progressExitLogEmpty: string;
  progressGoalTitle: string;
  progressDailyTargetLabel: string;
  accountPickerTitle: string;
  accountPickerSubtitle: string;
  accountCreateTitle: string;
  accountCreateSubtitle: string;
  accountSavedListTitle: string;
  accountAddNewBtn: string;
  accountUnnamedLearner: string;
  accountEnterBtn: string;
  accountDeleteBtn: string;
  accountDeleteConfirmBtn: string;
  accountFormHeading: string;
  accountFormHint: string;
  accountNameLabel: string;
  accountNamePlaceholder: string;
  accountNameRequiredError: string;
  accountCreateStartBtn: string;
  accountSwitchBtn: string;
  accountHelloPrefix: string;
  sidebarHomeLabel: string;
  sidebarToolsHeading: string;
  sidebarSettingsLabel: string;
  settingsPageTitle: string;
  settingsPageSubtitle: string;
  settingsLevelHint: string;
  settingsLanguageVoiceTitle: string;
  settingsInterfaceLangLabel: string;
  settingsLearningPrefsTitle: string;
  settingsApiTitle: string;
  settingsApiDesc: string;
  settingsApiUrlLabel: string;
  settingsApiUrlPlaceholder: string;
  settingsApiSaveTestBtn: string;
  settingsApiResetBtn: string;
  settingsApiTestingLabel: string;
  settingsApiConnectedMsg: string;
  settingsApiUnavailableMsg: string;
  settingsApiOfflineMsg: string;
  settingsApiInvalidUrlMsg: string;
  settingsApiSecurityNote: string;
  settingsAiModelSectionTitle: string;
  settingsAiModelLabel: string;
  settingsRefreshModelsBtn: string;
  settingsRefreshingModelsBtn: string;
  settingsModelsRefreshedLive: string;
  settingsModelsRefreshedCached: string;
  settingsUsageTitle: string;
  settingsUsageRequestsLabel: string;
  settingsUsageResetBtn: string;
  settingsServerKeyStatusLabel: string;
  settingsServerKeyReadyNote: string;
  settingsServerKeyMissingNote: string;
  homeQuickStartHint: string;
  homeReviewSummary: string;
  openMenuLabel: string;
  accountPhotoLabel: string;
  accountChoosePhotoBtn: string;
  accountChangePhotoBtn: string;
  accountRemovePhotoBtn: string;
  accountPhotoHint: string;
  accountPhotoError: string;
  lessonBookPageLabel: string;
  lessonOfLabel: string;
  lessonPrevPageBtn: string;
  lessonNextPageBtn: string;
  lessonPhonicsToggle: string;
  themeDarkLabel: string;
  themeLightLabel: string;
  settingThemeLabel: string;
  homeResumeLessonBtn: string;
  homeDueWordsLabel: string;
  homeLearningPathKicker: string;
  homeContinueBtn: string;
  homeRoleplayTitle: string;
  homeRoleplayDesc: string;
  homeRoleplayTag: string;
  homeCourseTitle: string;
  homeCourseDesc: string;
  homeCourseTag: string;
  homeVoiceAiTitle: string;
  homeVoiceAiDesc: string;
  homeWordJourneyTitle: string;
  homeWordJourneyDesc: string;
  homePlayBtn: string;
  homeWordsSpellingTag: string;
  navHomeShort: string;
  navLessonsShort: string;
  navGamesShort: string;
  navDrawShort: string;
  navProgressShort: string;
  lessonCorrectTitle: string;
  lessonCorrectEncourage: string;
  lessonWrongTitle: string;
  lessonRetryBtn: string;
  lessonChooseCorrectPrompt: string;
  handwritingTraceTitle: string;
  handwritingClearBtn: string;
  handwritingTapLetterHint: string;
  handwritingGuideLabel: string;
  handwritingPracticedBtn: string;
  handwritingDoneFeedback: string;
  phonicsTapToHearHint: string;
  practiceKindLabels: {
    meaning: string;
    gap_fill: string;
    word_order: string;
    phonics: string;
    intruder: string;
    spelling_puzzle: string;
    true_false: string;
    dialogue_order: string;
  };
}

export const TRANSLATIONS: Record<UiLanguage, TranslationDictionary> = {
  ar: {
    brandName: 'تعلم مع بسمة',
    navLevels: 'المستويات',
    navModules: 'الوحدات',
    navSyllabus: 'المنهاج',
    navParents: 'الأولياء',
    ctaPlacement: 'تحديد المستوى',
    offlineBanner:
      'أنت الآن بدون اتصال بالإنترنت — الدروس والألعاب المحفوظة تعمل بشكل طبيعي، وميزات الذكاء الاصطناعي تتوقف بأمان حتى يعود الاتصال.',
    onlineReadyLabel: 'متصل',
    heroKicker: 'تعلّم الإنجليزية وفق المنهاج الجزائري وبالمقاربة بالكفاءات',
    heroTitleByCycle: {
      primary: 'مرحباً بك في مغامرة الإنجليزية الممتعة!',
      middle: 'أتقن الإنجليزية بثقة نحو شهادة التعليم المتوسط',
      secondary: 'تحليل النصوص والكتابة الأكاديمية للبكالوريا',
      professional: 'إنجليزية مهنية واضحة للاجتماعات والمقابلات',
    },
    heroSubtitleByCycle: {
      primary: 'أزرار كبيرة، ألوان دافئة، ونطق صوتي واضح مع صديقك الثعلب بيبو خطوة بخطوة.',
      middle: 'مقاطع تعليمية منظمة، قواعد في السياق، ووضعيات إدماجية متدرجة.',
      secondary: 'منهجية تحليل النصوص، بناء المقال الحجاجي، ومراجعة المفردات.',
      professional: 'مراسلات دقيقة، محاكاة مقابلات العمل، وتصحيح النبرة والأسلوب.',
    },
    selectCycleHeading: 'اختر الطور التعليمي',
    selectLevelHeading: 'اختر السنة الدراسية',
    cycleNames: {
      primary: 'الطور الابتدائي (3AP–5AP)',
      middle: 'الطور المتوسط (1AM–4AM)',
      secondary: 'الطور الثانوي (1AS–3AS)',
      professional: 'المستوى المهني (B1–C1)',
    },
    cycleTaglines: {
      primary: 'شفهي أولاً · 5–7 كلمات في الدرس',
      middle: 'تحضير BEM · قراءة وكتابة',
      secondary: 'تحضير البكالوريا · نصوص ومقالات',
      professional: 'العمل · بريد واجتماعات',
    },
    activeLevelLabel: 'المستوى المختار',
    cefrLabel: 'الإطار الأوروبي',
    sequencesCountLabel: 'مقاطع جاهزة',
    openSyllabusBtn: 'معاينة المنهاج والمفردات',
    listenBtn: 'استمع للنطق',
    takePlacementBtn: 'تحديد المستوى',
    modulesHeading: 'الوحدات التعليمية المكيّفة لهذا المستوى',
    modulesSubheading: 'تتكيّف كل وحدة تلقائياً في التصميم والصعوبة ونبرة المعلّم الذكي حسب السنة المختارة.',
    openModulePreview: 'معاينة الوحدة',
    phaseBadgePrefix: 'المرحلة',
    mascotGreetingPrimary: 'مرحباً يا بطل! اضغط لتسمع كلمتنا الأولى اليوم.',
    mascotGreetingOlder: 'أهلاً بك! استمع لنموذج النطق أو افتح الدرس الأول مباشرة.',
    mascotListenPrompt: 'استمع: Hello! Let us learn English together!',
    syllabusDrawerTitle: 'هيكل المقاطع والحصص (المقاربة بالكفاءات)',
    officialPlaceholderTitle: 'موضع إدراج المنهاج الرسمي لوزارة التربية الوطنية',
    officialPlaceholderHint:
      'تم ترك هذا الحقل واضحاً لتقوم بلصق نص المنهاج الرسمي مباشرة دون اختلاق أي توصيف رسمي.',
    sequencePrefix: 'المقطع',
    vocabularyHeading: 'المفردات الأساسية',
    grammarHeading: 'التركيب والأنماط المستهدفة',
    functionsHeading: 'الوظائف التواصلية',
    situationsHeading: 'وضعيات التعلّم',
    assessmentHeading: 'التقويم التكويني',
    closeLabel: 'إغلاق',
    parentGateTitle: 'بوابة الأولياء والمعلمين',
    parentGateSubtitle: 'أجب عن العملية الحسابية البسيطة لفتح الإعدادات الحساسة وحماية الطفل.',
    parentGateQuestionPrefix: 'كم يساوي:',
    parentGateUnlockBtn: 'فتح الإعدادات',
    parentGateWrongAnswer: 'الإجابة غير صحيحة، حاول مرة أخرى.',
    parentSettingsTitle: 'إعدادات الأمان والتعلّم',
    settingSoundLabel: 'تفعيل المؤثرات الصوتية اللطيفة',
    settingAutoSpeakLabel: 'نطق الكلمات تلقائياً عند العرض',
    settingArabicSupportLabel: 'مستوى الشرح بالعربية في المحادثة والدروس',
    settingAccentLabel: 'لهجة النطق الصوتي',
    settingCacheOfflineBtn: 'حفظ كل المناهج للعمل بدون إنترنت',
    settingCacheDone: 'تم حفظ المناهج محلياً بنجاح',
    settingResetProgressBtn: 'إعادة ضبط تقدم المتعلم',
    settingResetConfirm: 'تمت إعادة الضبط.',
    arabicSupportOptions: {
      always: 'دائماً مع الكلمات الجديدة',
      when_needed: 'عند الحاجة فقط (موصى به)',
      minimal: 'إنجليزية فقط',
    },
    placementTitle: 'تحديد المستوى السريع',
    placementSubtitle: 'أجب عن 4 أسئلة قصيرة لنقترح لك نقطة البداية الأنسب.',
    placementResultPrefix: 'المستوى المقترح لك:',
    placementApplyBtn: 'اعتماد هذا المستوى',
    placementNextBtn: 'التالي',
    placementFinishBtn: 'عرض النتيجة',
    accentLabel: 'النطق',
    soundOn: 'الصوت مفعل',
    soundOff: 'الصوت صامت',
    privacyFooterNote: 'بيئة آمنة للأطفال · بدون إعلانات · بدون جمع بيانات شخصية · التقدم محفوظ محلياً على جهازك',
    architectureNote: 'منصة متكاملة: الدروس والمراجعة، الألعاب، الرسم الذكي، المحادثة الصوتية، ولوحة الأولياء.',
    startLessonBtn: 'ابدأ الدرس',
    reviewVocabBtn: 'مراجعة المفردات',
    openWorkspaceBtn: 'فتح الوحدة',
    officialCnpBadgeTitle: 'مواءم مع الدليل البيداغوجي الرسمي (CNP)',
    sectionPrefix: 'الحصة',
    phonicsHeading: 'الأصوات والنطق',
    handwritingHeading: 'ملاحظة الكتابة والخط',
    startThisLessonBtn: 'ابدأ هذا الدرس الآن',
    backToHubBtn: 'العودة للمستوى',
    lessonsTabLabel: 'الدروس المتدرجة',
    srsReviewTabLabel: 'مراجعة المفردات',
    dueCardsLabel: 'بطاقة جاهزة',
    completedLabel: 'مكتمل',
    stepDiscoverLabel: '1. الكلمات والأصوات',
    stepContextLabel: '2. الاستماع والقراءة',
    stepPracticeLabel: '3. التمرين الموجّه',
    stepCheckLabel: '4. التقييم والخروج',
    hearSentenceBtn: 'سماع الجملة',
    prevBtn: 'السابق',
    nextBtn: 'التالي',
    playDialogueBtn: 'تشغيل الحوار كاملاً',
    readAloudBtn: 'قراءة النص صوتياً',
    checkComprehensionHeading: 'تحقق من الفهم',
    correctFeedback: 'أحسنت! إجابة صحيحة.',
    tryAgainFeedback: 'ليست هذه — راجع النص وحاول مرة أخرى.',
    practiceCompleteHint: 'عمل رائع! انتقل الآن إلى خطوة التقييم وبطاقة الخروج.',
    exitTicketTitle: 'بطاقة نهاية الدرس',
    exitLearnedLabel: 'اليوم تعلّمتُ عن:',
    exitNeedHelpLabel: 'أحتاج إلى تدريب إضافي في:',
    exitFeelingLabel: 'كيف تشعر تجاه درس اليوم؟',
    feelingExcited: 'متحمس جداً',
    feelingHappy: 'ممتع ومفهوم',
    feelingUnsure: 'أحتاج مراجعة',
    finishLessonBtn: 'إتمام الدرس وحفظ النجوم',
    lessonCompletedBanner: 'رائع! تم إكمال الدرس وحفظ المفردات في جدول المراجعة المتباعدة.',
    srsRevealBtn: 'إظهار المعنى والمثال',
    srsHardLabel: 'صعب',
    srsGoodLabel: 'جيد',
    srsEasyLabel: 'سهل',
    srsDaysUnit: 'ي',
    srsEmptyTitle: 'تمت مراجعة كل البطاقات المستحقة الآن!',
    srsEmptyHint: 'ممتاز! يمكنك التبديل لمراجعة جميع مفردات هذا المستوى في أي وقت.',
    srsReviewAllBtn: 'مراجعة كل مفردات المستوى',
    srsModeDueOnly: 'المستحقة الآن',
    srsModeAllWords: 'كل المفردات',
    playGamesBtn: 'العب وتعلّم',
    gamesTitle: 'ساحة الألعاب التفاعلية',
    gamesAllSequences: 'كل المقاطع',
    gamesRewardsToggle: 'الشارات والشخصيات',
    gamesAvatarsTitle: 'الشخصيات القابلة للفتح',
    gamesBadgesTitle: 'شارات الإنجاز',
    gamesEquipAvatarBtn: 'اختيار',
    gamesEquippedLabel: 'مفعّلة',
    gamesUnlockStarsPrefix: 'تُفتح عند',
    gameRewardBannerPrefix: 'أحسنت! ربحت في هذه الجولة:',
    gameNewRoundBtn: 'جولة جديدة',
    gameRoundCleared: 'عمل رائع! اكتملت الجولة بنجاح',
    gameMovesLabel: 'حركات',
    gameMatchPrompt: 'اضغط على الكلمة الإنجليزية ثم اختر معناها الصحيح.',
    gameMemoryPrompt: 'اقلب بطاقتين لمطابقة كل كلمة إنجليزية بمعناها.',
    gameDragPrompt: 'اسحب الكلمة نحو البطاقة المناسبة (أو اضغط عليها ثم اضغط على البطاقة).',
    gameWordBankLabel: 'بنك الكلمات:',
    gameDropHereLabel: 'ضع هنا',
    gameSpellingPrompt: 'اضغط على الحروف بالترتيب لكتابة الكلمة الإنجليزية.',
    gameUndoBtn: 'تراجع',
    gameClearBtn: 'مسح',
    gameListeningPrompt: 'استمع جيداً للكلمة ثم اختر البطاقة الصحيحة.',
    gameScramblePrompt: 'رتّب الكلمات لتكوين جملة إنجليزية صحيحة.',
    gameTapWordsBelow: 'اضغط على الكلمات في الأسفل لترتيب الجملة...',
    gameCheckAnswerBtn: 'تحقق',
    gameTimedPrompt: 'تحدي 45 ثانية — أجب بسرعة لبناء سلسلة النقاط!',
    gameTimedIntro: 'أجب عن أكبر عدد من الكلمات خلال 45 ثانية لتحصل على نجوم إضافية وشارة متحدّي السرعة.',
    gameStartTimedBtn: 'ابدأ التحدي الآن',
    gameTimedScoreLabel: 'إجابات صحيحة',
    gameModeNames: {
      matching: 'المطابقة',
      memory: 'بطاقات الذاكرة',
      dragdrop: 'السحب والإفلات',
      spelling: 'بناء الإملاء',
      listening: 'لغز الاستماع',
      scramble: 'ترتيب الجملة',
      timed: 'تحدي السرعة',
    },
    drawBtn: 'ارسم ولوّن',
    drawTitle: 'استوديو الرسم والتلوين الذكي',
    drawSubtitle: 'تلوين تفاعلي، تعرّف على الرسم بالذكاء الاصطناعي، ووصف الصور',
    drawModeGuided: 'تلوين موجّه',
    drawModeFree: 'رسم حر + ذكاء اصطناعي',
    drawModeDescribe: 'وصف الصورة + تصحيح',
    drawToolFill: 'تعبئة اللون',
    drawToolBrush: 'فرشاة',
    drawToolEraser: 'ممحاة',
    drawFreePrompt: 'ارسم أي شيء تحبّه على اللوحة — عند التوقف عن الرسم سيتعرّف الذكاء الاصطناعي عليه وينطقه بالإنجليزية تلقائياً!',
    drawWriteLabel: 'اكتب وصفك بالإنجليزية لهذه الصورة:',
    drawCheckColorsBtn: 'تحقق من التلوين',
    drawAskBiboBtn: 'اسأل بيبو (الذكاء الاصطناعي)',
    drawIdentifyAiBtn: 'اكتشف رسمتي بالإنجليزية',
    drawFeedbackAiBtn: 'احصل على تصحيح وملاحظات',
    drawAnalyzingBtn: 'جاري التحليل...',
    drawTryColorHint: 'استخدم اللون المطلوب في التعليمات داخل الشكل ثم جرّب التحقق مرة أخرى.',
    drawWriteMoreHint: 'اكتب جملة واحدة على الأقل بالإنجليزية قبل طلب التقييم.',
    drawAiOfflineHint: 'التلوين والرسم يعملان بدون إنترنت، بينما التحليل بالذكاء الاصطناعي يتوقف حتى يعود الاتصال.',
    drawAiResultTitle: 'تحليل المعلّم الذكي',
    drawModelSentenceLabel: 'جملة نموذجية للاستماع:',
    drawAutoRecognizeLabel: 'التعرّف والنطق التلقائي',
    drawAutoWaitingHint: 'توقّف لحظة للتعرّف على الرسمة والتحدّث تلقائياً...',
    drawAutoSpeakingHint: 'تعرّف المعلّم الذكي على رسمتك!',
    drawFullscreenBtn: 'ملء الشاشة',
    drawExitFullscreenBtn: 'تصغير الشاشة',
    drawEnhanceAiBtn: 'أبدع وعدّل الرسمة بالذكاء الاصطناعي',
    drawEnhancingBtn: 'جاري إبداع الرسمة...',
    drawEnhancedBadge: 'تم إبداع الرسمة وتطويرها!',
    drawNeedSketchHint: 'ارسم شكلاً أو خطاً على اللوحة أولاً ليُبدع الذكاء الاصطناعي في تعديلها.',
    drawStrokeColorLabel: 'لون الخط',
    drawStrokeSizeLabel: 'الحجم',
    drawCustomColorLabel: 'لون مخصص',
    aiUnavailableError: 'ميزة الذكاء الاصطناعي غير مفعلة حالياً لأن مفتاح الخدمة غير مضاف على الخادم.',
    aiQuotaError: 'تم الوصول إلى الحد المؤقت لطلبات الذكاء الاصطناعي. يرجى المحاولة بعد قليل.',
    aiGenericError: 'تعذّر الاتصال بخدمة التحليل حالياً. حاول مرة أخرى بعد لحظات.',
    chatBtn: 'محادثة صوتية',
    chatTitle: 'المحادثة الصوتية مع المعلّم الذكي',
    chatSubtitle: 'تحدّث أو اكتب بالإنجليزية مع تصحيح لطيف ولعب أدوار',
    chatAutoSpeakLabel: 'نطق الردود تلقائياً',
    chatScenariosTitle: 'سيناريوهات المحادثة',
    chatFocusVocabTitle: 'مفردات المقطع:',
    chatResetBtn: 'بداية جديدة',
    chatThinkingLabel: 'المعلّم يكتب رداً لطيفاً...',
    chatOfflineHint: 'تتوقف المحادثة مع الذكاء الاصطناعي أثناء انقطاع الإنترنت وتعود فور الاتصال.',
    chatSuggestionsLabel: 'اقتراحات سريعة:',
    chatSpeakBtn: 'تحدّث',
    chatListeningLabel: 'أستمع إليك...',
    chatStartMicBtn: 'تشغيل الميكروفون للتحدث بالإنجليزية',
    chatStopMicBtn: 'إيقاف الميكروفون',
    chatSendBtn: 'إرسال',
    chatInputPlaceholder: 'Write in English or tap Speak...',
    chatMicUnsupported: 'المتصفح الحالي لا يدعم التعرّف الصوتي؛ يمكنك الكتابة في المربع مباشرة.',
    chatMicPermissionDenied: 'يرجى السماح بصلاحية الميكروفون من المتصفح أو استخدم الكتابة النصية.',
    chatMicRetryHint: 'لم نلتقط صوتاً واضحاً، حاول التحدث مجدداً بوضوح أو اكتب رسالتك.',
    tutorModes: {
      conversation: 'محادثة وتمثيل أدوار',
      explain: 'شرح القواعد والدرس',
      pronunciation: 'مدرب النطق والأصوات',
      quiz: 'اختبار تفاعلي سريع',
    },
    lessonAskAssistantBtn: 'المساعد الذكي',
    lessonAssistantTitle: 'المساعد الذكي لتعليم الإنجليزية',
    lessonAssistantSubtitle: 'معلّم مدرّب للشرح والنطق والتمارين حسب هذا الدرس',
    lessonAssistantExplainPrompt: 'اشرح لي هذا الدرس ببساطة',
    lessonAssistantPronouncePrompt: 'ساعدني في نطق كلمات الدرس',
    lessonAssistantQuizPrompt: 'اختبرني بسؤال عن هذا الدرس',
    lessonAssistantDialoguePrompt: 'كوّن معي جملة أو حواراً قصيراً',
    tutorGrammarNoteLabel: 'ملاحظة المعلم:',
    progressBtn: 'التقدم والتقرير',
    progressTitle: 'ملف المتعلم ولوحة التقدم',
    progressLearnerTab: 'لوحة المتعلم',
    progressParentTab: 'تقرير الأولياء والمعلمين',
    progressKpiStars: 'النجوم',
    progressKpiStreak: 'أيام متتالية',
    progressKpiLessons: 'الحصص',
    progressKpiWords: 'كلمات المراجعة',
    progressKpiActivities: 'الأنشطة',
    progressProfileTitle: 'ملف المتعلم والشخصية',
    progressNicknameLabel: 'اسم مستعار آمن:',
    progressNicknamePlaceholder: 'مثال: بطل الإنجليزية',
    progressSaveBtn: 'حفظ',
    progressSavedNote: 'تم الحفظ',
    progressSequencesTitle: 'إتقان مقاطع هذا المستوى',
    progressSrsTitle: 'مؤشر حفظ المفردات (SRS)',
    progressSrsMastered: 'متقَنة',
    progressSrsLearning: 'قيد التعلّم',
    progressSrsDue: 'مستحقة الآن',
    progressParentSummaryTitle: 'ملخص الأداء للأولياء والمعلمين',
    progressParentSummaryHint: 'تقرير محلي وآمن دون إرسال أي بيانات خارج الجهاز.',
    progressPrintBtn: 'طباعة التقرير',
    progressParentGames: 'ألعاب',
    progressParentArt: 'رسوم',
    progressParentChats: 'محادثات',
    progressExitLogTitle: 'سجل بطاقات نهاية الحصة',
    progressExitLogEmpty: 'ستظهر هنا ملاحظات المتعلم الذاتية بعد إكمال أي درس.',
    progressGoalTitle: 'الهدف اليومي وإعدادات الحماية',
    progressDailyTargetLabel: 'هدف الدراسة اليومي:',
    accountPickerTitle: 'من يتعلّم الآن؟',
    accountPickerSubtitle: 'اختر حسابك لمتابعة دروسك ونجومك، أو افتح حساباً جديداً لكل طفل على نفس الهاتف.',
    accountCreateTitle: 'مرحباً بك في تعلم مع بسمة',
    accountCreateSubtitle: 'اكتب اسمك واختر مستواك الدراسي ليحفظ تطبيقك تقدمك ويناديك المعلّم الذكي باسمك.',
    accountSavedListTitle: 'الحسابات المحفوظة على هذا الجهاز',
    accountAddNewBtn: 'إضافة متعلم جديد',
    accountUnnamedLearner: 'متعلم',
    accountEnterBtn: 'دخول',
    accountDeleteBtn: 'حذف',
    accountDeleteConfirmBtn: 'تأكيد الحذف',
    accountFormHeading: 'فتح حساب متعلم جديد',
    accountFormHint: 'يُحفظ محلياً على هاتفك فقط للتمييز بين الأولاد.',
    accountNameLabel: 'الاسم الأول أو اللقب:',
    accountNamePlaceholder: 'مثال: أمين، سارة، ياسين...',
    accountNameRequiredError: 'من فضلك اكتب اسم المتعلم أولاً.',
    accountCreateStartBtn: 'دخول إلى دروسي الآن',
    accountSwitchBtn: 'تبديل الحساب',
    accountHelloPrefix: 'مرحباً',
    sidebarHomeLabel: 'الرئيسية',
    sidebarToolsHeading: 'الأدوات والإعدادات',
    sidebarSettingsLabel: 'الإعدادات والمستوى',
    settingsPageTitle: 'الإعدادات واختيار المستوى',
    settingsPageSubtitle: 'اختر الطور التعليمي والسنة الدراسية، لغة الواجهة، وإعدادات الصوت.',
    settingsLevelHint: 'يمكنك تغيير الطور والسنة الدراسية هنا في أي وقت ليتكيّف المنهج والمعلّم الذكي.',
    settingsLanguageVoiceTitle: 'اللغة واللهجة الصوتية',
    settingsInterfaceLangLabel: 'لغة واجهة التطبيق:',
    settingsLearningPrefsTitle: 'الصوت ودعم التعلّم',
    settingsApiTitle: 'اتصال خادم الذكاء الاصطناعي (API)',
    settingsApiDesc: 'أضف رابط خادم التطبيق المستضاف لتفعيل المحادثة الذكية والتعرف على الرسم داخل نسخة الهاتف (APK)، أو اتركه فارغاً لاستخدام الخادم الافتراضي.',
    settingsApiUrlLabel: 'رابط خادم API (اختياري):',
    settingsApiUrlPlaceholder: 'https://your-server.example.com',
    settingsApiSaveTestBtn: 'حفظ وفحص الاتصال',
    settingsApiResetBtn: 'الافتراضي',
    settingsApiTestingLabel: 'جارٍ فحص الخادم...',
    settingsApiConnectedMsg: 'متصل بنجاح والذكاء الاصطناعي جاهز للعمل.',
    settingsApiUnavailableMsg: 'تعذّر الاتصال بخادم API أو مفتاح الذكاء الاصطناعي غير مضبوط على الخادم.',
    settingsApiOfflineMsg: 'لا يوجد اتصال بالإنترنت حالياً.',
    settingsApiInvalidUrlMsg: 'يرجى إدخال رابط يبدأ بـ https:// أو http:// أو تركه فارغاً.',
    settingsApiSecurityNote: 'حماية وأمان: تبقى مفاتيح API السرية محفوظة على الخادم فقط ولا تُخزَّن أبداً في واجهة التطبيق.',
    settingsAiModelSectionTitle: 'إعدادات الذكاء الاصطناعي والنماذج',
    settingsAiModelLabel: 'نموذج الذكاء الاصطناعي',
    settingsRefreshModelsBtn: 'تحديث النماذج',
    settingsRefreshingModelsBtn: 'جارٍ التحديث...',
    settingsModelsRefreshedLive: 'تم تحديث قائمة النماذج المتاحة بنجاح.',
    settingsModelsRefreshedCached: 'تم عرض النماذج المحفوظة (تحقق من الاتصال لتحديث القائمة المباشرة).',
    settingsUsageTitle: 'عداد الاستخدام الشهري (على هذا الجهاز)',
    settingsUsageRequestsLabel: 'الطلبات هذا الشهر:',
    settingsUsageResetBtn: 'تصفير العداد',
    settingsServerKeyStatusLabel: 'حالة خدمة الذكاء الاصطناعي:',
    settingsServerKeyReadyNote: 'مفعّلة وجاهزة عبر إعدادات الخادم (Secrets).',
    settingsServerKeyMissingNote: 'مفتاح الخدمة غير مضبوط على الخادم بعد — يُدار عبر Secrets في إعدادات الخادم.',
    homeQuickStartHint: 'اختر النشاط الذي تريد البدء به الآن',
    homeReviewSummary: 'مراجعة ذكية متباعدة لترسيخ كلمات هذا المستوى.',
    openMenuLabel: 'فتح القائمة الجانبية',
    accountPhotoLabel: 'صورة الحساب (اختياري):',
    accountChoosePhotoBtn: 'اختيار صورة من المعرض',
    accountChangePhotoBtn: 'تغيير الصورة من المعرض',
    accountRemovePhotoBtn: 'إزالة الصورة',
    accountPhotoHint: 'تُحفظ الصورة محلياً على جهازك فقط للتمييز بين حسابات الأولاد.',
    accountPhotoError: 'تعذّر قراءة الصورة المختارة — يرجى اختيار صورة صالحة.',
    lessonBookPageLabel: 'الدرس',
    lessonOfLabel: 'من',
    lessonPrevPageBtn: 'الدرس السابق',
    lessonNextPageBtn: 'الدرس التالي',
    lessonPhonicsToggle: 'الأصوات والكتابة',
    themeDarkLabel: 'الوضع الداكن',
    themeLightLabel: 'الوضع الفاتح',
    settingThemeLabel: 'مظهر الواجهة:',
    homeResumeLessonBtn: 'متابعة الدرس التالي',
    homeDueWordsLabel: 'كلمات للمراجعة',
    homeLearningPathKicker: 'مسار تعلّمك',
    homeContinueBtn: 'متابعة',
    homeRoleplayTitle: 'تمثيل الأدوار',
    homeRoleplayDesc: 'اختر مشهداً واقعياً وأكمل أهداف المحادثة',
    homeRoleplayTag: 'التحدث',
    homeCourseTitle: 'دورة الذكاء الاصطناعي',
    homeCourseDesc: 'تعلّم خطوة بخطوة مع دروس مستواك',
    homeCourseTag: 'كل المهارات',
    homeVoiceAiTitle: 'تحدث مع الذكاء الاصطناعي',
    homeVoiceAiDesc: 'محادثة حرة مع رفيقك الذكي',
    homeWordJourneyTitle: 'Word Journey',
    homeWordJourneyDesc: 'ركّب الحروف واكتشف الكلمات الممتعة!',
    homePlayBtn: 'العب',
    homeWordsSpellingTag: 'المفردات · التهجئة',
    navHomeShort: 'الرئيسية',
    navLessonsShort: 'الدرس',
    navGamesShort: 'لعبة',
    navDrawShort: 'الرسم',
    navProgressShort: 'التقدم',
    lessonCorrectTitle: 'إجابة صحيحة!',
    lessonCorrectEncourage: 'عمل رائع. واصل التقدم!',
    lessonWrongTitle: 'حاول مرة أخرى',
    lessonRetryBtn: 'المحاولة مجدداً',
    lessonChooseCorrectPrompt: 'اختر الإجابة الصحيحة',
    handwritingTraceTitle: 'لوحة تتبع الحروف',
    handwritingClearBtn: 'مسح اللوحة',
    handwritingTapLetterHint: 'اضغط على الحرف لسماعه ثم ارسمه على السطور الإنجليزية:',
    handwritingGuideLabel: 'الخط الإرشادي',
    handwritingPracticedBtn: 'أتقنت هذا الحرف',
    handwritingDoneFeedback: 'رائع! واصل التدريب على بقية الحروف.',
    phonicsTapToHearHint: 'اضغط على أي كلمة لسماع الصوت بوضوح:',
    practiceKindLabels: {
      meaning: 'المعنى والمفردات',
      gap_fill: 'إكمال الجملة',
      word_order: 'ترتيب الكلمات',
      phonics: 'الأصوات والنطق',
      intruder: 'استخرج الكلمة الدخيلة',
      spelling_puzzle: 'لغز الحروف والإملاء',
      true_false: 'صح أم خطأ',
      dialogue_order: 'ترتيب الحوار',
    },
  },
  fr: {
    brandName: 'تعلم مع بسمة',
    navLevels: 'Niveaux',
    navModules: 'Modules',
    navSyllabus: 'Programme',
    navParents: 'Parents',
    ctaPlacement: 'Test de niveau',
    offlineBanner:
      'Vous êtes hors ligne — les leçons et jeux en cache restent disponibles, et les fonctions IA se mettent en pause proprement.',
    onlineReadyLabel: 'En ligne',
    heroKicker: 'Apprentissage de l’anglais aligné sur le programme algérien (APC)',
    heroTitleByCycle: {
      primary: 'Bienvenue dans l’aventure de l’anglais !',
      middle: 'Maîtrisez l’anglais sereinement pour le BEM',
      secondary: 'Analyse de texte et rédaction méthodique pour le BAC',
      professional: 'Anglais professionnel clair pour réunions et entretiens',
    },
    heroSubtitleByCycle: {
      primary: 'Grands boutons, couleurs chaleureuses et prononciation claire avec Bibo.',
      middle: 'Séquences structurées, grammaire en contexte et situations d’intégration.',
      secondary: 'Méthodologie d’analyse, essais argumentatifs et lexique ciblé.',
      professional: 'Rédaction d’e-mails, jeux de rôle d’entretien et précision de registre.',
    },
    selectCycleHeading: 'Choisir le cycle',
    selectLevelHeading: 'Choisir l’année',
    cycleNames: {
      primary: 'Primaire (3AP–5AP)',
      middle: 'Moyen (1AM–4AM)',
      secondary: 'Secondaire (1AS–3AS)',
      professional: 'Professionnel (B1–C1)',
    },
    cycleTaglines: {
      primary: 'Oral d’abord · 5–7 mots par leçon',
      middle: 'Préparation BEM · Lecture & écrit',
      secondary: 'Préparation BAC · Analyse & essai',
      professional: 'Entreprise · E-mails & réunions',
    },
    activeLevelLabel: 'Niveau actif',
    cefrLabel: 'CECRL',
    sequencesCountLabel: 'séquences prêtes',
    openSyllabusBtn: 'Explorer le programme',
    listenBtn: 'Écouter',
    takePlacementBtn: 'Test de niveau',
    modulesHeading: 'Modules pédagogiques adaptés à ce niveau',
    modulesSubheading: 'Chaque module adapte son interface, sa difficulté et son tuteur IA au cycle choisi.',
    openModulePreview: 'Aperçu du module',
    phaseBadgePrefix: 'Phase',
    mascotGreetingPrimary: 'Salut ! Clique pour écouter notre premier mot d’aujourd’hui.',
    mascotGreetingOlder: 'Bonjour ! Écoute la prononciation ou lance directement la leçon.',
    mascotListenPrompt: 'Écouter : Hello! Let us learn English together!',
    syllabusDrawerTitle: 'Structure des séquences (Approche par compétences)',
    officialPlaceholderTitle: 'Emplacement réservé au programme officiel du MEN',
    officialPlaceholderHint:
      'Espace prévu pour coller les directives officielles du Ministère sans inventer de contenu officiel.',
    sequencePrefix: 'Séquence',
    vocabularyHeading: 'Vocabulaire clé',
    grammarHeading: 'Structures ciblées',
    functionsHeading: 'Fonctions communicatives',
    situationsHeading: 'Situations d’apprentissage',
    assessmentHeading: 'Évaluation formative',
    closeLabel: 'Fermer',
    parentGateTitle: 'Espace Parents & Enseignants',
    parentGateSubtitle: 'Résolvez cette simple opération pour ouvrir les réglages protégés.',
    parentGateQuestionPrefix: 'Combien font :',
    parentGateUnlockBtn: 'Déverrouiller',
    parentGateWrongAnswer: 'Réponse incorrecte, réessayez.',
    parentSettingsTitle: 'Paramètres de sécurité & apprentissage',
    settingSoundLabel: 'Activer les effets sonores doux',
    settingAutoSpeakLabel: 'Prononciation automatique des mots',
    settingArabicSupportLabel: 'Aide en arabe dans les échanges IA et leçons',
    settingAccentLabel: 'Accent audio',
    settingCacheOfflineBtn: 'Mettre les programmes en cache hors ligne',
    settingCacheDone: 'Programmes enregistrés hors ligne.',
    settingResetProgressBtn: 'Réinitialiser la progression',
    settingResetConfirm: 'Progression réinitialisée.',
    arabicSupportOptions: {
      always: 'Toujours avec les nouveaux mots',
      when_needed: 'Uniquement si besoin (recommandé)',
      minimal: 'Anglais uniquement',
    },
    placementTitle: 'Test rapide de positionnement',
    placementSubtitle: 'Répondez à 4 questions courtes pour obtenir un niveau recommandé.',
    placementResultPrefix: 'Niveau recommandé :',
    placementApplyBtn: 'Choisir ce niveau',
    placementNextBtn: 'Suivant',
    placementFinishBtn: 'Voir le résultat',
    accentLabel: 'Accent',
    soundOn: 'Son actif',
    soundOff: 'Muet',
    privacyFooterNote: 'Environnement sûr pour mineurs · Sans publicité · Données stockées localement sur votre appareil',
    architectureNote: 'Plateforme complète : leçons, jeux, studio Dessin IA, conversation vocale et suivi parental.',
    startLessonBtn: 'Démarrer la leçon',
    reviewVocabBtn: 'Réviser les mots',
    openWorkspaceBtn: 'Ouvrir le module',
    officialCnpBadgeTitle: 'Aligné sur le guide pédagogique officiel (CNP)',
    sectionPrefix: 'Section',
    phonicsHeading: 'Sons et phonétique',
    handwritingHeading: 'Guide d’écriture',
    startThisLessonBtn: 'Lancer cette leçon',
    backToHubBtn: 'Retour au niveau',
    lessonsTabLabel: 'Leçons guidées',
    srsReviewTabLabel: 'Révision espacée',
    dueCardsLabel: 'cartes prêtes',
    completedLabel: 'Terminé',
    stepDiscoverLabel: '1. Mots & sons',
    stepContextLabel: '2. Écoute & lecture',
    stepPracticeLabel: '3. Pratique guidée',
    stepCheckLabel: '4. Mini-bilan & sortie',
    hearSentenceBtn: 'Écouter la phrase',
    prevBtn: 'Précédent',
    nextBtn: 'Suivant',
    playDialogueBtn: 'Écouter le dialogue',
    readAloudBtn: 'Lire le texte',
    checkComprehensionHeading: 'Compréhension rapide',
    correctFeedback: 'Bravo ! Bonne réponse.',
    tryAgainFeedback: 'Pas tout à fait — relisez le texte et réessayez.',
    practiceCompleteHint: 'Bien joué ! Passez maintenant au mini-bilan final.',
    exitTicketTitle: 'Billet de sortie',
    exitLearnedLabel: 'Aujourd’hui j’ai appris :',
    exitNeedHelpLabel: 'J’ai besoin d’aide sur :',
    exitFeelingLabel: 'Comment vous sentez-vous après cette leçon ?',
    feelingExcited: 'Très motivé',
    feelingHappy: 'Clair & sympa',
    feelingUnsure: 'À revoir',
    finishLessonBtn: 'Terminer et enregistrer les étoiles',
    lessonCompletedBanner: 'Bravo ! Leçon terminée et vocabulaire planifié pour la révision espacée.',
    srsRevealBtn: 'Afficher le sens et l’exemple',
    srsHardLabel: 'Difficile',
    srsGoodLabel: 'Bien',
    srsEasyLabel: 'Facile',
    srsDaysUnit: 'j',
    srsEmptyTitle: 'Toutes les cartes dues sont révisées !',
    srsEmptyHint: 'Bravo ! Vous pouvez réviser tout le vocabulaire du niveau à tout moment.',
    srsReviewAllBtn: 'Réviser tous les mots du niveau',
    srsModeDueOnly: 'À réviser',
    srsModeAllWords: 'Tous les mots',
    playGamesBtn: 'Jouer aux jeux',
    gamesTitle: 'Espace Jeux Éducatifs',
    gamesAllSequences: 'Toutes les séquences',
    gamesRewardsToggle: 'Badges & Avatars',
    gamesAvatarsTitle: 'Avatars à débloquer',
    gamesBadgesTitle: 'Badges obtenus',
    gamesEquipAvatarBtn: 'Choisir',
    gamesEquippedLabel: 'Équipé',
    gamesUnlockStarsPrefix: 'Débloqué à',
    gameRewardBannerPrefix: 'Bravo ! Vous gagnez :',
    gameNewRoundBtn: 'Nouvelle manche',
    gameRoundCleared: 'Bravo ! Manche réussie',
    gameMovesLabel: 'coups',
    gameMatchPrompt: 'Touchez un mot anglais puis choisissez sa traduction.',
    gameMemoryPrompt: 'Retournez deux cartes pour associer chaque mot anglais.',
    gameDragPrompt: 'Glissez le mot vers sa carte (ou touchez le mot puis la carte).',
    gameWordBankLabel: 'Banque de mots :',
    gameDropHereLabel: 'Déposer ici',
    gameSpellingPrompt: 'Touchez les lettres dans l’ordre pour épeler le mot.',
    gameUndoBtn: 'Effacer 1',
    gameClearBtn: 'Effacer',
    gameListeningPrompt: 'Écoutez attentivement le mot puis choisissez la bonne carte.',
    gameScramblePrompt: 'Remettez les mots dans l’ordre pour former la phrase.',
    gameTapWordsBelow: 'Touchez les mots ci-dessous...',
    gameCheckAnswerBtn: 'Vérifier',
    gameTimedPrompt: 'Défi 45 secondes — répondez vite !',
    gameTimedIntro: 'Répondez à un maximum de mots en 45 secondes pour gagner des étoiles bonus et le badge chrono.',
    gameStartTimedBtn: 'Lancer le chrono',
    gameTimedScoreLabel: 'bonnes réponses',
    gameModeNames: {
      matching: 'Association',
      memory: 'Mémoire',
      dragdrop: 'Glisser-déposer',
      spelling: 'Orthographe',
      listening: 'Quiz audio',
      scramble: 'Phrase mêlée',
      timed: 'Défi chrono',
    },
    drawBtn: 'Dessiner & Colorier',
    drawTitle: 'Atelier Dessin & Couleurs IA',
    drawSubtitle: 'Coloriage guidé, reconnaissance par IA et description d’image',
    drawModeGuided: 'Coloriage guidé',
    drawModeFree: 'Dessin libre + IA',
    drawModeDescribe: 'Décrire l’image + IA',
    drawToolFill: 'Remplir',
    drawToolBrush: 'Pinceau',
    drawToolEraser: 'Gomme',
    drawFreePrompt: 'Dessine librement : dès que tu t’arrêtes, l’IA reconnaît ton dessin et le prononce automatiquement en anglais !',
    drawWriteLabel: 'Rédigez votre description en anglais :',
    drawCheckColorsBtn: 'Vérifier mes couleurs',
    drawAskBiboBtn: 'Demander à Bibo (IA)',
    drawIdentifyAiBtn: 'Identifier mon dessin (IA)',
    drawFeedbackAiBtn: 'Obtenir un retour IA',
    drawAnalyzingBtn: 'Analyse en cours...',
    drawTryColorHint: 'Appliquez la couleur demandée dans le dessin puis vérifiez à nouveau.',
    drawWriteMoreHint: 'Écrivez au moins une phrase en anglais avant de demander le retour IA.',
    drawAiOfflineHint: 'Le dessin et le coloriage fonctionnent hors ligne ; l’analyse IA reprend dès la reconnexion.',
    drawAiResultTitle: 'Retour du tuteur IA',
    drawModelSentenceLabel: 'Phrase modèle à écouter :',
    drawAutoRecognizeLabel: 'Reconnaissance & voix auto',
    drawAutoWaitingHint: 'Pause courte pour reconnaître et prononcer votre dessin...',
    drawAutoSpeakingHint: 'Votre dessin a été reconnu !',
    drawFullscreenBtn: 'Plein écran',
    drawExitFullscreenBtn: 'Quitter plein écran',
    drawEnhanceAiBtn: 'Sublimer mon dessin avec l’IA',
    drawEnhancingBtn: 'Création en cours...',
    drawEnhancedBadge: 'Dessin transformé avec créativité !',
    drawNeedSketchHint: 'Dessine d’abord un trait sur la toile pour que l’IA puisse le transformer.',
    drawStrokeColorLabel: 'Couleur',
    drawStrokeSizeLabel: 'Taille',
    drawCustomColorLabel: 'Couleur libre',
    aiUnavailableError: 'La fonction IA n’est pas configurée sur le serveur pour le moment.',
    aiQuotaError: 'Limite temporaire d’appels IA atteinte. Veuillez réessayer plus tard.',
    aiGenericError: 'Impossible de joindre le service IA pour le moment. Réessayez bientôt.',
    chatBtn: 'Parler avec l’IA',
    chatTitle: 'Conversation Vocale avec le Tuteur IA',
    chatSubtitle: 'Pratique orale & écrite avec jeux de rôle et correction douce',
    chatAutoSpeakLabel: 'Lecture auto des réponses',
    chatScenariosTitle: 'Scénarios de jeu de rôle',
    chatFocusVocabTitle: 'Mots de la séquence :',
    chatResetBtn: 'Recommencer',
    chatThinkingLabel: 'Le tuteur prépare sa réponse...',
    chatOfflineHint: 'La conversation IA se met en pause hors ligne et reprend dès la reconnexion.',
    chatSuggestionsLabel: 'Idées de réponse :',
    chatSpeakBtn: 'Parler',
    chatListeningLabel: 'Écoute en cours...',
    chatStartMicBtn: 'Activer le micro pour parler en anglais',
    chatStopMicBtn: 'Arrêter le micro',
    chatSendBtn: 'Envoyer',
    chatInputPlaceholder: 'Écrivez en anglais ou appuyez sur Parler...',
    chatMicUnsupported: 'La reconnaissance vocale n’est pas disponible sur ce navigateur ; utilisez le clavier.',
    chatMicPermissionDenied: 'Autorisez le microphone dans votre navigateur ou saisissez votre message par écrit.',
    chatMicRetryHint: 'Voix non détectée clairement, réessayez ou écrivez votre phrase.',
    tutorModes: {
      conversation: 'Conversation & Rôle',
      explain: 'Explication & Grammaire',
      pronunciation: 'Coach Prononciation',
      quiz: 'Mini-Quiz Interactif',
    },
    lessonAskAssistantBtn: 'Assistant IA',
    lessonAssistantTitle: 'Assistant d’anglais pour cette leçon',
    lessonAssistantSubtitle: 'Coach entraîné pour expliquer, prononcer et vous tester',
    lessonAssistantExplainPrompt: 'Explique-moi cette leçon simplement',
    lessonAssistantPronouncePrompt: 'Aide-moi à prononcer les mots',
    lessonAssistantQuizPrompt: 'Pose-moi une question sur cette leçon',
    lessonAssistantDialoguePrompt: 'Pratiquons une phrase ou un court dialogue',
    tutorGrammarNoteLabel: 'Astuce du professeur :',
    progressBtn: 'Progrès & Rapport',
    progressTitle: 'Profil & Tableau de progression',
    progressLearnerTab: 'Vue Apprenant',
    progressParentTab: 'Vue Parents & Enseignants',
    progressKpiStars: 'Étoiles',
    progressKpiStreak: 'Jours suivis',
    progressKpiLessons: 'Leçons',
    progressKpiWords: 'Mots suivis',
    progressKpiActivities: 'Activités',
    progressProfileTitle: 'Profil local de l’apprenant',
    progressNicknameLabel: 'Surnom sûr :',
    progressNicknamePlaceholder: 'Ex. : Ami de Bibo',
    progressSaveBtn: 'Enregistrer',
    progressSavedNote: 'Enregistré',
    progressSequencesTitle: 'Maîtrise des séquences du niveau',
    progressSrsTitle: 'Rétention du vocabulaire (SRS)',
    progressSrsMastered: 'Maîtrisés',
    progressSrsLearning: 'En cours',
    progressSrsDue: 'À revoir',
    progressParentSummaryTitle: 'Synthèse Parents & Enseignants',
    progressParentSummaryHint: 'Bilan stocké localement sans aucun transfert de données personnelles.',
    progressPrintBtn: 'Imprimer le bilan',
    progressParentGames: 'Jeux',
    progressParentArt: 'Dessins',
    progressParentChats: 'Échanges IA',
    progressExitLogTitle: 'Journal des billets de sortie',
    progressExitLogEmpty: 'Les auto-évaluations des leçons terminées apparaîtront ici.',
    progressGoalTitle: 'Objectif quotidien & Sécurité',
    progressDailyTargetLabel: 'Durée quotidienne cible :',
    accountPickerTitle: 'Qui apprend aujourd’hui ?',
    accountPickerSubtitle: 'Choisissez votre profil ou créez un compte séparé pour chaque enfant sur ce téléphone.',
    accountCreateTitle: 'Bienvenue sur تعلم مع بسمة',
    accountCreateSubtitle: 'Écrivez votre prénom et choisissez votre niveau scolaire pour un suivi personnalisé.',
    accountSavedListTitle: 'Profils enregistrés sur cet appareil',
    accountAddNewBtn: 'Nouvel apprenant',
    accountUnnamedLearner: 'Apprenant',
    accountEnterBtn: 'Entrer',
    accountDeleteBtn: 'Supprimer',
    accountDeleteConfirmBtn: 'Confirmer',
    accountFormHeading: 'Créer un compte apprenant',
    accountFormHint: 'Enregistré localement sur votre téléphone pour séparer chaque élève.',
    accountNameLabel: 'Prénom ou surnom :',
    accountNamePlaceholder: 'Ex. : Amine, Sara, Yacine...',
    accountNameRequiredError: 'Veuillez saisir votre prénom avant de continuer.',
    accountCreateStartBtn: 'Ouvrir mon espace d’apprentissage',
    accountSwitchBtn: 'Changer de profil',
    accountHelloPrefix: 'Bonjour',
    sidebarHomeLabel: 'Accueil',
    sidebarToolsHeading: 'Outils & Réglages',
    sidebarSettingsLabel: 'Paramètres & Niveau',
    settingsPageTitle: 'Paramètres et choix du niveau',
    settingsPageSubtitle: 'Choisissez votre cycle, votre année, la langue de l’interface et l’audio.',
    settingsLevelHint: 'Changez de cycle ou d’année ici à tout moment pour adapter les leçons et le tuteur IA.',
    settingsLanguageVoiceTitle: 'Langue et accent vocal',
    settingsInterfaceLangLabel: 'Langue de l’interface :',
    settingsLearningPrefsTitle: 'Audio et aide pédagogique',
    settingsApiTitle: 'Connexion au serveur API IA',
    settingsApiDesc: 'Indiquez l’URL du serveur hébergé pour activer le tuteur et la vision IA dans l’APK Android, ou laissez vide pour l’origine par défaut.',
    settingsApiUrlLabel: 'URL du serveur API (optionnel) :',
    settingsApiUrlPlaceholder: 'https://your-server.example.com',
    settingsApiSaveTestBtn: 'Enregistrer et tester',
    settingsApiResetBtn: 'Réinitialiser',
    settingsApiTestingLabel: 'Vérification...',
    settingsApiConnectedMsg: 'Connecté — le serveur IA est actif et prêt.',
    settingsApiUnavailableMsg: 'Serveur API inaccessible ou clé Gemini absente sur le serveur.',
    settingsApiOfflineMsg: 'Vous êtes actuellement hors ligne.',
    settingsApiInvalidUrlMsg: 'Veuillez saisir une URL valide commençant par https:// ou http://.',
    settingsApiSecurityNote: 'Sécurité : les clés API secrètes restent uniquement sur le serveur.',
    settingsAiModelSectionTitle: 'Modèle d’IA et suivi mensuel',
    settingsAiModelLabel: 'Modèle d’IA',
    settingsRefreshModelsBtn: 'Actualiser les modèles',
    settingsRefreshingModelsBtn: 'Actualisation...',
    settingsModelsRefreshedLive: 'Liste des modèles disponibles actualisée.',
    settingsModelsRefreshedCached: 'Modèles enregistrés affichés (connectez-vous pour actualiser la liste).',
    settingsUsageTitle: 'Compteur d’utilisation mensuel (sur cet appareil)',
    settingsUsageRequestsLabel: 'Requêtes ce mois-ci :',
    settingsUsageResetBtn: 'Réinitialiser',
    settingsServerKeyStatusLabel: 'État du service IA :',
    settingsServerKeyReadyNote: 'Actif et configuré via les Secrets du serveur.',
    settingsServerKeyMissingNote: 'Clé serveur non configurée — gérée via les Secrets du serveur.',
    homeQuickStartHint: 'Choisissez votre activité pour commencer',
    homeReviewSummary: 'Révision espacée intelligente pour mémoriser durablement.',
    openMenuLabel: 'Ouvrir le menu latéral',
    accountPhotoLabel: 'Photo du compte (optionnel) :',
    accountChoosePhotoBtn: 'Choisir depuis la galerie',
    accountChangePhotoBtn: 'Changer la photo',
    accountRemovePhotoBtn: 'Supprimer la photo',
    accountPhotoHint: 'Enregistrée localement sur cet appareil uniquement.',
    accountPhotoError: 'Impossible de charger cette image — choisissez un autre fichier image.',
    lessonBookPageLabel: 'Leçon',
    lessonOfLabel: 'sur',
    lessonPrevPageBtn: 'Leçon préc.',
    lessonNextPageBtn: 'Leçon suiv.',
    lessonPhonicsToggle: 'Sons & écriture',
    themeDarkLabel: 'Mode sombre',
    themeLightLabel: 'Mode clair',
    settingThemeLabel: 'Thème visuel :',
    homeResumeLessonBtn: 'Continuer la leçon',
    homeDueWordsLabel: 'mots à revoir',
    homeLearningPathKicker: 'Votre parcours',
    homeContinueBtn: 'Continuer',
    homeRoleplayTitle: 'Jeux de rôle',
    homeRoleplayDesc: 'Choisissez une scène réelle et parlez',
    homeRoleplayTag: 'Parler',
    homeCourseTitle: 'Cours guidé IA',
    homeCourseDesc: 'Apprenez étape par étape à votre rythme',
    homeCourseTag: 'Toutes compétences',
    homeVoiceAiTitle: 'Parler avec l’IA',
    homeVoiceAiDesc: 'Discussion libre avec votre tuteur intelligent',
    homeWordJourneyTitle: 'Word Journey',
    homeWordJourneyDesc: 'Reliez les lettres et découvrez les mots !',
    homePlayBtn: 'Jouer',
    homeWordsSpellingTag: 'Mots · Orthographe',
    navHomeShort: 'Accueil',
    navLessonsShort: 'Leçon',
    navGamesShort: 'Jeux',
    navDrawShort: 'Dessin',
    navProgressShort: 'Progrès',
    lessonCorrectTitle: 'Bonne réponse !',
    lessonCorrectEncourage: 'Bravo, continue comme ça !',
    lessonWrongTitle: 'Pas tout à fait',
    lessonRetryBtn: 'Réessayer',
    lessonChooseCorrectPrompt: 'Choisissez la bonne réponse',
    handwritingTraceTitle: 'Atelier d’écriture guidée',
    handwritingClearBtn: 'Effacer',
    handwritingTapLetterHint: 'Touchez une lettre pour l’écouter puis tracez-la sur les lignes :',
    handwritingGuideLabel: 'Modèle',
    handwritingPracticedBtn: 'Lettre tracée',
    handwritingDoneFeedback: 'Bravo ! Continue avec les autres lettres.',
    phonicsTapToHearHint: 'Touchez chaque mot pour écouter le son :',
    practiceKindLabels: {
      meaning: 'Vocabulaire',
      gap_fill: 'Compléter',
      word_order: 'Ordre des mots',
      phonics: 'Phonétique',
      intruder: 'Trouver l’intrus',
      spelling_puzzle: 'Lettre manquante',
      true_false: 'Vrai ou Faux',
      dialogue_order: 'Ordre du dialogue',
    },
  },
  en: {
    brandName: 'تعلم مع بسمة',
    navLevels: 'Levels',
    navModules: 'Modules',
    navSyllabus: 'Syllabus',
    navParents: 'Parents',
    ctaPlacement: 'Placement Check',
    offlineBanner:
      'You are offline — cached lessons and games remain available while AI features pause gracefully until you reconnect.',
    onlineReadyLabel: 'Online',
    heroKicker: 'Algerian Competency-Based English Learning',
    heroTitleByCycle: {
      primary: 'Welcome to your joyful English adventure!',
      middle: 'Build confident English skills toward the BEM',
      secondary: 'Master text analysis & academic essays for the BAC',
      professional: 'Clear workplace English for emails, meetings & interviews',
    },
    heroSubtitleByCycle: {
      primary: 'Large touch buttons, cheerful colors, and friendly spoken guidance with Bibo.',
      middle: 'Structured CBA sequences, grammar in context, and guided writing tasks.',
      secondary: 'Calm editorial focus on text interpretation, essay coherence, and project work.',
      professional: 'Concise business communication, interview practice, and register feedback.',
    },
    selectCycleHeading: 'Choose your cycle',
    selectLevelHeading: 'Select your grade level',
    cycleNames: {
      primary: 'Primary (3AP–5AP)',
      middle: 'Middle (1AM–4AM)',
      secondary: 'Secondary (1AS–3AS)',
      professional: 'Professional (B1–C1)',
    },
    cycleTaglines: {
      primary: 'Oral-first · 5–7 words per lesson',
      middle: 'BEM aligned · Reading & writing',
      secondary: 'BAC aligned · Analysis & essays',
      professional: 'Workplace · Emails & meetings',
    },
    activeLevelLabel: 'Active level',
    cefrLabel: 'CEFR',
    sequencesCountLabel: 'sequences ready',
    openSyllabusBtn: 'Inspect Sequence & Words',
    listenBtn: 'Listen',
    takePlacementBtn: 'Quick Placement Check',
    modulesHeading: 'Learning modules adapted for this level',
    modulesSubheading: 'Every module automatically scales typography, pacing, and AI tutor behavior to your chosen grade.',
    openModulePreview: 'Preview Module',
    phaseBadgePrefix: 'Phase',
    mascotGreetingPrimary: 'Hi friend! Tap to hear our first English phrase today.',
    mascotGreetingOlder: 'Welcome! Listen to pronunciation or jump right into your first lesson.',
    mascotListenPrompt: 'Listen: Hello! Let us learn English together!',
    syllabusDrawerTitle: 'Competency-Based Sequence Structure',
    officialPlaceholderTitle: 'Official Algerian Ministry Syllabus Placeholder',
    officialPlaceholderHint:
      'Clearly marked slot ready for pasting official Ministry of National Education directives without invented claims.',
    sequencePrefix: 'Sequence',
    vocabularyHeading: 'Core Vocabulary',
    grammarHeading: 'Language Patterns',
    functionsHeading: 'Communicative Functions',
    situationsHeading: 'Learning Situations',
    assessmentHeading: 'Formative Assessment',
    closeLabel: 'Close',
    parentGateTitle: 'Parent & Teacher Gate',
    parentGateSubtitle: 'Solve this quick check to unlock child-safe preferences and storage controls.',
    parentGateQuestionPrefix: 'What is:',
    parentGateUnlockBtn: 'Unlock Settings',
    parentGateWrongAnswer: 'That is not right — please try again.',
    parentSettingsTitle: 'Safety & Learning Settings',
    settingSoundLabel: 'Gentle button & reward sounds',
    settingAutoSpeakLabel: 'Auto-read new words aloud',
    settingArabicSupportLabel: 'Arabic scaffolding in AI chat & lessons',
    settingAccentLabel: 'Speech Accent',
    settingCacheOfflineBtn: 'Cache all curricula for offline use',
    settingCacheDone: 'All curricula saved offline.',
    settingResetProgressBtn: 'Reset local learner progress',
    settingResetConfirm: 'Local progress reset.',
    arabicSupportOptions: {
      always: 'Always show short Arabic gloss',
      when_needed: 'Only when needed (recommended)',
      minimal: 'English only',
    },
    placementTitle: 'Quick Level Placement Check',
    placementSubtitle: 'Answer 4 brief questions to get a recommended starting level.',
    placementResultPrefix: 'Recommended starting level:',
    placementApplyBtn: 'Switch to this level',
    placementNextBtn: 'Next',
    placementFinishBtn: 'See Result',
    accentLabel: 'Voice',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    privacyFooterNote: 'Child-safe by design · No ads · No personal data export · Stored locally on your device',
    architectureNote: 'Complete suite: CBA lessons, SRS review, 7 games, AI Vision Draw, Voice Tutor & Parent Report.',
    startLessonBtn: 'Start Lesson',
    reviewVocabBtn: 'Review Vocabulary',
    openWorkspaceBtn: 'Open Module',
    officialCnpBadgeTitle: 'Aligned with Official CNP Didactic Guide',
    sectionPrefix: 'Section',
    phonicsHeading: 'Sounds & Phonics',
    handwritingHeading: 'Handwriting Guide',
    startThisLessonBtn: 'Start This Lesson',
    backToHubBtn: 'Back to Level Hub',
    lessonsTabLabel: 'Guided Lessons',
    srsReviewTabLabel: 'Spaced Review',
    dueCardsLabel: 'cards ready',
    completedLabel: 'Completed',
    stepDiscoverLabel: '1. Words & Sounds',
    stepContextLabel: '2. Listen & Read',
    stepPracticeLabel: '3. Guided Practice',
    stepCheckLabel: '4. Mini-Check & Exit',
    hearSentenceBtn: 'Hear Sentence',
    prevBtn: 'Previous',
    nextBtn: 'Next',
    playDialogueBtn: 'Play Full Dialogue',
    readAloudBtn: 'Read Text Aloud',
    checkComprehensionHeading: 'Understanding Check',
    correctFeedback: 'Great job! That is correct.',
    tryAgainFeedback: 'Not quite — check the text and try again.',
    practiceCompleteHint: 'Well done! Continue to the final mini-check & exit ticket.',
    exitTicketTitle: 'Lesson Exit Ticket',
    exitLearnedLabel: 'Today I learned about:',
    exitNeedHelpLabel: 'I need more help with:',
    exitFeelingLabel: 'How do you feel about today’s lesson?',
    feelingExcited: 'Excited',
    feelingHappy: 'Happy',
    feelingUnsure: 'Need review',
    finishLessonBtn: 'Complete Lesson & Save Stars',
    lessonCompletedBanner: 'Well done! Lesson completed and words added to your spaced-repetition schedule.',
    srsRevealBtn: 'Reveal Meaning & Example',
    srsHardLabel: 'Hard',
    srsGoodLabel: 'Good',
    srsEasyLabel: 'Easy',
    srsDaysUnit: 'd',
    srsEmptyTitle: 'All due cards reviewed for now!',
    srsEmptyHint: 'Great consistency! You can still review all vocabulary in this level anytime.',
    srsReviewAllBtn: 'Review All Level Words',
    srsModeDueOnly: 'Due Queue',
    srsModeAllWords: 'All Words',
    playGamesBtn: 'Play Games',
    gamesTitle: 'Interactive Games Arena',
    gamesAllSequences: 'All Sequences',
    gamesRewardsToggle: 'Badges & Avatars',
    gamesAvatarsTitle: 'Unlockable Avatars',
    gamesBadgesTitle: 'Achievement Badges',
    gamesEquipAvatarBtn: 'Select',
    gamesEquippedLabel: 'Active',
    gamesUnlockStarsPrefix: 'Unlocks at',
    gameRewardBannerPrefix: 'Awesome! You earned:',
    gameNewRoundBtn: 'New Round',
    gameRoundCleared: 'Well done! Round complete',
    gameMovesLabel: 'moves',
    gameMatchPrompt: 'Tap an English word, then match its meaning.',
    gameMemoryPrompt: 'Flip two cards to match each English word and meaning.',
    gameDragPrompt: 'Drag each word to its target card (or tap word then target).',
    gameWordBankLabel: 'Word bank:',
    gameDropHereLabel: 'Drop here',
    gameSpellingPrompt: 'Tap the letters in order to spell the English word.',
    gameUndoBtn: 'Undo',
    gameClearBtn: 'Clear',
    gameListeningPrompt: 'Listen carefully and choose the matching card.',
    gameScramblePrompt: 'Put the words in order to build the English sentence.',
    gameTapWordsBelow: 'Tap the words below to build the sentence...',
    gameCheckAnswerBtn: 'Check',
    gameTimedPrompt: '45-second sprint — answer fast to build streaks!',
    gameTimedIntro: 'Answer as many words as you can in 45 seconds to earn bonus stars and the Speed Challenger badge.',
    gameStartTimedBtn: 'Start 45s Sprint',
    gameTimedScoreLabel: 'correct answers',
    gameModeNames: {
      matching: 'Matching',
      memory: 'Memory Cards',
      dragdrop: 'Drag & Drop',
      spelling: 'Spelling Builder',
      listening: 'Listening Quiz',
      scramble: 'Sentence Scramble',
      timed: 'Timed Challenge',
    },
    drawBtn: 'Draw & Color',
    drawTitle: 'Draw & Color AI Studio',
    drawSubtitle: 'Guided coloring, Gemini Vision recognition & picture description feedback',
    drawModeGuided: 'Guided Color',
    drawModeFree: 'Free Draw + AI',
    drawModeDescribe: 'Describe Picture + AI',
    drawToolFill: 'Fill',
    drawToolBrush: 'Brush',
    drawToolEraser: 'Eraser',
    drawFreePrompt: 'Draw anything you like — as soon as you pause, AI will recognize your drawing and speak automatically!',
    drawWriteLabel: 'Write your English description of this scene:',
    drawCheckColorsBtn: 'Check My Colors',
    drawAskBiboBtn: 'Ask Bibo (AI)',
    drawIdentifyAiBtn: 'Ask AI What I Drew',
    drawFeedbackAiBtn: 'Get AI Feedback',
    drawAnalyzingBtn: 'Analyzing...',
    drawTryColorHint: 'Fill the shape with the requested color first, then check again.',
    drawWriteMoreHint: 'Please write at least one English sentence before requesting feedback.',
    drawAiOfflineHint: 'Drawing and coloring work offline; AI feedback pauses until your connection returns.',
    drawAiResultTitle: 'AI Tutor Feedback',
    drawModelSentenceLabel: 'Model sentence to practice:',
    drawAutoRecognizeLabel: 'Auto-Recognize & Speak',
    drawAutoWaitingHint: 'Pausing briefly to recognize and speak your drawing...',
    drawAutoSpeakingHint: 'AI recognized your drawing!',
    drawFullscreenBtn: 'Fullscreen',
    drawExitFullscreenBtn: 'Exit Fullscreen',
    drawEnhanceAiBtn: 'Creatively Redraw with AI',
    drawEnhancingBtn: 'Reimagining...',
    drawEnhancedBadge: 'Artwork creatively enhanced!',
    drawNeedSketchHint: 'Draw a quick sketch on the canvas first so AI can enhance it!',
    drawStrokeColorLabel: 'Line color',
    drawStrokeSizeLabel: 'Size',
    drawCustomColorLabel: 'Custom color',
    aiUnavailableError: 'The AI service is not configured with a server API key yet.',
    aiQuotaError: 'AI request quota reached temporarily. Please try again shortly.',
    aiGenericError: 'Could not reach the AI service right now. Please try again in a moment.',
    chatBtn: 'Voice Chat',
    chatTitle: 'AI Voice & Roleplay Conversation',
    chatSubtitle: 'Speak or write in English with gentle recasts & roleplay scenarios',
    chatAutoSpeakLabel: 'Auto-speak replies',
    chatScenariosTitle: 'Roleplay Scenarios',
    chatFocusVocabTitle: 'Sequence words:',
    chatResetBtn: 'Restart chat',
    chatThinkingLabel: 'Tutor is replying...',
    chatOfflineHint: 'AI conversation pauses cleanly while offline and resumes when connected.',
    chatSuggestionsLabel: 'Quick starters:',
    chatSpeakBtn: 'Speak',
    chatListeningLabel: 'Listening...',
    chatStartMicBtn: 'Start microphone to speak English',
    chatStopMicBtn: 'Stop microphone',
    chatSendBtn: 'Send',
    chatInputPlaceholder: 'Type in English or tap Speak...',
    chatMicUnsupported: 'Speech recognition is not supported in this browser; please type your reply below.',
    chatMicPermissionDenied: 'Please allow microphone access in your browser or type your reply.',
    chatMicRetryHint: 'Could not hear clearly — try speaking again or type your message.',
    tutorModes: {
      conversation: 'Fluency & Roleplay',
      explain: 'Explain & Grammar',
      pronunciation: 'Pronunciation Coach',
      quiz: 'Interactive Quiz',
    },
    lessonAskAssistantBtn: 'AI Tutor',
    lessonAssistantTitle: 'Smart English Lesson Assistant',
    lessonAssistantSubtitle: 'Trained English coach tailored to this exact lesson',
    lessonAssistantExplainPrompt: 'Explain this lesson simply',
    lessonAssistantPronouncePrompt: 'Help me pronounce these words',
    lessonAssistantQuizPrompt: 'Quiz me on this lesson',
    lessonAssistantDialoguePrompt: 'Practice a short sentence with me',
    tutorGrammarNoteLabel: 'Teacher’s tip:',
    progressBtn: 'Progress',
    progressTitle: 'Learner Profile & Progress Dashboard',
    progressLearnerTab: 'Learner Dashboard',
    progressParentTab: 'Parent / Teacher View',
    progressKpiStars: 'Stars',
    progressKpiStreak: 'Day Streak',
    progressKpiLessons: 'Lessons',
    progressKpiWords: 'Tracked Words',
    progressKpiActivities: 'Activities',
    progressProfileTitle: 'Learner Profile & Avatar',
    progressNicknameLabel: 'Safe nickname:',
    progressNicknamePlaceholder: 'e.g. English Explorer',
    progressSaveBtn: 'Save',
    progressSavedNote: 'Saved',
    progressSequencesTitle: 'Sequence Mastery for This Level',
    progressSrsTitle: 'Vocabulary Retention (SRS)',
    progressSrsMastered: 'Mastered',
    progressSrsLearning: 'Learning',
    progressSrsDue: 'Due Now',
    progressParentSummaryTitle: 'Parent & Teacher Summary',
    progressParentSummaryHint: 'Stored strictly on this device with zero external data sharing.',
    progressPrintBtn: 'Print Report',
    progressParentGames: 'Games',
    progressParentArt: 'Drawings',
    progressParentChats: 'Voice Turns',
    progressExitLogTitle: 'Lesson Exit Reflections',
    progressExitLogEmpty: 'Learner self-reflections will appear here once lessons are completed.',
    progressGoalTitle: 'Daily Study Goal & Safety',
    progressDailyTargetLabel: 'Daily target:',
    accountPickerTitle: 'Who is learning today?',
    accountPickerSubtitle: 'Pick your saved profile or create a separate account for each child on this phone.',
    accountCreateTitle: 'Welcome to تعلم مع بسمة',
    accountCreateSubtitle: 'Enter your name and grade level so your progress stays separate and the AI greets you by name.',
    accountSavedListTitle: 'Saved Learners on This Device',
    accountAddNewBtn: 'Add New Learner',
    accountUnnamedLearner: 'Learner',
    accountEnterBtn: 'Enter',
    accountDeleteBtn: 'Remove',
    accountDeleteConfirmBtn: 'Confirm remove',
    accountFormHeading: 'Create Learner Account',
    accountFormHint: 'Saved locally on this device to keep siblings separate.',
    accountNameLabel: 'First name or nickname:',
    accountNamePlaceholder: 'e.g. Amine, Sara, Yacine...',
    accountNameRequiredError: 'Please enter a name to continue.',
    accountCreateStartBtn: 'Open My Learning Workspace',
    accountSwitchBtn: 'Switch Learner',
    accountHelloPrefix: 'Hi',
    sidebarHomeLabel: 'Home',
    sidebarToolsHeading: 'Tools & Settings',
    sidebarSettingsLabel: 'Settings & Level',
    settingsPageTitle: 'Settings & Grade Level',
    settingsPageSubtitle: 'Choose your cycle, grade level, interface language, and voice preferences.',
    settingsLevelHint: 'Switch cycle or grade anytime here to adapt lessons and AI tutor behavior.',
    settingsLanguageVoiceTitle: 'Language & Speech Accent',
    settingsInterfaceLangLabel: 'Interface language:',
    settingsLearningPrefsTitle: 'Audio & Learning Preferences',
    settingsApiTitle: 'AI Backend API Connection',
    settingsApiDesc: 'Enter your hosted server URL to enable live AI chat and drawing vision inside the Android APK, or leave empty to use the default origin.',
    settingsApiUrlLabel: 'Backend API server URL (optional):',
    settingsApiUrlPlaceholder: 'https://your-server.example.com',
    settingsApiSaveTestBtn: 'Save & Test Connection',
    settingsApiResetBtn: 'Reset',
    settingsApiTestingLabel: 'Checking...',
    settingsApiConnectedMsg: 'Connected — AI server is online and ready.',
    settingsApiUnavailableMsg: 'API server unreachable or AI key is not configured on the server.',
    settingsApiOfflineMsg: 'You are currently offline.',
    settingsApiInvalidUrlMsg: 'Please enter a valid URL starting with https:// or http://, or leave empty.',
    settingsApiSecurityNote: 'Security: secret API keys stay strictly on the server and are never entered in client UI.',
    settingsAiModelSectionTitle: 'AI Model & Monthly Usage',
    settingsAiModelLabel: 'AI Model',
    settingsRefreshModelsBtn: 'Refresh Models',
    settingsRefreshingModelsBtn: 'Refreshing...',
    settingsModelsRefreshedLive: 'Available models list refreshed.',
    settingsModelsRefreshedCached: 'Showing saved models (connect to refresh the live list).',
    settingsUsageTitle: 'Monthly Usage Counter (this device)',
    settingsUsageRequestsLabel: 'Requests this month:',
    settingsUsageResetBtn: 'Reset',
    settingsServerKeyStatusLabel: 'AI Service Status:',
    settingsServerKeyReadyNote: 'Active and configured via server Secrets.',
    settingsServerKeyMissingNote: 'Server key not configured yet — managed via server Secrets.',
    homeQuickStartHint: 'Pick an activity to jump right in',
    homeReviewSummary: 'Smart spaced-repetition flashcards to lock in level words.',
    openMenuLabel: 'Open navigation menu',
    accountPhotoLabel: 'Profile picture (optional):',
    accountChoosePhotoBtn: 'Choose photo from gallery',
    accountChangePhotoBtn: 'Change photo from gallery',
    accountRemovePhotoBtn: 'Remove photo',
    accountPhotoHint: 'Saved strictly on this device to distinguish siblings’ accounts.',
    accountPhotoError: 'Could not read that image — please select a valid picture.',
    lessonBookPageLabel: 'Lesson',
    lessonOfLabel: 'of',
    lessonPrevPageBtn: 'Prev Lesson',
    lessonNextPageBtn: 'Next Lesson',
    lessonPhonicsToggle: 'Phonics & Writing',
    themeDarkLabel: 'Dark Mode',
    themeLightLabel: 'Light Mode',
    settingThemeLabel: 'Color Theme:',
    homeResumeLessonBtn: 'Continue Next Lesson',
    homeDueWordsLabel: 'words due',
    homeLearningPathKicker: 'Your learning path',
    homeContinueBtn: 'Continue',
    homeRoleplayTitle: 'Roleplay Chat',
    homeRoleplayDesc: 'Pick a realistic scene and complete goals',
    homeRoleplayTag: 'Speaking',
    homeCourseTitle: 'AI Guided Course',
    homeCourseDesc: 'Learn step-by-step with your grade lessons',
    homeCourseTag: 'All Skills',
    homeVoiceAiTitle: 'Talk with AI',
    homeVoiceAiDesc: 'Free conversation with your smart tutor',
    homeWordJourneyTitle: 'Word Journey',
    homeWordJourneyDesc: 'Connect letters and discover new words!',
    homePlayBtn: 'Play',
    homeWordsSpellingTag: 'Vocab · Spelling',
    navHomeShort: 'Home',
    navLessonsShort: 'Lessons',
    navGamesShort: 'Games',
    navDrawShort: 'Draw',
    navProgressShort: 'Progress',
    lessonCorrectTitle: 'Correct!',
    lessonCorrectEncourage: 'Great job. Keep going!',
    lessonWrongTitle: 'Try again',
    lessonRetryBtn: 'Try again',
    lessonChooseCorrectPrompt: 'Choose the correct answer',
    handwritingTraceTitle: 'Letter Tracing Pad',
    handwritingClearBtn: 'Clear',
    handwritingTapLetterHint: 'Tap a letter to hear it, then trace it on the English lines:',
    handwritingGuideLabel: 'Guide',
    handwritingPracticedBtn: 'Practiced!',
    handwritingDoneFeedback: 'Nice handwriting! Keep practicing the next letter.',
    phonicsTapToHearHint: 'Tap any word to hear the target sound:',
    practiceKindLabels: {
      meaning: 'Meaning Check',
      gap_fill: 'Fill in the Blank',
      word_order: 'Word Order',
      phonics: 'Phonics Sound',
      intruder: 'Odd One Out',
      spelling_puzzle: 'Letter & Word Puzzle',
      true_false: 'True or False',
      dialogue_order: 'Dialogue Order',
    },
  },
};
