import React, { useState } from 'react';
import { CheckCircle2, Shield, Bell, Lock, LogOut, Save, Sparkles, Eye, EyeOff, Loader2, PlugZap } from 'lucide-react';
import { STANDARDS, LANGUAGES } from '../data/unnatiData';
import { getGeminiApiKey, setGeminiApiKey } from '../services/storageService';
import { testGeminiConnection, getActiveModelName } from '../services/geminiClient';

export function ProfilePage({ user, onUpdateUser, onLogout }) {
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
  const [geminiKey, setGeminiKeyInput] = useState(() => getGeminiApiKey());
  const [showKey, setShowKey] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTestKey = async () => {
    setTestingKey(true);
    setTestResult(null);
    const result = await testGeminiConnection(geminiKey);
    setTestResult(result);
    setTestingKey(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const clean = form.fullName.trim() || user.fullName;
    setGeminiApiKey(geminiKey);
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
            <span>Preferences saved!</span>
          </div>
        )}
      </div>

      {/* Personal Info */}
      <div className="unnati-card p-6 space-y-4">
        <h3 className="text-[17px] font-bold text-text-primary">Personal Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              Full Name
            </label>
            <input
              className="unnati-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              School Name (optional)
            </label>
            <input
              className="unnati-input"
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
              placeholder="Enter your school name"
            />
          </div>
        </div>
      </div>

      {/* Learning Preferences */}
      <div className="unnati-card p-6 space-y-4">
        <div>
          <h3 className="text-[17px] font-bold text-text-primary">Learning Preferences</h3>
          <p className="text-[13px] text-text-secondary">
            Saved automatically to your student profile across all sessions.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">Board</label>
            <select
              className="unnati-input font-semibold"
              value={form.board}
              onChange={(e) => setForm({ ...form, board: e.target.value })}
            >
              <option>Maharashtra State Board</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
              Standard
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
              Preferred AI Language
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

      {/* Optional Live Gemini AI Integration */}
      <div className="unnati-card p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-light-green text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[17px] font-bold text-text-primary">AI Engine (Optional Gemini API)</h3>
              <p className="text-[13px] text-text-secondary">
                Model: <code className="font-semibold text-text-primary">{getActiveModelName()}</code>. Paste your Gemini key below or set <code className="font-semibold text-text-primary">VITE_GEMINI_API_KEY</code> in <code className="font-semibold text-text-primary">.env.local</code>.
              </p>
            </div>
          </div>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
              geminiKey.trim()
                ? 'bg-light-green text-primary'
                : 'bg-background border border-border text-text-secondary'
            }`}
          >
            {geminiKey.trim() ? 'Live Gemini Ready' : 'Smart Offline Tutor'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type={showKey ? 'text' : 'password'}
              value={geminiKey}
              onChange={(e) => setGeminiKeyInput(e.target.value)}
              placeholder="Paste AIza... Gemini API key (leave blank for offline demo)"
              className="unnati-input pr-11 font-mono text-[13px]"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              className="absolute right-3 top-3 text-text-secondary hover:text-primary"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="button"
            disabled={testingKey}
            onClick={handleTestKey}
            className="unnati-btn-secondary h-11 px-4 text-[13px] whitespace-nowrap"
          >
            {testingKey ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlugZap className="w-4 h-4" />}
            <span>{testingKey ? 'Testing...' : 'Test'}</span>
          </button>
          {geminiKey && (
            <button
              type="button"
              onClick={() => {
                setGeminiKeyInput('');
                setGeminiApiKey('');
                setTestResult(null);
              }}
              className="unnati-btn-secondary h-11 px-4 text-[13px]"
            >
              Clear
            </button>
          )}
        </div>
        {testResult && (
          <div
            className={`px-3.5 py-2.5 rounded-[10px] text-[13px] font-semibold border ${
              testResult.ok
                ? 'bg-light-green/60 border-primary/30 text-primary'
                : 'bg-amber-soft border-amber-accent/50 text-amber-dark'
            }`}
          >
            {testResult.message}
          </div>
        )}
      </div>

      {/* Application Settings */}
      <div className="unnati-card p-6 space-y-4">
        <h3 className="text-[17px] font-bold text-text-primary">Application Settings</h3>

        <div className="divide-y divide-border">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-primary" />
              <div>
                <p className="text-[14px] font-semibold text-text-primary">Study Notifications</p>
                <p className="text-[12.5px] text-text-secondary">
                  Daily streak alerts and chapter revision reminders.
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
                <p className="text-[14px] font-semibold text-text-primary">Account Security</p>
                <p className="text-[12.5px] text-text-secondary">Password last updated 30 days ago.</p>
              </div>
            </div>
            <span className="text-[12px] font-bold text-primary">Protected</span>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-primary" />
              <div>
                <p className="text-[14px] font-semibold text-text-primary">Student Privacy</p>
                <p className="text-[12.5px] text-text-secondary">
                  Your learning data stays private to your account.
                </p>
              </div>
            </div>
            <span className="text-[12px] font-semibold text-text-secondary">Safe</span>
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
          <span>Logout</span>
        </button>

        <button type="submit" className="unnati-btn-primary h-11 px-7 text-[14px]">
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </div>
    </form>
  );
}
