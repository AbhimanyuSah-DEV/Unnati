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

const DEFAULT_FLASHCARDS = [
  {
    id: 'fc-1',
    subject: 'Science',
    front: 'What is electrical resistance?',
    back: 'The opposition offered by a conductor to the flow of electric current through it. Thin nichrome wires have high resistance and produce heat.',
    hint: 'Think of a narrow, bumpy road for electrons.',
    status: 'mastered',
  },
  {
    id: 'fc-2',
    subject: 'Science',
    front: 'State the formula and SI unit of electric current.',
    back: 'I = Q / t (Charge ÷ Time). The SI unit of electric current is the Ampere (A).',
    hint: 'Named after André-Marie Ampère.',
    status: 'practice',
  },
  {
    id: 'fc-3',
    subject: 'Science',
    front: 'In a dry cell, which material acts as the positive terminal?',
    back: 'The central graphite rod acts as the positive terminal, while the outer zinc container is the negative terminal.',
    hint: 'Look at the black rod in the middle.',
    status: 'good',
  },
  {
    id: 'fc-4',
    subject: 'Mathematics',
    front: 'How do you solve a linear equation like 2x + 3 = 11?',
    back: 'Perform the same inverse operation on both sides: subtract 3 → 2x = 8, then divide by 2 → x = 4.',
    hint: 'Keep the weighing scale balanced.',
    status: 'mastered',
  },
  {
    id: 'fc-5',
    subject: 'Mathematics',
    front: 'What is the cube root of 125?',
    back: '∛125 = 5 because 5 × 5 × 5 = 125.',
    hint: 'Think of a number multiplied by itself 3 times.',
    status: 'practice',
  },
  {
    id: 'fc-6',
    subject: 'English',
    front: 'What is personification?',
    back: 'Giving human qualities or actions to non-human things. Example: “The wind whispered softly through the trees.”',
    hint: 'Notice the word “person” inside the term.',
    status: 'good',
  },
];

const SUBJECT_STYLES = {
  Science: { bg: '#DDF2E7', color: '#176B50' },
  Mathematics: { bg: '#E8F1FF', color: '#1E4E8C' },
  English: { bg: '#F2EAFE', color: '#5B3A8C' },
};

const STATUS_BADGE = {
  practice: { label: 'Needs Practice', bg: '#FFEEDC', color: '#6B4200' },
  good: { label: 'Good', bg: '#E8F1FF', color: '#1E4E8C' },
  mastered: { label: 'Mastered', bg: '#DDF2E7', color: '#176B50' },
};

export function FlashcardsPage({ user, onActivity }) {
  const [cards, setCards] = useState(() => loadJSON(STORAGE_KEYS.flashcards, DEFAULT_FLASHCARDS));
  const [filter, setFilter] = useState('All'); // All | Science | Mathematics | English | practice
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
            {masteredCount} Mastered
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-soft text-amber-dark text-[12.5px] font-bold">
            {practiceCount} Needs Practice
          </span>
          <span className="px-3 py-1.5 rounded-full bg-surface border border-border text-text-secondary text-[12.5px] font-semibold">
            {cards.length} Total Cards
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="unnati-btn-primary h-10 px-4 text-[13.5px]"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : 'New Flashcard'}</span>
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
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'All', label: 'All Cards' },
          { id: 'practice', label: 'Needs Practice' },
          { id: 'Science', label: 'Science' },
          { id: 'Mathematics', label: 'Mathematics' },
          { id: 'English', label: 'English' },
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

      {/* Main Interactive Flip Card */}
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
        <div className="space-y-4">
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
            className={`unnati-card min-h-[290px] sm:min-h-[320px] p-6 sm:p-10 flex flex-col justify-between cursor-pointer select-none transition-all duration-200 border-2 ${
              flipped ? 'bg-light-green/35 border-primary/35' : 'bg-surface border-border hover:border-primary/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="text-[11.5px] font-bold px-2.5 py-1 rounded-full"
                  style={SUBJECT_STYLES[current.subject] || SUBJECT_STYLES.Science}
                >
                  {current.subject}
                </span>
                <span
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                  style={STATUS_BADGE[current.status] || STATUS_BADGE.good}
                >
                  {STATUS_BADGE[current.status]?.label || 'Good'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(flipped ? current.back : current.front, user.language);
                  }}
                  aria-label="Read card aloud"
                  className="w-8 h-8 rounded-lg border border-border bg-surface text-primary hover:bg-light-green flex items-center justify-center"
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
                  className="w-8 h-8 rounded-lg border border-border bg-surface text-text-secondary hover:bg-red-50 hover:text-red-700 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="my-8 text-center space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                {flipped ? 'Answer' : 'Question'}
              </span>
              <p className="text-[20px] sm:text-[25px] font-bold text-text-primary leading-snug max-w-xl mx-auto">
                {flipped ? current.back : current.front}
              </p>
              {!flipped && current.hint && showHint && (
                <p className="text-[13.5px] font-medium text-amber-dark bg-amber-soft inline-block px-3.5 py-1.5 rounded-full">
                  Hint: {current.hint}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-[12.5px] text-text-secondary font-semibold">
              {!flipped && current.hint ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHint((v) => !v);
                  }}
                  className="text-primary hover:underline"
                >
                  {showHint ? 'Hide hint' : 'Show hint'}
                </button>
              ) : (
                <span />
              )}
              <span className="inline-flex items-center gap-1.5 text-primary">
                <RotateCw className="w-3.5 h-3.5" />
                <span>Tap card to flip</span>
              </span>
              <span className="tabular-nums">
                {safeIdx + 1} / {filtered.length}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setShowHint(false);
                  setIndex((i) => (i - 1 + filtered.length) % filtered.length);
                }}
                className="unnati-btn-secondary h-10 px-4 text-[13px]"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setShowHint(false);
                  setIndex((i) => (i + 1) % filtered.length);
                }}
                className="unnati-btn-secondary h-10 px-4 text-[13px]"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Spaced repetition mastery buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => rateCard('practice')}
                className="h-10 px-3.5 rounded-[12px] bg-amber-soft text-amber-dark font-bold text-[12.5px] hover:bg-amber-accent/40 transition-colors"
              >
                Needs Practice
              </button>
              <button
                type="button"
                onClick={() => rateCard('good')}
                className="h-10 px-3.5 rounded-[12px] bg-light-blue text-[#1E4E8C] font-bold text-[12.5px] hover:opacity-90 transition-opacity"
              >
                Good
              </button>
              <button
                type="button"
                onClick={() => rateCard('mastered')}
                className="h-10 px-3.5 rounded-[12px] bg-primary text-white font-bold text-[12.5px] hover:bg-primary-hover inline-flex items-center gap-1 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
