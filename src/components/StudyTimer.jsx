import React, { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { recordFocusSession } from '../services/storageService';
import { t } from '../i18n/translations';

export function StudyTimer({ language = 'English', onSessionComplete }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('focus'); // 'focus' (25m) | 'break' (5m)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('Science');
  const [doneBanner, setDoneBanner] = useState(false);

  // Close popover when navigating between pages
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            recordFocusSession(25, subject);
            onSessionComplete?.(subject, 25);
            setDoneBanner(true);
            setTimeout(() => setDoneBanner(false), 4000);
          }
          return mode === 'focus' ? 5 * 60 : 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, subject, onSessionComplete]);

  const switchMode = (next) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(next === 'focus' ? 25 * 60 : 5 * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Start a study session timer"
        className={`h-9 px-2.5 sm:px-3.5 rounded-[10px] border text-[12.5px] font-bold inline-flex items-center gap-1.5 tabular-nums transition-colors whitespace-nowrap ${
          running
            ? 'bg-light-green border-primary/40 text-primary'
            : 'bg-surface border-primary/25 text-primary hover:bg-light-green/60 hover:border-primary/50'
        }`}
      >
        <Timer className="w-4 h-4 text-primary shrink-0" />
        <span className="hidden md:inline font-semibold">
          {running ? t(language, 'timer.studying') : t(language, 'timer.startStudy')}
        </span>
        <span className="hidden md:inline opacity-40">•</span>
        <span>
          {mins}:{secs}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 unnati-card p-4 z-50 animate-fade-up space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13.5px] font-bold text-text-primary leading-tight">
                {running ? t(language, 'timer.runningTitle') : t(language, 'timer.prompt')}
              </p>
              <p className="text-[11.5px] text-text-secondary mt-0.5">
                {t(language, 'timer.sub')}
              </p>
            </div>
          </div>

          <div className="flex p-0.5 rounded-[10px] bg-background border border-border text-[11.5px] font-bold">
            <button
              type="button"
              onClick={() => switchMode('focus')}
              className={`flex-1 py-1 rounded-[8px] transition-colors ${
                mode === 'focus' ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-primary'
              }`}
            >
              {t(language, 'timer.study25')}
            </button>
            <button
              type="button"
              onClick={() => switchMode('break')}
              className={`flex-1 py-1 rounded-[8px] transition-colors ${
                mode === 'break' ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-primary'
              }`}
            >
              {t(language, 'timer.break5')}
            </button>
          </div>

          <div className="text-center py-1.5">
            <p className="text-[36px] font-extrabold text-primary tabular-nums leading-none">
              {mins}:{secs}
            </p>
            <p className="text-[12px] text-text-secondary mt-1.5 font-medium">
              {mode === 'focus'
                ? t(language, 'timer.focusing', { subject: t(language, `subj.${subject}`) })
                : t(language, 'timer.breakMsg')}
            </p>
          </div>

          {doneBanner && (
            <div className="p-2 rounded-lg bg-light-green text-primary text-[12px] font-bold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t(language, 'timer.logged')}</span>
            </div>
          )}

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Study subject"
            className="w-full h-9 py-0 leading-9 px-2.5 rounded-[10px] border border-border bg-background text-[12.5px] font-semibold"
          >
            <option value="Science">{t(language, 'subj.Science')}</option>
            <option value="Mathematics">{t(language, 'subj.Mathematics')}</option>
            <option value="English">{t(language, 'subj.English')}</option>
          </select>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="unnati-btn-primary flex-1 h-9 text-[13px]"
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> {t(language, 'timer.pauseBtn')}
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> {t(language, 'timer.startBtn')}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
              }}
              aria-label="Reset timer"
              className="w-9 h-9 rounded-[10px] border border-border bg-surface text-text-secondary hover:text-primary flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
