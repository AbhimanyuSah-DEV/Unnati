import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  TrendingUp,
  CalendarCheck,
  Settings,
  HelpCircle,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  Globe,
  Mic,
  Layers,
} from 'lucide-react';
import { UnnatiLogo } from './UnnatiLogo';
import { StudyTimer } from './StudyTimer';
import { LANGUAGES } from '../data/unnatiData';
import { t } from '../i18n/translations';

const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { id: 'library', labelKey: 'nav.library', icon: BookOpen },
  { id: 'tutor', labelKey: 'nav.tutor', icon: Sparkles },
  { id: 'flashcards', labelKey: 'nav.flashcards', icon: Layers },
  { id: 'progress', labelKey: 'nav.progress', icon: TrendingUp },
  { id: 'planner', labelKey: 'nav.planner', icon: CalendarCheck },
];

export function AppShell({
  route,
  navigate,
  user,
  onLanguageChange,
  onFocusComplete,
  onStartTour,
  onLogout,
  headerTitle,
  headerSubtitle,
  showSearch = false,
  searchValue = '',
  onSearchChange,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const handleNav = (id) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar (250px) */}
      <aside className="hidden lg:flex lg:w-[250px] lg:shrink-0 bg-surface border-r border-border flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="px-5 h-[72px] flex items-center border-b border-border/70">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="text-left focus:outline-none"
            >
              <UnnatiLogo size={34} showWordmark />
            </button>
          </div>

          <nav className="p-3.5 space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-tour={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-[12px] text-[14px] font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-light-green text-primary'
                      : 'text-text-secondary hover:bg-background hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={active ? 2.2 : 1.9} />
                  <span>{t(user.language, item.labelKey)}</span>
                  {item.id === 'tutor' && (
                    <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-soft text-amber-dark">
                      AI
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              data-tour="voice"
              onClick={() => handleNav('voice')}
              className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-[12px] text-[14px] font-semibold transition-all duration-150 mt-1 ${
                route === 'voice'
                  ? 'bg-light-green text-primary'
                  : 'text-text-secondary hover:bg-background hover:text-text-primary'
              }`}
            >
              <Mic className="w-[19px] h-[19px] shrink-0" strokeWidth={route === 'voice' ? 2.2 : 1.9} />
              <span>{t(user.language, 'nav.voice')}</span>
            </button>
          </nav>
        </div>

        <div className="p-3.5 border-t border-border/80 space-y-1">
          <button
            type="button"
            data-tour="profile"
            onClick={() => handleNav('profile')}
            className={`w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13.5px] font-medium transition-colors ${
              route === 'profile'
                ? 'bg-light-green text-primary font-semibold'
                : 'text-text-secondary hover:bg-background hover:text-text-primary'
            }`}
          >
            <Settings className="w-[18px] h-[18px]" strokeWidth={1.9} />
            <span>{t(user.language, 'nav.profile')}</span>
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13.5px] font-medium text-text-secondary hover:bg-background hover:text-text-primary transition-colors"
            >
              <HelpCircle className="w-[18px] h-[18px]" strokeWidth={1.9} />
              <span>{t(user.language, 'nav.help')}</span>
            </button>
            {helpOpen && (
              <div className="absolute left-0 bottom-[calc(100%+8px)] w-[224px] bg-surface border border-border rounded-[14px] shadow-elevated p-3.5 z-50 space-y-2.5 animate-fade-up">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-bold text-text-primary">{t(user.language, 'tour.helpTitle')}</p>
                    <p className="text-[11.5px] text-text-secondary mt-0.5 leading-snug">{t(user.language, 'tour.helpSub')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    aria-label="Close help"
                    className="p-0.5 rounded text-text-secondary hover:bg-background"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    onStartTour?.();
                  }}
                  className="unnati-btn-primary w-full h-9 text-[12.5px]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t(user.language, 'tour.replay')}</span>
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13.5px] font-medium text-text-secondary hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px]" strokeWidth={1.9} />
            <span>{t(user.language, 'nav.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-text-primary/30 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[264px] bg-surface h-full shadow-elevated flex flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <UnnatiLogo size={32} showWordmark />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-text-secondary hover:bg-background"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-[12px] text-[14px] font-semibold ${
                        active ? 'bg-light-green text-primary' : 'text-text-secondary hover:bg-background'
                      }`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.9} />
                      <span>{t(user.language, item.labelKey)}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleNav('voice')}
                  className="w-full flex items-center gap-3 px-3.5 h-11 rounded-[12px] text-[14px] font-semibold text-primary bg-light-green/50 mt-2"
                >
                  <Mic className="w-5 h-5" />
                  <span>{t(user.language, 'nav.voice')}</span>
                </button>
              </nav>
            </div>
            <div className="pt-4 border-t border-border space-y-1">
              <button
                type="button"
                onClick={() => handleNav('profile')}
                className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[14px] text-text-secondary hover:bg-background"
              >
                <Settings className="w-4 h-4" />
                <span>{t(user.language, 'nav.profile')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartTour?.();
                }}
                className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[14px] font-semibold text-primary hover:bg-light-green/60"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{t(user.language, 'tour.replay')}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[14px] text-text-secondary hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="w-4 h-4" />
                <span>{t(user.language, 'nav.logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Persistent Top Header */}
        <header className="sticky top-0 z-30 h-[72px] bg-surface/95 backdrop-blur-md border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-border text-text-primary hover:bg-background"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[17px] sm:text-[20px] font-bold text-text-primary truncate leading-tight">
                {headerTitle}
              </h1>
              {headerSubtitle && (
                <p className="hidden sm:block text-[12px] sm:text-[12.5px] text-text-secondary truncate">{headerSubtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {showSearch && (
              <div className="hidden lg:flex items-center relative w-44 xl:w-56">
                <Search className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  placeholder={t(user.language, 'search.placeholder')}
                  className="w-full h-9 pl-9 pr-3 rounded-[10px] border border-border bg-background text-[13px] focus:outline-none focus:border-primary focus:bg-white transition-colors"
                />
              </div>
            )}

            {/* Saved Board/Standard pill */}
            <span className="hidden xl:inline-flex items-center px-3 h-9 rounded-full bg-light-green/70 text-primary text-[12px] font-semibold">
              {user.board.replace(' State Board', '')} • {user.standard}
            </span>

            {/* Built-in Pomodoro Focus Timer */}
            <div data-tour="timer">
              <StudyTimer language={user.language} onSessionComplete={onFocusComplete} />
            </div>

            {/* Language Selector */}
            <div data-tour="language" className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-primary absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Preferred AI Language"
                value={user.language}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="h-9 py-0 leading-9 pl-8 pr-6 rounded-[10px] border border-border bg-background text-[12.5px] font-semibold text-text-primary hover:border-primary/50 focus:outline-none focus:border-primary cursor-pointer appearance-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.native}
                  </option>
                ))}
              </select>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="w-9 h-9 rounded-[10px] border border-border bg-surface flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/40 transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-accent ring-2 ring-white" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 unnati-card p-3.5 z-50 animate-fade-up">
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <span className="text-[13px] font-bold text-text-primary">{t(user.language, 'notif.title')}</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-semibold text-primary"
                    >
                      {t(user.language, 'notif.close')}
                    </button>
                  </div>
                  <div className="mt-2.5 space-y-2.5 text-[12.5px]">
                    <div className="p-2 rounded-lg bg-light-green/50">
                      <p className="font-semibold text-text-primary">{t(user.language, 'notif.streakTitle')}</p>
                      <p className="text-text-secondary">{t(user.language, 'notif.streakBody')}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-background">
                      <p className="font-semibold text-text-primary">{t(user.language, 'notif.reminderTitle')}</p>
                      <p className="text-text-secondary">{t(user.language, 'notif.reminderBody')}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Student Avatar */}
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className="flex items-center gap-2 pl-1 pr-2.5 h-9 rounded-full border border-border bg-surface hover:border-primary/40 transition-colors"
              aria-label="Open profile"
            >
              <div className="w-7 h-7 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center">
                {user.avatarInitials}
              </div>
              <span className="hidden sm:inline text-[13px] font-semibold text-text-primary">
                {user.firstName}
              </span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-t border-border flex items-center justify-around px-1"
      >
        {[
          { id: 'dashboard', labelKey: 'nav.home', icon: LayoutDashboard },
          { id: 'library', labelKey: 'nav.libraryShort', icon: BookOpen },
          { id: 'tutor', labelKey: 'nav.tutor', icon: Sparkles },
          { id: 'voice', labelKey: 'nav.voice', icon: Mic },
          { id: 'profile', labelKey: 'nav.profileShort', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                active ? 'text-primary bg-light-green/70' : 'text-text-secondary'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
              <span>{t(user.language, item.labelKey)}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
