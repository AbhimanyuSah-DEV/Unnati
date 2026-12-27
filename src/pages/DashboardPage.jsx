import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Sparkles,
  FlaskConical,
  Calculator,
  BookOpenText,
  FileText,
  CheckCircle2,
  Target,
  Flame,
  Clock,
  ChevronRight,
  Check,
  Mic,
} from 'lucide-react';
import { BookCover } from '../components/BookCover';
import { SUBJECT_CARDS, LANGUAGES } from '../data/unnatiData';
import { OFFICIAL_CATALOGUE, getChapterForPdfPage, formatPageBadge } from '../data/catalogue';
import { t } from '../i18n/translations';

const SUBJECT_ICONS = {
  Science: FlaskConical,
  Mathematics: Calculator,
  English: BookOpenText,
};

export function DashboardPage({
  user,
  tasks,
  activity = [],
  metrics,
  readingProgress = {},
  quizStats,
  onToggleTask,
  onOpenReader,
  onOpenLibrary,
  onOpenTutor,
  onOpenVoice,
  onOpenPlanner,
  onOpenQuiz,
}) {
  const activityFeed = Array.isArray(activity) ? activity : [];
  const sciBook = OFFICIAL_CATALOGUE.find((b) => b.id === 'sci-8');
  const sciProgress = readingProgress['sci-8'];
  const continuePage = sciProgress?.page ?? sciBook?.lastVisitedPage ?? 11;
  const continueTotal = sciBook?.pdfPageCount ?? 148;
  const continuePct = metrics?.bookStats?.['sci-8']?.readingPct ?? 0;
  const activeChapter = getChapterForPdfPage(sciBook, continuePage);
  const continueChapterTitle = activeChapter?.title || 'Front Matter & Contents';
  const continueBadge = formatPageBadge(sciBook, continuePage);

  const pagesStudied = metrics?.pagesStudied ?? 0;
  const chaptersCompleted = metrics?.chaptersCompleted ?? 0;
  const accuracyPct = metrics?.quizAccuracy ?? null;
  const quizzesDone = metrics?.quizzesCompleted ?? quizStats?.quizzesCompleted ?? 0;
  const streakDays = metrics?.streak ?? 0;

  const lang = user.language;
  const stats = [
    {
      label: t(lang, 'dash.statPages'),
      value: String(pagesStudied),
      hint: pagesStudied > 0 ? t(lang, 'dash.statPagesHint') : t(lang, 'dash.statPagesEmpty'),
      icon: FileText,
      color: '#176B50',
      bg: '#DDF2E7',
    },
    {
      label: t(lang, 'dash.statChapters'),
      value: String(chaptersCompleted),
      hint: chaptersCompleted > 0 ? t(lang, 'dash.statChaptersHint') : t(lang, 'dash.statChaptersEmpty'),
      icon: CheckCircle2,
      color: '#1E4E8C',
      bg: '#E8F1FF',
    },
    {
      label: t(lang, 'dash.statQuiz'),
      value: accuracyPct !== null ? `${accuracyPct}%` : '—',
      hint: quizzesDone > 0 ? `${quizzesDone} ${quizzesDone === 1 ? 'quiz' : 'quizzes'}` : t(lang, 'dash.statQuizEmpty'),
      icon: Target,
      color: '#5B3A8C',
      bg: '#F2EAFE',
      isQuiz: true,
    },
    {
      label: t(lang, 'dash.statStreak'),
      value: `${streakDays} ${streakDays === 1 ? t(lang, 'dash.day') : t(lang, 'dash.days')}`,
      hint: streakDays > 0 ? t(lang, 'dash.statStreakHint') : t(lang, 'dash.statStreakEmpty'),
      icon: Flame,
      color: '#9A6300',
      bg: '#FFEEDC',
    },
  ];

  return (
    <div className="space-y-6 lg:space-y-7 animate-fade-up">
      {/* Section A — Continue Learning (Most Prominent Card) */}
      <section data-tour="continue" className="unnati-card p-5 sm:p-6 lg:p-7 bg-gradient-to-br from-white via-white to-light-green/35 border-primary/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
            <BookCover
              subject="Science"
              title="General Science"
              standard={user.standard}
              medium="English"
              coverImage={sciBook?.coverImage}
              compact
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-green text-primary text-[11.5px] font-bold">
                  {t(lang, 'dash.continueLearning')}
                </span>
                <span className="text-[12px] font-semibold text-text-secondary">
                  {t(lang, 'subj.Science')} • Balbharati
                </span>
              </div>
              <h2 className="mt-2 text-[22px] sm:text-[26px] font-extrabold text-text-primary leading-tight">
                {continueChapterTitle}
              </h2>
              <p className="text-[13.5px] text-text-secondary mt-0.5">
                {sciBook?.title || 'General Science'} — {user.standard} • {continueBadge} / {continueTotal}
              </p>

              {/* Progress Bar */}
              <div className="mt-4 max-w-md">
                <div className="flex items-center justify-between text-[12px] font-bold mb-1.5">
                  <span className="text-primary">{t(lang, 'dash.pagesStudiedPct', { pct: continuePct })}</span>
                  <span className="text-text-secondary tabular-nums">PDF {continuePage} / {continueTotal}</span>
                </div>
                <div className="h-2.5 rounded-full bg-border overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary animate-progress"
                    style={{ width: `${continuePct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={() => onOpenReader('sci-8', continuePage)}
              className="unnati-btn-primary h-11 px-5 text-[14px] w-full sm:flex-1 md:flex-none whitespace-nowrap"
            >
              <span>{t(lang, 'dash.continueReading')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenVoice}
              className="unnati-btn-secondary h-10 px-4 text-[13px] w-full sm:flex-1 md:flex-none whitespace-nowrap"
            >
              <Mic className="w-4 h-4" />
              <span>{t(lang, 'dash.askByVoice')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Section B — My Subjects */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-[19px] sm:text-[21px] font-bold text-text-primary">{t(lang, 'dash.mySubjects')}</h2>
            <p className="text-[13px] text-text-secondary">
              {user.board} • {user.standard}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenLibrary('All')}
            className="text-[13.5px] font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            {t(lang, 'dash.viewAllTextbooks')} <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div data-tour="subjects" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBJECT_CARDS.map((subj) => {
            const Icon = SUBJECT_ICONS[subj.id];
            const m = metrics?.subjectMastery?.find((x) => x.subject === subj.id);
            const realPct = m?.readingPct ?? 0;
            const realDone = m?.completedChapters ?? 0;
            const realTotal = m?.totalChapters || subj.totalChapters;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onOpenLibrary(subj.id)}
                className="text-left rounded-[16px] p-5 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover group"
                style={{ backgroundColor: subj.bg, borderColor: subj.border }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-12 h-12 rounded-[14px] flex items-center justify-center"
                    style={{ backgroundColor: subj.iconBg, color: subj.iconColor }}
                  >
                    <Icon className="w-6 h-6" strokeWidth={2} />
                  </div>
                  <span
                    className="text-[12px] font-extrabold px-2.5 py-1 rounded-full bg-white/80 tabular-nums"
                    style={{ color: subj.accentColor }}
                  >
                    {realPct}%
                  </span>
                </div>

                <h3 className="mt-4 text-[18px] font-bold text-text-primary group-hover:text-primary transition-colors">
                  {t(lang, `subj.${subj.id}`)}
                </h3>
                <p className="text-[12.5px] text-text-secondary mt-0.5">{t(lang, `subj.${subj.id}.desc`)}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[12px] font-semibold text-text-secondary mb-1.5">
                    <span>
                      {t(lang, 'dash.chaptersCount', { done: realDone, total: realTotal })}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold" style={{ color: subj.accentColor }}>
                      {t(lang, 'dash.open')} <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/80 overflow-hidden">
                    <div
                      className="h-full rounded-full animate-progress"
                      style={{ width: `${realPct}%`, backgroundColor: subj.accentColor }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section C — Quick Access */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="unnati-card unnati-card-hover p-5 sm:p-6 flex items-center justify-between gap-4 bg-gradient-to-r from-primary to-[#1F8262] text-white border-transparent">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-light-green">
              {t(lang, 'nav.tutor')}
            </span>
            <h3 className="mt-1 text-[18px] font-bold">{t(lang, 'dash.aiCardTitle')}</h3>
            <p className="text-[13px] text-white/80 mt-1">
              {t(lang, 'dash.aiCardSub', {
                lang: LANGUAGES.find((l) => l.code === user.language)?.native || user.language,
              })}
            </p>
            <button
              type="button"
              onClick={onOpenTutor}
              className="mt-4 inline-flex items-center gap-2 px-4 h-10 rounded-[10px] bg-white text-primary font-bold text-[13.5px] hover:bg-light-green transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t(lang, 'dash.askAi')}</span>
            </button>
          </div>
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/15 items-center justify-center shrink-0">
            <Sparkles className="w-8 h-8 text-amber-accent" />
          </div>
        </div>

        <div className="unnati-card unnati-card-hover p-5 sm:p-6 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              {t(lang, 'nav.library')}
            </span>
            <h3 className="mt-1 text-[18px] font-bold text-text-primary">
              {t(lang, 'dash.libCardTitle')}
            </h3>
            <p className="text-[13px] text-text-secondary mt-1">
              {t(lang, 'dash.libCardSub', { std: user.standard })}
            </p>
            <button
              type="button"
              onClick={() => onOpenLibrary('All')}
              className="mt-4 unnati-btn-secondary h-10 px-4 text-[13.5px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t(lang, 'dash.openLibrary')}</span>
            </button>
          </div>
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-light-green items-center justify-center shrink-0">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
        </div>
      </section>

      {/* Section D — Learning Activity (4 compact stat cards) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          const isQuiz = Boolean(st.isQuiz);
          return (
            <button
              key={st.label}
              type="button"
              onClick={isQuiz ? onOpenQuiz : undefined}
              className={`unnati-card p-4 sm:p-5 flex items-center gap-3.5 text-left ${
                isQuiz ? 'unnati-card-hover cursor-pointer' : 'cursor-default'
              }`}
            >
              <div
                className="w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: st.bg, color: st.color }}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-text-secondary truncate">{st.label}</p>
                <p className="text-[20px] sm:text-[22px] font-extrabold text-text-primary leading-tight tabular-nums">
                  {st.value}
                </p>
                <p className="text-[11px] font-semibold text-primary mt-0.5 truncate">{st.hint}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Section E & F — Recent Activity + Study Planner Preview */}
      <section className="grid lg:grid-cols-12 gap-5">
        {/* Recent Activity */}
        <div className="lg:col-span-6 unnati-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[18px] font-bold text-text-primary">{t(lang, 'dash.recentActivity')}</h3>
            <span className="text-[12px] font-semibold text-text-secondary">{t(lang, 'dash.recordedLive')}</span>
          </div>
          {activityFeed.length === 0 ? (
            <div className="py-10 text-center space-y-2 rounded-[12px] bg-background border border-dashed border-border">
              <p className="text-[14px] font-bold text-text-primary">{t(lang, 'dash.noActivityTitle')}</p>
              <p className="text-[12.5px] text-text-secondary max-w-xs mx-auto">
                {t(lang, 'dash.noActivitySub')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activityFeed.slice(0, 5).map((act, idx) => (
                <div key={act.id} className="flex items-start gap-3.5 relative">
                  {idx !== Math.min(activityFeed.length, 5) - 1 && (
                    <div className="absolute left-[15px] top-8 bottom-[-16px] w-[1.5px] bg-border" />
                  )}
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 text-[12px] font-bold"
                    style={{ backgroundColor: act.bg, color: act.color }}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[14px] font-semibold text-text-primary truncate">{act.title}</p>
                      <span className="text-[11.5px] text-text-secondary shrink-0">{act.time}</span>
                    </div>
                    <p className="text-[12.5px] text-text-secondary mt-0.5">{act.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Study Planner Preview */}
        <div className="lg:col-span-6 unnati-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-bold text-text-primary">{t(lang, 'dash.todaysTasks')}</h3>
              <button
                type="button"
                onClick={onOpenPlanner}
                className="text-[13px] font-semibold text-primary hover:underline"
              >
                {t(lang, 'dash.viewFullPlanner')}
              </button>
            </div>
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className={`flex items-center gap-3 p-3 rounded-[12px] border cursor-pointer transition-all ${
                    task.done
                      ? 'bg-background/70 border-border/70 opacity-75'
                      : 'bg-surface border-border hover:border-primary/40'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      task.done
                        ? 'bg-primary border-primary text-white'
                        : 'border-border bg-white'
                    }`}
                  >
                    {task.done && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[13.5px] font-semibold truncate ${
                        task.done ? 'line-through text-text-secondary' : 'text-text-primary'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className="text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: task.bg, color: task.color }}
                      >
                        {task.subject}
                      </span>
                      <span className="text-[11.5px] text-text-secondary inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {task.deadline}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
