import {
  BarChart3,
  BookMarked,
  BookOpen,
  Compass,
  Flame,
  Gamepad2,
  Home,
  MessageCircle,
  Palette,
  Settings,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { LearnerProfile } from '../../types/learner';
import { LearnerAvatar } from '../common/LearnerAvatar';
import { LtrText } from '../common/LtrText';

export type WorkspaceViewId =
  | 'hub'
  | 'lessons'
  | 'games'
  | 'draw'
  | 'conversation'
  | 'progress'
  | 'settings';

interface AppSidebarProps {
  activeView: WorkspaceViewId;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: WorkspaceViewId) => void;
  onOpenSyllabus: () => void;
  onOpenPlacement: () => void;
  onSwitchAccount: () => void;
  profile: LearnerProfile;
  avatarEmoji: string;
  levelCode: string;
  levelName: string;
  t: TranslationDictionary;
}

export function AppSidebar({
  activeView,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onOpenSyllabus,
  onOpenPlacement,
  onSwitchAccount,
  profile,
  avatarEmoji,
  levelCode,
  levelName,
  t,
}: AppSidebarProps) {
  const navItems: Array<{
    id: WorkspaceViewId;
    label: string;
    icon: typeof Home;
    accentColor: string;
  }> = [
    { id: 'hub', label: t.sidebarHomeLabel, icon: Home, accentColor: 'text-blue-600' },
    { id: 'lessons', label: t.lessonsTabLabel, icon: BookOpen, accentColor: 'text-sky-600' },
    { id: 'games', label: t.playGamesBtn, icon: Gamepad2, accentColor: 'text-amber-600' },
    { id: 'draw', label: t.drawBtn, icon: Palette, accentColor: 'text-rose-600' },
    { id: 'conversation', label: t.chatBtn, icon: MessageCircle, accentColor: 'text-emerald-600' },
    { id: 'progress', label: t.progressBtn, icon: BarChart3, accentColor: 'text-violet-600' },
  ];

  const handleNavClick = (view: WorkspaceViewId) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-4 overflow-y-auto bg-[var(--lk-surface)] p-4">
      <div className="space-y-4">
        {/* Brand + Mobile Close */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-[var(--lk-text)]">
            <img
              src="/assets/aistudio/cartoon-icon-192_34eeca3a.png"
              alt={t.brandName}
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-2xs"
            />
            <span dir="auto">{t.brandName}</span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t.closeLabel}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--lk-border)] text-[var(--lk-muted)] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Learner Identity Card */}
        <div className="rounded-[var(--lk-radius-card)] border border-[var(--lk-border)] bg-[var(--lk-surface-alt)] p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            <LearnerAvatar
              avatarImage={profile.avatarImage}
              avatarEmoji={avatarEmoji}
              alt={profile.nickname || t.accountUnnamedLearner}
              className="h-11 w-11 rounded-2xl"
              emojiClassName="text-2xl"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-extrabold text-[var(--lk-text)]">
                {profile.nickname || t.accountUnnamedLearner}
              </div>
              <div className="text-[11px] font-semibold text-[var(--lk-accent)] truncate">
                <LtrText className="font-mono-tabular uppercase">{levelCode}</LtrText>
                {' · '}
                <span className="text-[var(--lk-muted)]">{levelName}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--lk-border)] pt-2 text-[11px] font-bold text-[var(--lk-text)]">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span className="font-mono-tabular">{profile.stats.stars}</span>
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-[var(--lk-accent)]" aria-hidden="true" />
              <span className="font-mono-tabular">{profile.stats.xp} XP</span>
            </span>
            <span className="flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
              <span className="font-mono-tabular">{profile.stats.streakDays}d</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onSwitchAccount();
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-[var(--lk-radius-btn)] border border-[var(--lk-border)] bg-[var(--lk-surface)] py-1.5 text-xs font-bold text-[var(--lk-text)] hover:border-[var(--lk-accent)] cursor-pointer"
          >
            <Users className="h-3.5 w-3.5 text-[var(--lk-accent)]" aria-hidden="true" />
            <span>{t.accountSwitchBtn}</span>
          </button>
        </div>

        {/* Main Navigation */}
        <nav aria-label={t.navModules} className="space-y-1">
          <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--lk-muted)]">
            {t.navModules}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-[var(--lk-radius-btn)] px-3 py-2.5 text-start text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)] shadow-xs'
                    : 'text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--lk-accent-ink)]' : item.accentColor}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Curriculum Tools & Settings */}
        <div className="space-y-1 border-t border-[var(--lk-border)] pt-3">
          <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--lk-muted)]">
            {t.sidebarToolsHeading}
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            className={`flex w-full items-center gap-3 rounded-[var(--lk-radius-btn)] px-3 py-2.5 text-start text-sm font-bold transition-colors cursor-pointer ${
              activeView === 'settings'
                ? 'bg-[var(--lk-accent)] text-[var(--lk-accent-ink)] shadow-xs'
                : 'text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)]'
            }`}
          >
            <Settings
              className={`h-4 w-4 shrink-0 ${
                activeView === 'settings' ? 'text-[var(--lk-accent-ink)]' : 'text-[var(--lk-accent)]'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{t.sidebarSettingsLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenSyllabus();
            }}
            className="flex w-full items-center gap-3 rounded-[var(--lk-radius-btn)] px-3 py-2.5 text-start text-sm font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)] cursor-pointer"
          >
            <BookMarked className="h-4 w-4 shrink-0 text-[var(--lk-accent)]" aria-hidden="true" />
            <span className="truncate">{t.openSyllabusBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenPlacement();
            }}
            className="flex w-full items-center gap-3 rounded-[var(--lk-radius-btn)] px-3 py-2.5 text-start text-sm font-semibold text-[var(--lk-text)] hover:bg-[var(--lk-surface-alt)] cursor-pointer"
          >
            <Compass className="h-4 w-4 shrink-0 text-[var(--lk-accent)]" aria-hidden="true" />
            <span className="truncate">{t.takePlacementBtn}</span>
          </button>
        </div>
      </div>

      <p className="px-2 text-[11px] leading-snug text-[var(--lk-muted)]">
        {t.privacyFooterNote}
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0 border-e border-[var(--lk-border)] bg-[var(--lk-surface)]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-e border-[var(--lk-border)] bg-[var(--lk-surface)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
