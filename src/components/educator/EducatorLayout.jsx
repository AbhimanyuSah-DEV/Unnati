import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ArrowLeftRight,
  Globe,
} from 'lucide-react';
import { UnnatiLogo } from '../UnnatiLogo';
import { LANGUAGES } from '../../data/unnatiData';
import { t } from '../../i18n/translations';

// Strictly EXACTLY THREE navigation sections per specification (no AI Assistant tab)
const EDUCATOR_NAV = [
  { id: 'educator-overview', key: 'edu.overview', icon: LayoutDashboard },
  { id: 'educator-classes', key: 'edu.myClass', icon: Users },
  { id: 'educator-assignments', key: 'edu.assignments', icon: ClipboardList },
];

export function EducatorLayout({
  section, // 'educator-overview' | 'educator-classes' | 'educator-assignments'
  educator,
  language = 'English',
  onLanguageChange,
  onNavigate,
  onSwitchToStudent,
  onLogout,
  headerTitle,
  headerSubtitle,
  headerActions,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar (250px) */}
      <aside className="hidden lg:flex lg:w-[250px] lg:shrink-0 bg-surface border-r border-border flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="px-5 h-[72px] flex items-center justify-between border-b border-border/70">
            <button
              type="button"
              onClick={() => handleNav('educator-overview')}
              className="text-left focus:outline-none flex items-center gap-2"
            >
              <UnnatiLogo size={34} showWordmark />
            </button>
          </div>

          <div className="px-4 pt-4 pb-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-blue text-[#1E4E8C] text-[11px] font-bold uppercase tracking-wider">
              {t(language, 'edu.portal')}
            </span>
          </div>

          <nav className="p-3.5 space-y-1" aria-label="Educator navigation">
            {EDUCATOR_NAV.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-[12px] text-[14px] font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-light-green text-primary'
                      : 'text-text-secondary hover:bg-background hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={active ? 2.2 : 1.9} />
                  <span>{t(language, item.key)}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3.5 border-t border-border/80 space-y-1">
          <button
            type="button"
            onClick={onSwitchToStudent}
            className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13px] font-semibold text-primary hover:bg-light-green/60 transition-colors"
          >
            <ArrowLeftRight className="w-[17px] h-[17px]" strokeWidth={1.9} />
            <span>{t(language, 'edu.switchStudent')}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13.5px] font-medium text-text-secondary hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px]" strokeWidth={1.9} />
            <span>{t(language, 'nav.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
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
                {EDUCATOR_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-[12px] text-[14px] font-semibold ${
                        active ? 'bg-light-green text-primary' : 'text-text-secondary hover:bg-background'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{t(language, item.key)}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="pt-4 border-t border-border space-y-1">
              <button
                type="button"
                onClick={onSwitchToStudent}
                className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13.5px] font-semibold text-primary hover:bg-light-green/60"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>{t(language, 'edu.switchStudent')}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3.5 h-10 rounded-[12px] text-[13.5px] text-text-secondary hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="w-4 h-4" />
                <span>{t(language, 'nav.logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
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
              <h1 className="text-[18px] sm:text-[21px] font-bold text-text-primary truncate leading-tight">
                {headerTitle}
              </h1>
              {headerSubtitle && (
                <p className="text-[12px] sm:text-[13px] text-text-secondary truncate">
                  {headerSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {headerActions}
            {onLanguageChange && (
              <div className="relative flex items-center">
                <Globe className="w-3.5 h-3.5 text-primary absolute left-2.5 pointer-events-none" />
                <select
                  aria-label="Website language"
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value)}
                  className="h-9 py-0 leading-9 pl-7 pr-6 rounded-full border border-border bg-surface text-[12.5px] font-semibold text-text-primary focus:outline-none focus:border-primary"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex items-center gap-2 pl-1 pr-3 h-9 rounded-full border border-border bg-surface">
              <div className="w-7 h-7 rounded-full bg-[#1E4E8C] text-white text-[11px] font-bold flex items-center justify-center">
                {educator.initials}
              </div>
              <span className="hidden sm:inline text-[13px] font-semibold text-text-primary">
                {educator.firstName}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav (3 sections) */}
      <nav
        aria-label="Mobile educator navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-t border-border flex items-center justify-around px-2"
      >
        {EDUCATOR_NAV.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                active ? 'text-primary bg-light-green/70' : 'text-text-secondary'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
              <span>{t(language, item.key)}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
