import React, { useState } from 'react';
import {
  Award,
  Flame,
  Target,
  BookCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Printer,
  Download,
} from 'lucide-react';
import { SUBJECT_CARDS, WEEKLY_STUDY_DATA } from '../data/unnatiData';
import { QUIZ_BANK } from '../services/aiService';

export function ProgressPage({ quizStats, readingProgress = {}, onQuizComplete }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'quiz'
  const [quizSubject, setQuizSubject] = useState('Science');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = QUIZ_BANK[quizSubject] || QUIZ_BANK.Science;
  const currentQ = questions[qIndex];
  const maxMin = Math.max(...WEEKLY_STUDY_DATA.map((d) => d.minutes));

  const accuracyPct =
    quizStats && quizStats.totalAnswered > 0
      ? Math.round((quizStats.totalCorrect / quizStats.totalAnswered) * 100)
      : 88;

  const startQuiz = (subject) => {
    setQuizSubject(subject);
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
    setActiveTab('quiz');
  };

  const handleSelectOption = (idx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === currentQ.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setFinished(true);
      onQuizComplete?.(quizSubject, score, questions.length);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-[12px] bg-surface border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-4 h-9 rounded-[9px] text-[13.5px] font-bold transition-colors ${
              activeTab === 'overview'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-secondary hover:text-primary'
            }`}
          >
            Progress Overview
          </button>
          <button
            type="button"
            onClick={() => startQuiz(quizSubject)}
            className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-[9px] text-[13.5px] font-bold transition-colors ${
              activeTab === 'quiz'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-secondary hover:text-primary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Practice Quiz</span>
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="unnati-btn-secondary h-10 px-4 text-[13px]"
            >
              <Printer className="w-4 h-4" />
              <span>Print Report</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const payload = {
                  platform: 'UNNATI',
                  exportedAt: new Date().toISOString(),
                  accuracyPercent: accuracyPct,
                  quizStats,
                  readingProgress,
                  weeklyStudyMinutes: WEEKLY_STUDY_DATA,
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `unnati-progress-report-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="unnati-btn-secondary h-10 px-4 text-[13px]"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => startQuiz('Science')}
              className="unnati-btn-primary h-10 px-5 text-[13.5px]"
            >
              <Target className="w-4 h-4" />
              <span>Take a Quick Quiz</span>
            </button>
          </div>
        )}
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* Top Highlights */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Study Time', value: '5h 40m', sub: 'This week', icon: BookCheck, bg: '#DDF2E7', color: '#176B50' },
              { label: 'Avg Quiz Accuracy', value: `${accuracyPct}%`, sub: `${quizStats?.quizzesCompleted ?? 3} quizzes completed`, icon: Target, bg: '#E8F1FF', color: '#1E4E8C' },
              { label: 'Active Streak', value: '7 Days', sub: 'Best: 12 days', icon: Flame, bg: '#FFEEDC', color: '#9A6300' },
              { label: 'Badges Earned', value: String(5 + Math.floor((quizStats?.quizzesCompleted ?? 3) / 2)), sub: 'Curious Mind', icon: Award, bg: '#F2EAFE', color: '#5B3A8C' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="unnati-card p-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: item.bg, color: item.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-[12.5px] font-medium text-text-secondary">{item.label}</p>
                  <p className="text-[24px] font-extrabold text-text-primary mt-0.5 tabular-nums">
                    {item.value}
                  </p>
                  <p className="text-[11.5px] font-semibold text-primary mt-1">{item.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Weekly Chart + Subject Mastery */}
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 unnati-card p-6">
              <h2 className="text-[18px] font-bold text-text-primary">Weekly Study Minutes</h2>
              <p className="text-[13px] text-text-secondary mt-0.5">
                Consistent daily reading builds stronger retention.
              </p>
              <div className="mt-8 h-52 flex items-end justify-between gap-3">
                {WEEKLY_STUDY_DATA.map((d) => {
                  const pct = Math.round((d.minutes / maxMin) * 100);
                  return (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11.5px] font-bold text-text-secondary tabular-nums">
                        {d.minutes}m
                      </span>
                      <div className="w-full max-w-[44px] h-full flex items-end">
                        <div
                          className="w-full rounded-t-[10px] bg-primary hover:bg-primary-hover transition-all"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[12px] font-semibold text-text-primary">{d.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 unnati-card p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-[18px] font-bold text-text-primary">Subject Mastery</h2>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  Chapter progress & instant quiz practice.
                </p>
                <div className="mt-6 space-y-5">
                  {SUBJECT_CARDS.map((s) => {
                    const livePct = readingProgress[s.bookId]?.progress ?? s.progress;
                    return (
                      <div key={s.id}>
                        <div className="flex items-center justify-between text-[13.5px] font-bold mb-1.5">
                          <span className="text-text-primary">{s.name}</span>
                          <div className="flex items-center gap-2.5">
                            <span style={{ color: s.accentColor }} className="tabular-nums">
                              {livePct}%
                            </span>
                            <button
                              type="button"
                              onClick={() => startQuiz(s.id)}
                              className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-light-green text-primary hover:bg-primary hover:text-white transition-colors"
                            >
                              Quiz
                            </button>
                          </div>
                        </div>
                        <div className="h-2.5 rounded-full bg-background overflow-hidden border border-border/60">
                          <div
                            className="h-full rounded-full animate-progress"
                            style={{ width: `${livePct}%`, backgroundColor: s.accentColor }}
                          />
                        </div>
                        <p className="text-[12px] text-text-secondary mt-1">
                          {s.chaptersCompleted} of {s.totalChapters} chapters completed
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Quiz History */}
          {quizStats?.history?.length > 0 && (
            <div className="unnati-card p-5 sm:p-6">
              <h3 className="text-[17px] font-bold text-text-primary mb-3.5">Recent Quiz Attempts</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {quizStats.history.slice(0, 6).map((h) => (
                  <div
                    key={h.id}
                    className="p-3.5 rounded-[12px] bg-background border border-border flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[13.5px] font-bold text-text-primary">{h.subject}</p>
                      <p className="text-[11.5px] text-text-secondary">{h.date}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-light-green text-primary text-[12.5px] font-extrabold tabular-nums">
                      {h.score}/{h.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Interactive Chapter Quiz Panel */
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {['Science', 'Mathematics', 'English'].map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => startQuiz(subj)}
                className={`px-4 h-9 rounded-full text-[13px] font-bold transition-colors ${
                  quizSubject === subj
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface border border-border text-text-secondary hover:text-primary'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {!finished ? (
            <div className="unnati-card p-6 sm:p-8 space-y-5 animate-fade-up">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-wider text-primary">
                  {quizSubject} • Class 8 Quiz
                </span>
                <span className="text-[12.5px] font-bold text-text-secondary tabular-nums">
                  Question {qIndex + 1} of {questions.length}
                </span>
              </div>

              <div className="h-2 rounded-full bg-background overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${((qIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h3 className="text-[19px] sm:text-[21px] font-bold text-text-primary leading-snug">
                {currentQ.question}
              </h3>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isPicked = selectedOpt === idx;
                  const isCorrect = idx === currentQ.answer;
                  let style = 'bg-surface border-border hover:border-primary/60 text-text-primary';
                  if (selectedOpt !== null) {
                    if (isCorrect) style = 'bg-light-green border-primary text-on-light-green font-bold';
                    else if (isPicked) style = 'bg-red-50 border-red-400 text-red-800';
                    else style = 'bg-background border-border text-text-secondary opacity-70';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full p-4 rounded-[12px] border text-left flex items-center justify-between gap-3 text-[14.5px] transition-all ${style}`}
                    >
                      <span>{opt}</span>
                      {selectedOpt !== null && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                      )}
                      {selectedOpt !== null && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="p-4 rounded-[12px] bg-light-green/55 border border-primary/25 space-y-1 animate-fade-up">
                  <p className="text-[13px] font-bold text-primary">
                    {selectedOpt === currentQ.answer ? 'Spot on! 🎉' : 'Good try — here’s why:'}
                  </p>
                  <p className="text-[13.5px] text-text-primary leading-relaxed">
                    {currentQ.explanation}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-[13px] font-semibold text-text-secondary tabular-nums">
                  Score: {score} / {questions.length}
                </span>
                <button
                  type="button"
                  disabled={selectedOpt === null}
                  onClick={handleNext}
                  className="unnati-btn-primary h-10 px-6 text-[13.5px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>{qIndex + 1 < questions.length ? 'Next Question' : 'Finish Quiz'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="unnati-card p-8 sm:p-10 text-center space-y-4 animate-fade-up">
              <div className="w-16 h-16 rounded-2xl bg-amber-soft text-amber-dark flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-[26px] font-extrabold text-text-primary">
                {score === questions.length
                  ? 'Perfect Score!'
                  : score >= questions.length / 2
                  ? 'Great Effort!'
                  : 'Keep Practising!'}
              </h3>
              <p className="text-[16px] font-bold text-primary tabular-nums">
                You scored {score} out of {questions.length} in {quizSubject}
              </p>
              <p className="text-[13.5px] text-text-secondary max-w-sm mx-auto">
                Your accuracy stats on the Dashboard and My Progress have been updated automatically.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startQuiz(quizSubject)}
                  className="unnati-btn-secondary h-10 px-5 text-[13.5px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="unnati-btn-primary h-10 px-6 text-[13.5px]"
                >
                  <span>View Progress</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
