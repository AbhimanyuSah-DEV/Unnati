import React, { useEffect, useState } from 'react';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Volume2,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { STORAGE_KEYS, loadJSON, saveJSON } from '../services/storageService';
import { speakText, stopSpeaking } from '../services/voiceService';
import { t } from '../i18n/translations';

// Distinct, soft, high-contrast color themes — one per flashcard
const CARD_THEMES = [
  { name: 'mint', bg: '#E3F5EB', border: '#B2DEC6', text: '#14382B', muted: '#2F6652', accent: '#176B50', answerBg: '#D4EFE0' },
  { name: 'sky', bg: '#E8F1FF', border: '#BAD4FA', text: '#162F54', muted: '#2C5691', accent: '#1E4E8C', answerBg: '#DBE9FF' },
  { name: 'lavender', bg: '#F2EAFE', border: '#D4BFF8', text: '#321B5B', muted: '#5B3A8C', accent: '#5B3A8C', answerBg: '#E7DAFD' },
  { name: 'amber', bg: '#FFF1DB', border: '#F2CF96', text: '#4A2D00', muted: '#855300', accent: '#9A6300', answerBg: '#FFE6BE' },
  { name: 'teal', bg: '#E1F3F1', border: '#B0DDD7', text: '#123A36', muted: '#1E6962', accent: '#14635B', answerBg: '#D0ECE8' },
  { name: 'rose', bg: '#FCECEE', border: '#F0C8CD', text: '#521E24', muted: '#8C3540', accent: '#9E3340', answerBg: '#F9DFE2' },
];

const DEFAULT_FLASHCARDS = [
  {
    id: 'fc-1',
    subject: 'Science',
    front: 'What is electrical resistance?',
    back: 'The opposition offered by a conductor to the flow of electric current through it. Thin nichrome wires have high resistance and produce heat.',
    hint: 'Think of a narrow, bumpy road for electrons.',
    status: 'mastered',
    colorIndex: 0,
  },
  {
    id: 'fc-2',
    subject: 'Science',
    front: 'State the formula and SI unit of electric current.',
    back: 'I = Q / t (Charge ÷ Time). The SI unit of electric current is the Ampere (A).',
    hint: 'Named after André-Marie Ampère.',
    status: 'practice',
    colorIndex: 1,
  },
  {
    id: 'fc-3',
    subject: 'Science',
    front: 'In a dry cell, which material acts as the positive terminal?',
    back: 'The central graphite rod acts as the positive terminal, while the outer zinc container is the negative terminal.',
    hint: 'Look at the black rod in the middle.',
    status: 'good',
    colorIndex: 4,
  },
  {
    id: 'fc-4',
    subject: 'Mathematics',
    front: 'How do you solve a linear equation like 2x + 3 = 11?',
    back: 'Perform the same inverse operation on both sides: subtract 3 → 2x = 8, then divide by 2 → x = 4.',
    hint: 'Keep the weighing scale balanced.',
    status: 'mastered',
    colorIndex: 3,
  },
  {
    id: 'fc-5',
    subject: 'Mathematics',
    front: 'What is the cube root of 125?',
    back: '∛125 = 5 because 5 × 5 × 5 = 125.',
    hint: 'Think of a number multiplied by itself 3 times.',
    status: 'practice',
    colorIndex: 5,
  },
  {
    id: 'fc-6',
    subject: 'English',
    front: 'What is personification?',
    back: 'Giving human qualities or actions to non-human things. Example: “The wind whispered softly through the trees.”',
    hint: 'Notice the word “person” inside the term.',
    status: 'good',
    colorIndex: 2,
  },
];

const STATUS_BADGE = {
  practice: { label: 'Needs Practice', bg: '#FFEEDC', color: '#6B4200' },
  good: { label: 'Good', bg: '#E8F1FF', color: '#1E4E8C' },
  mastered: { label: 'Mastered', bg: '#DDF2E7', color: '#176B50' },
};

export function FlashcardsPage({ user, onActivity }) {
  const lang = user.language;
  const [cards, setCards] = useState(() => loadJSON(STORAGE_KEYS.flashcards, DEFAULT_FLASHCARDS));
  const [filter, setFilter] = useState('All');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newCard, setNewCard] = useState({ subject: 'Science', front: '', back: '', hint: '' });

  useEffect(() => {
    saveJSON(STORAGE_KEYS.flashcards, cards);
  }, [cards]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const filtered = cards.filter((c) => {
    if (filter === 'All') return true;
    if (filter === 'practice') return c.status === 'practice';
    return c.subject === filter;
  });

  const safeIdx = filtered.length > 0 ? Math.min(index, filtered.length - 1) : 0;
  const current = filtered[safeIdx];
  const theme = current
    ? CARD_THEMES[(typeof current.colorIndex === 'number' ? current.colorIndex : safeIdx) % CARD_THEMES.length]
    : CARD_THEMES[0];
  const nextTheme = CARD_THEMES[((typeof current?.colorIndex === 'number' ? current.colorIndex : safeIdx) + 1) % CARD_THEMES.length];

  const masteredCount = cards.filter((c) => c.status === 'mastered').length;
  const practiceCount = cards.filter((c) => c.status === 'practice').length;

  const rateCard = (status) => {
    if (!current) return;
    setCards((prev) => prev.map((c) => (c.id === current.id ? { ...c, status } : c)));
    setFlipped(false);
    setShowHint(false);
    if (safeIdx + 1 < filtered.length) setIndex(safeIdx + 1);
    else setIndex(0);
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.front.trim() || !newCard.back.trim()) return;
    const item = {
      id: `fc-${Date.now()}`,
      subject: newCard.subject,
      front: newCard.front.trim(),
      back: newCard.back.trim(),
      hint: newCard.hint.trim(),
      status: 'practice',
      colorIndex: cards.length % CARD_THEMES.length,
    };
    setCards((prev) => [item, ...prev]);
    setNewCard({ subject: newCard.subject, front: '', back: '', hint: '' });
    setShowForm(false);
    setFilter('All');
    setIndex(0);
    setFlipped(false);
    onActivity?.('Created a revision flashcard', `${item.subject} • ${item.front.slice(0, 40)}`, item.subject);
  };

  const handleDelete = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    setFlipped(false);
    setIndex(0);
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl mx-auto">
      {/* Top Stats & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-light-green text-primary text-[12.5px] font-bold">
            {t(lang, 'fc.mastered', { count: masteredCount })}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-soft text-amber-dark text-[12.5px] font-bold">
            {t(lang, 'fc.needsPractice', { count: practiceCount })}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-surface border border-border text-text-secondary text-[12.5px] font-semibold">
            {t(lang, 'fc.total', { count: cards.length })}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="unnati-btn-primary h-10 px-4 text-[13.5px]"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? t(lang, 'fc.closeForm') : t(lang, 'fc.newCard')}</span>
        </button>
      </div>

      {/* Create Card Drawer */}
      {showForm && (
        <form onSubmit={handleAddCard} className="unnati-card p-5 sm:p-6 space-y-4 animate-fade-up">
          <h3 className="text-[16.5px] font-bold text-text-primary flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Add a Custom Revision Card</span>
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <select
              value={newCard.subject}
              onChange={(e) => setNewCard({ ...newCard, subject: e.target.value })}
              className="unnati-input font-semibold"
            >
              <option>Science</option>
              <option>Mathematics</option>
              <option>English</option>
            </select>
            <input
              type="text"
              value={newCard.hint}
              onChange={(e) => setNewCard({ ...newCard, hint: e.target.value })}
              placeholder="Optional memory hint..."
              className="unnati-input sm:col-span-2"
            />
          </div>
          <input
            type="text"
            required
            value={newCard.front}
            onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
            placeholder="Front (Question / Term)"
            className="unnati-input"
          />
          <textarea
            required
            rows={2}
            value={newCard.back}
            onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
            placeholder="Back (Simple answer / formula / definition)"
            className="w-full rounded-[12px] border border-border bg-surface p-3.5 text-[14px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="unnati-btn-secondary h-10 px-4 text-[13px]"
            >
              Cancel
            </button>
            <button type="submit" className="unnati-btn-primary h-10 px-5 text-[13px]">
              Save Flashcard
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex items-center justify-center sm:justify-start gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'All', label: t(lang, 'fc.allCards') },
          { id: 'practice', label: t(lang, 'fc.practice') },
          { id: 'Science', label: t(lang, 'subj.Science') },
          { id: 'Mathematics', label: t(lang, 'subj.Mathematics') },
          { id: 'English', label: t(lang, 'subj.English') },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setFilter(f.id);
              setIndex(0);
              setFlipped(false);
              setShowHint(false);
            }}
            className={`px-4 h-9 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
              filter === f.id
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface border border-border text-text-secondary hover:text-primary'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Main Vertical Portrait Flip Card */}
      {!current ? (
        <div className="unnati-card p-12 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-light-green text-primary flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-[18px] font-bold text-text-primary">No cards in this filter!</h3>
          <p className="text-[14px] text-text-secondary">
            Great job—try switching to All Cards or creating a new flashcard.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 pt-2">
          {/* Stacked Vertical Deck Container */}
          <div className="relative w-full max-w-[360px]">
            {/* Subtle back card peeking out for physical deck feel */}
            {filtered.length > 1 && (
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[24px] border transition-colors duration-300 translate-x-2.5 translate-y-2.5 rotate-[2deg] opacity-75"
                style={{ backgroundColor: nextTheme.bg, borderColor: nextTheme.border }}
              />
            )}

            {/* Active Vertical Flashcard */}
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              style={{
                backgroundColor: flipped ? theme.answerBg : theme.bg,
                borderColor: theme.border,
                color: theme.text,
              }}
              className="relative z-10 w-full min-h-[340px] sm:min-h-[490px] rounded-[24px] border-2 shadow-elevated p-5 sm:p-7 flex flex-col justify-between cursor-pointer select-none transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
            >
              {/* Top Row: Subject, Status, Audio & Delete */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="text-[11.5px] font-bold px-2.5 py-1 rounded-full bg-white/90 shadow-sm"
                    style={{ color: theme.accent }}
                  >
                    {t(lang, `subj.${current.subject}`)}
                  </span>
                  <span
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm"
                    style={{
                      backgroundColor: STATUS_BADGE[current.status]?.bg || '#E8F1FF',
                      color: STATUS_BADGE[current.status]?.color || '#1E4E8C',
                    }}
                  >
                    {current.status === 'practice'
                      ? t(lang, 'fc.practice')
                      : current.status === 'mastered'
                      ? t(lang, 'fc.masteredBtn')
                      : t(lang, 'fc.good')}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(flipped ? current.back : current.front, user.language);
                    }}
                    aria-label="Read card aloud"
                    className="w-8 h-8 rounded-lg bg-white/90 border border-black/5 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
                    style={{ color: theme.accent }}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(current.id);
                    }}
                    aria-label="Delete flashcard"
                    className="w-8 h-8 rounded-lg bg-white/90 border border-black/5 text-text-secondary hover:bg-red-50 hover:text-red-700 flex items-center justify-center shadow-sm transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Center Question / Answer Content */}
              <div className="my-4 sm:my-8 text-center space-y-3 sm:space-y-4 px-1">
                <span
                  className="inline-block text-[11px] font-extrabold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-white/75"
                  style={{ color: theme.accent }}
                >
                  {flipped ? t(lang, 'fc.answer') : t(lang, 'fc.question')}
                </span>
                <p
                  className={`${
                    flipped ? 'text-[17.5px] sm:text-[18.5px] font-semibold' : 'text-[23px] sm:text-[26px] font-extrabold'
                  } leading-snug`}
                  style={{ color: theme.text }}
                >
                  {flipped ? current.back : current.front}
                </p>

                {!flipped && current.hint && showHint && (
                  <p className="text-[13px] font-semibold text-amber-dark bg-white/90 border border-amber-accent/50 inline-block px-3.5 py-2 rounded-2xl shadow-sm">
                    💡 {current.hint}
                  </p>
                )}
              </div>

              {/* Bottom Bar */}
              <div className="pt-3 border-t border-black/10 flex items-center justify-between text-[12px] font-bold">
                {!flipped && current.hint ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowHint((v) => !v);
                    }}
                    className="hover:underline"
                    style={{ color: theme.accent }}
                  >
                    {showHint ? t(lang, 'fc.hideHint') : t(lang, 'fc.showHint')}
                  </button>
                ) : (
                  <span style={{ color: theme.muted }} className="opacity-75">
                    {flipped ? t(lang, 'fc.answer') : t(lang, 'fc.question')}
                  </span>
                )}

                <span className="inline-flex items-center gap-1" style={{ color: theme.accent }}>
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{t(lang, 'fc.tapFlip')}</span>
                </span>

                <span className="tabular-nums" style={{ color: theme.muted }}>
                  {safeIdx + 1} / {filtered.length}
                </span>
              </div>
            </div>
          </div>

          {/* Centered Controls Under Vertical Card */}
          <div className="w-full max-w-[360px] space-y-3 pt-1">
            {/* Prev / Next */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setShowHint(false);
                  setIndex((i) => (i - 1 + filtered.length) % filtered.length);
                }}
                className="unnati-btn-secondary h-10 text-[13.5px]"
              >
                <ChevronLeft className="w-4 h-4" /> {t(lang, 'fc.prev')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setShowHint(false);
                  setIndex((i) => (i + 1) % filtered.length);
                }}
                className="unnati-btn-secondary h-10 text-[13.5px]"
              >
                {t(lang, 'fc.next')} <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Spaced repetition mastery buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => rateCard('practice')}
                className="h-10 px-2 rounded-[12px] bg-amber-soft border border-amber-accent/40 text-amber-dark font-bold text-[12px] hover:bg-amber-accent/35 transition-colors whitespace-nowrap"
              >
                {t(lang, 'fc.practice')}
              </button>
              <button
                type="button"
                onClick={() => rateCard('good')}
                className="h-10 px-2 rounded-[12px] bg-light-blue border border-[#BFD7FA] text-[#1E4E8C] font-bold text-[12px] hover:opacity-90 transition-opacity"
              >
                {t(lang, 'fc.good')}
              </button>
              <button
                type="button"
                onClick={() => rateCard('mastered')}
                className="h-10 px-2 rounded-[12px] bg-primary text-white font-bold text-[12px] hover:bg-primary-hover inline-flex items-center justify-center gap-1 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {t(lang, 'fc.masteredBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
