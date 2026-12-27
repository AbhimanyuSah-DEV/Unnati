import React, { useEffect, useState } from 'react';
import { CheckCircle2, Shield, Bell, Lock, LogOut, Save, Sparkles } from 'lucide-react';
import { STANDARDS, LANGUAGES } from '../data/unnatiData';
import { t } from '../i18n/translations';

export function ProfilePage({ user, onUpdateUser, onLogout }) {
  const lang = user.language;
  const [form, setForm] = useState({
    fullName: user.fullName,
    school: user.school || '',
    board: user.board,
    standard: user.standard,
    language: user.language,
    notifications: true,
    dailyReminder: true,
  });
  const [savedToast, setSavedToast] = useState(false);

  // Keep inline language selector synced if changed from the top header
  useEffect(() => {
    setForm((prev) => (prev.language === user.language ? prev : { ...prev, language: user.language }));
  }, [user.language]);

  const handleSave = (e) => {
    e.preventDefault();
    const clean = form.fullName.trim() || user.fullName;
    onUpdateUser({
      ...user,
      fullName: clean,
      firstName: clean.split(' ')[0],
      school: form.school,
      board: form.board,
      standard: form.standard,
      language: form.language,
      avatarInitials: clean
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6 animate-fade-up">
      {/* Profile Summary Card */}
      <div className="unnati-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary text-white text-[22px] font-extrabold flex items-center justify-center shrink-0">
            {user.avatarInitials}
          </div>
          <div>
            <h2 className="text-[22px] font-bold text-text-primary">{user.fullName}</h2>
            <p className="text-[13.5px] text-text-secondary">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <span className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-light-green text-primary">
                {user.board}
              </span>
              <span className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-light-blue text-[#1E4E8C]">
                {user.standard}
              </span>
            </div>
          </div>
        </div>
        {savedToast && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-green text-primary text-[13px] font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t(lang, 'prof.savedToast')}</span>
          </div>
        )}
      </div>

      {/* Personal Info */}
      <div className="unnati-card p-6 space-y-4">
        <h3 className="text-[17px] font-bold text-text-primary">{t(lang, 'prof.personalInfo')}</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              {t(lang, 'prof.fullName')}
            </label>
            <input
              className="unnati-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              {t(lang, 'prof.schoolName')}
            </label>
            <input
              className="unnati-input"
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
              placeholder={t(lang, 'prof.schoolName')}
            />
          </div>
        </div>
      </div>

      {/* Learning Preferences */}
      <div className="unnati-card p-6 space-y-4">
        <div>
          <h3 className="text-[17px] font-bold text-text-primary">{t(lang, 'prof.learningPrefs')}</h3>
          <p className="text-[13px] text-text-secondary">
            {t(lang, 'prof.learningPrefsSub')}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">{t(lang, 'prof.board')}</label>
            <select
              className="unnati-input font-semibold"
              value={form.board}
              onChange={(e) => setForm({ ...form, board: e.target.value })}
            >
              <option>Maharashtra State Board</option>
              <option>CBSE</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              {t(lang, 'prof.standard')}
            </label>
            <select
              className="unnati-input font-semibold"
              value={form.standard}
              onChange={(e) => setForm({ ...form, standard: e.target.value })}
            >
              {STANDARDS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              {t(lang, 'prof.aiLang')}
            </label>
            <select
              className="unnati-input font-semibold"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} ({l.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Application Settings */}
      <div className="unnati-card p-6 space-y-4">
        <h3 className="text-[17px] font-bold text-text-primary">{t(lang, 'prof.appSettings')}</h3>

        <div className="divide-y divide-border">
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <div>
                <p className="text-[14px] font-semibold text-text-primary">{t(lang, 'prof.aiTutorRow')}</p>
                <p className="text-[12.5px] text-text-secondary">
                  {t(lang, 'prof.aiTutorSub')}
                </p>
              </div>
            </div>
            <span className="text-[11.5px] font-bold px-2.5 py-1 rounded-full bg-light-green text-primary shrink-0">
              {t(lang, 'prof.active')}
            </span>
          </div>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-primary" />
              <div>
                <p className="text-[14px] font-semibold text-text-primary">{t(lang, 'prof.notifications')}</p>
                <p className="text-[12.5px] text-text-secondary">
                  {t(lang, 'prof.notificationsSub')}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.notifications}
              onChange={(e) => setForm({ ...form, notifications: e.target.checked })}
              className="w-5 h-5 rounded text-primary border-border focus:ring-primary/20"
            />
          </label>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4 text-primary" />
              <div>
                <p className="text-[14px] font-semibold text-text-primary">{t(lang, 'prof.security')}</p>
                <p className="text-[12.5px] text-text-secondary">
                  {t(lang, 'prof.securitySub')}
                </p>
              </div>
            </div>
            <span className="text-[12px] font-bold text-primary">{t(lang, 'prof.protected')}</span>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-primary" />
              <div>
                <p className="text-[14px] font-semibold text-text-primary">{t(lang, 'prof.privacy')}</p>
                <p className="text-[12.5px] text-text-secondary">
                  {t(lang, 'prof.privacySub')}
                </p>
              </div>
            </div>
            <span className="text-[12px] font-semibold text-text-secondary">{t(lang, 'prof.safe')}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-5 h-11 rounded-[12px] border border-red-200 bg-red-50 text-red-700 font-semibold text-[14px] hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{t(lang, 'nav.logout')}</span>
        </button>

        <button type="submit" className="unnati-btn-primary h-11 px-7 text-[14px]">
          <Save className="w-4 h-4" />
          <span>{t(lang, 'prof.saveBtn')}</span>
        </button>
      </div>
    </form>
  );
}
