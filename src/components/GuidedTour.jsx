import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  Layers,
  Timer,
  Globe,
  BookMarked,
  LayoutGrid,
  TrendingUp,
  CalendarCheck,
  Mic,
  Settings,
  X,
  CheckCircle2,
} from 'lucide-react';
import { t } from '../i18n/translations';

const TOUR_STEPS = [
  { id: 'continue', selector: '[data-tour="continue"]', icon: BookMarked, titleKey: 'tour.s1.title', descKey: 'tour.s1.desc' },
  { id: 'subjects', selector: '[data-tour="subjects"]', icon: LayoutGrid, titleKey: 'tour.s7.title', descKey: 'tour.s7.desc' },
  { id: 'library', selector: '[data-tour="library"]', icon: BookOpen, titleKey: 'tour.s2.title', descKey: 'tour.s2.desc' },
  { id: 'tutor', selector: '[data-tour="tutor"]', icon: Sparkles, titleKey: 'tour.s3.title', descKey: 'tour.s3.desc' },
  { id: 'flashcards', selector: '[data-tour="flashcards"]', icon: Layers, titleKey: 'tour.s4.title', descKey: 'tour.s4.desc' },
  { id: 'progress', selector: '[data-tour="progress"]', icon: TrendingUp, titleKey: 'tour.s8.title', descKey: 'tour.s8.desc' },
  { id: 'planner', selector: '[data-tour="planner"]', icon: CalendarCheck, titleKey: 'tour.s9.title', descKey: 'tour.s9.desc' },
  { id: 'voice', selector: '[data-tour="voice"]', icon: Mic, titleKey: 'tour.s10.title', descKey: 'tour.s10.desc' },
  { id: 'timer', selector: '[data-tour="timer"]', icon: Timer, titleKey: 'tour.s5.title', descKey: 'tour.s5.desc' },
  { id: 'language', selector: '[data-tour="language"]', icon: Globe, titleKey: 'tour.s6.title', descKey: 'tour.s6.desc' },
  { id: 'profile', selector: '[data-tour="profile"]', icon: Settings, titleKey: 'tour.s11.title', descKey: 'tour.s11.desc' },
];

export function GuidedTour({ open, language = 'English', onComplete, onNeverShowAgain }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [neverShow, setNeverShow] = useState(false);
  const [rect, setRect] = useState(null);

  const step = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];
  const Icon = step.icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  const finishTour = useCallback(() => {
    if (neverShow) onNeverShowAgain?.();
    else onComplete?.();
  }, [neverShow, onNeverShowAgain, onComplete]);

  const measureTarget = useCallback(() => {
    if (!open) return;
    const el = document.querySelector(step.selector);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // Re-read after tiny frame so smooth scroll positions stay accurate
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      bottom: r.bottom,
      right: r.right,
    });
  }, [open, step.selector]);

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setNeverShow(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    measureTarget();
    const timer = setTimeout(measureTarget, 180);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [open, stepIdx, measureTarget]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        finishTour();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (isLast) finishTour();
        else setStepIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && !isFirst) {
        e.preventDefault();
        setStepIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isFirst, isLast, finishTour]);

  if (!open) return null;

  // Smart card placement that keeps the tooltip completely inside the viewport
  const cardWidth = Math.min(340, typeof window !== 'undefined' ? window.innerWidth - 32 : 340);
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  let cardStyle = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: `${cardWidth}px`,
  };

  if (rect && vw >= 640) {
    const pad = 14;
    const spaceRight = vw - rect.right;
    const spaceBelow = vh - rect.bottom;
    const estHeight = 220;

    if (spaceRight >= cardWidth + 24 && rect.width < 320) {
      // Sidebar item: place cleanly to the right
      cardStyle = {
        top: `${Math.min(vh - estHeight - 16, Math.max(16, rect.top - 12))}px`,
        left: `${rect.right + pad}px`,
        width: `${cardWidth}px`,
      };
    } else if (spaceBelow >= estHeight + 20) {
      // Below the element
      const left = Math.min(vw - cardWidth - 16, Math.max(16, rect.left + rect.width / 2 - cardWidth / 2));
      cardStyle = {
        top: `${rect.bottom + pad}px`,
        left: `${left}px`,
        width: `${cardWidth}px`,
      };
    } else {
      // Above the element
      const left = Math.min(vw - cardWidth - 16, Math.max(16, rect.left + rect.width / 2 - cardWidth / 2));
      cardStyle = {
        top: `${Math.max(16, rect.top - estHeight - pad)}px`,
        left: `${left}px`,
        width: `${cardWidth}px`,
      };
    }
  }

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="UNNATI Guided Tour">
      {/* Spotlight cutout (or soft full scrim on mobile / hidden targets) */}
      {rect ? (
        <div
          onClick={finishTour}
          className="fixed inset-0 cursor-pointer"
          style={{ background: 'transparent' }}
        >
          <div
            className="fixed rounded-[16px] ring-4 ring-primary ring-offset-2 ring-offset-white/20 pointer-events-none transition-all duration-300 ease-out"
            style={{
              top: `${Math.max(4, rect.top - 6)}px`,
              left: `${Math.max(4, rect.left - 6)}px`,
              width: `${rect.width + 12}px`,
              height: `${rect.height + 12}px`,
              boxShadow: '0 0 0 9999px rgba(17, 30, 26, 0.54)',
            }}
          />
        </div>
      ) : (
        <div
          onClick={finishTour}
          className="fixed inset-0 bg-[#111E1A]/55 backdrop-blur-[1.5px]"
        />
      )}

      {/* Floating Tour Card */}
      <div
        style={cardStyle}
        className="fixed z-[71] bg-surface border border-border rounded-[18px] shadow-elevated p-5 space-y-3.5 animate-fade-up"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-light-green text-primary flex items-center justify-center shrink-0">
              <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                {t(language, 'tour.stepOf', { step: stepIdx + 1, total: TOUR_STEPS.length })}
              </span>
              <h3 className="text-[16px] font-bold text-text-primary leading-tight">
                {t(language, step.titleKey)}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={finishTour}
            aria-label={t(language, 'tour.skip')}
            className="p-1 rounded-lg text-text-secondary hover:bg-background shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[13.5px] text-text-secondary leading-relaxed">
          {t(language, step.descKey)}
        </p>

        {/* Progress Dots */}
        <div className="flex items-center gap-1.5 pt-0.5">
          {TOUR_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIdx(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIdx ? 'w-6 bg-primary' : i < stepIdx ? 'w-2 bg-primary/45' : 'w-2 bg-border'
              }`}
            />
          ))}
        </div>

        {/* Don't show again option */}
        <label className="inline-flex items-center gap-2 text-[12px] font-medium text-text-secondary cursor-pointer select-none">
          <input
            type="checkbox"
            checked={neverShow}
            onChange={(e) => setNeverShow(e.target.checked)}
            className="w-3.5 h-3.5 rounded border-border text-primary focus:ring-primary/20"
          />
          <span>{t(language, 'tour.neverShow')}</span>
        </label>

        {/* Actions */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={finishTour}
            className="text-[12.5px] font-semibold text-text-secondary hover:text-text-primary px-1.5 py-1"
          >
            {t(language, 'tour.skip')}
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="unnati-btn-secondary h-9 px-3 text-[12.5px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t(language, 'tour.back')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) finishTour();
                else setStepIdx((i) => i + 1);
              }}
              className="unnati-btn-primary h-9 px-4 text-[12.5px]"
            >
              {isLast ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t(language, 'tour.finish')}</span>
                </>
              ) : (
                <>
                  <span>{t(language, 'tour.next')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
