import React, { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { recordFocusSession } from '../services/storageService';

export function StudyTimer({ onSessionComplete }) {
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
        aria-label="Toggle focus study timer"
        className={`h-9 px-2.5 sm:px-3 rounded-[10px] border text-[12.5px] font-bold inline-flex items-center gap-1.5 tabular-nums transition-colors ${
          running
            ? 'bg-light-green border-primary/40 text-primary'
            : 'bg-surface border-border text-text-secondary hover:text-primary hover:border-primary/40'
        }`}
      >
        <Timer className="w-4 h-4 text-primary" />
        <span className="hidden sm:inline">
          {mins}:{secs}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 unnati-card p-4 z-50 animate-fade-up space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-bold text-text-primary">Focus Timer</span>
            <div className="inline-flex p-0.5 rounded-lg bg-background border border-border text-[11px] font-bold">
              <button
                type="button"
                onClick={() => switchMode('focus')}
                className={`px-2 py-0.5 rounded-md ${
                  mode === 'focus' ? 'bg-primary text-white' : 'text-text-secondary'
                }`}
              >
                25m
              </button>
              <button
                type="button"
                onClick={() => switchMode('break')}
                className={`px-2 py-0.5 rounded-md ${
                  mode === 'break' ? 'bg-primary text-white' : 'text-text-secondary'
                }`}
              >
                5m
              </button>
            </div>
          </div>

          <div className="text-center py-2">
            <p className="text-[36px] font-extrabold text-primary tabular-nums leading-none">
              {mins}:{secs}
            </p>
            <p className="text-[11.5px] text-text-secondary mt-1 font-medium">
              {mode === 'focus' ? `Deep focus • ${subject}` : 'Short stretch break'}
            </p>
          </div>

          {doneBanner && (
            <div className="p-2 rounded-lg bg-light-green text-primary text-[12px] font-bold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Session logged (+25 min)!</span>
            </div>
          )}

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Study subject"
            className="w-full h-9 py-0 leading-9 px-2.5 rounded-[10px] border border-border bg-background text-[12.5px] font-semibold"
          >
            <option>Science</option>
            <option>Mathematics</option>
            <option>English</option>
          </select>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="unnati-btn-primary flex-1 h-9 text-[13px]"
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Start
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
