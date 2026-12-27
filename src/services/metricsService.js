// Pure-JS Event-Driven Learning Intelligence Engine (Phase 11)
// Computes ALL student progress metrics strictly from real recorded events.
// Zero fabricated baseline numbers — zero browser dependencies (unit-testable in Node).

const CHAPTER_COMPLETION_THRESHOLD = 0.8;
const MIN_PAGE_ACTIVE_SECONDS = 10;

export function toLocalDateKey(timestamp = Date.now()) {
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getLast7DaysKeys(now = Date.now()) {
  const days = [];
  const labelFmt = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - i);
    days.push({
      dateKey: toLocalDateKey(dt.getTime()),
      day: labelFmt[dt.getDay()],
      minutes: 0,
    });
  }
  return days;
}

export function computeLearningMetrics({
  readingEvents = [],
  quizStats = { totalAnswered: 0, totalCorrect: 0, quizzesCompleted: 0, history: [] },
  focusSessions = { totalMinutes: 0, sessions: [] },
  flashcards = [],
  catalogue = [],
  now = Date.now(),
} = {}) {
  // 1. Unique pages studied (deduplicated by bookId + pdfPage) & active time per book/page
  const pageSeconds = new Map();
  const daySeconds = new Map();
  const qualifyingDays = new Set();
  let totalReadingSeconds = 0;

  for (const ev of readingEvents) {
    const secs = Math.max(0, Number(ev.activeSeconds || 0));
    if (!ev.bookId || !ev.pdfPage || secs <= 0) continue;
    const key = `${ev.bookId}:${ev.pdfPage}`;
    pageSeconds.set(key, (pageSeconds.get(key) || 0) + secs);
    totalReadingSeconds += secs;

    const dKey = ev.dateKey || toLocalDateKey(ev.timestamp || now);
    daySeconds.set(dKey, (daySeconds.get(dKey) || 0) + secs);
    if (daySeconds.get(dKey) >= 60) {
      qualifyingDays.add(dKey);
    }
  }

  // Unique pages meeting the minimum active reading threshold
  const studiedByBook = new Map();
  for (const [key, secs] of pageSeconds.entries()) {
    if (secs >= MIN_PAGE_ACTIVE_SECONDS) {
      const [bookId, pageStr] = key.split(':');
      if (!studiedByBook.has(bookId)) studiedByBook.set(bookId, new Set());
      studiedByBook.get(bookId).add(Number(pageStr));
    }
  }

  let pagesStudied = 0;
  for (const set of studiedByBook.values()) pagesStudied += set.size;

  // 2. Focus sessions (Pomodoro)
  const focusList = Array.isArray(focusSessions?.sessions) ? focusSessions.sessions : [];
  let focusMinutesTotal = Number(focusSessions?.totalMinutes || 0);
  if (focusList.length > 0) {
    focusMinutesTotal = focusList.reduce((s, f) => s + (Number(f.minutes) || 0), 0);
    for (const f of focusList) {
      const dKey = f.dateKey || toLocalDateKey(f.timestamp || now);
      daySeconds.set(dKey, (daySeconds.get(dKey) || 0) + (Number(f.minutes) || 0) * 60);
      qualifyingDays.add(dKey);
    }
  }

  // 3. Quiz accuracy & qualifying days
  const totalAnswered = Number(quizStats?.totalAnswered || 0);
  const totalCorrect = Number(quizStats?.totalCorrect || 0);
  const quizzesCompleted = Number(quizStats?.quizzesCompleted || 0);
  const quizAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

  for (const h of quizStats?.history || []) {
    if (h.timestamp) qualifyingDays.add(toLocalDateKey(h.timestamp));
  }

  // 4. Chapters completed (real >=80% unique content pages read)
  let chaptersCompleted = 0;
  const bookStats = {};
  for (const book of catalogue) {
    if (!Array.isArray(book.chapters) || book.chapters.length === 0) continue;
    const visited = studiedByBook.get(book.id) || new Set();
    let doneCount = 0;
    let totalContentPages = 0;
    let visitedContentPages = 0;

    for (const ch of book.chapters) {
      const span = Math.max(1, ch.pdfEnd - ch.pdfStart + 1);
      totalContentPages += span;
      let hit = 0;
      for (let p = ch.pdfStart; p <= ch.pdfEnd; p++) {
        if (visited.has(p)) hit += 1;
      }
      visitedContentPages += hit;
      if (hit / span >= CHAPTER_COMPLETION_THRESHOLD) doneCount += 1;
    }

    chaptersCompleted += doneCount;
    bookStats[book.id] = {
      completedChapters: doneCount,
      totalChapters: book.chapters.length,
      visitedContentPages,
      totalContentPages,
      readingPct: totalContentPages > 0 ? Math.round((visitedContentPages / totalContentPages) * 100) : 0,
    };
  }

  // 5. Learning streak (consecutive calendar days ending today or yesterday)
  let streak = 0;
  const cursor = new Date(now);
  const todayKey = toLocalDateKey(cursor.getTime());
  if (!qualifyingDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (qualifyingDays.has(toLocalDateKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // 6. Weekly active study minutes (real 7-day data)
  const weeklyMinutes = getLast7DaysKeys(now).map((entry) => ({
    day: entry.day,
    dateKey: entry.dateKey,
    minutes: Math.round((daySeconds.get(entry.dateKey) || 0) / 60),
  }));

  // 7. Total active study minutes
  const totalStudyMinutes = Math.round(totalReadingSeconds / 60) + Math.round(focusMinutesTotal);

  // 8. Earned badges (strictly milestone-based, zero fake defaults)
  const earnedBadges = [];
  if (pagesStudied >= 1) earnedBadges.push('First Page Read');
  if (pagesStudied >= 20) earnedBadges.push('Dedicated Reader');
  if (chaptersCompleted >= 1) earnedBadges.push('Chapter Finisher');
  if (quizzesCompleted >= 1) earnedBadges.push('Quiz Starter');
  if (quizAccuracy !== null && quizAccuracy >= 80 && totalAnswered >= 8) earnedBadges.push('Sharp Scholar');
  if (streak >= 3) earnedBadges.push('3-Day Streak');
  if (flashcards.filter((f) => f.status === 'mastered').length >= 3) earnedBadges.push('Memory Master');

  // 9. Subject mastery (derived from real reading % + quiz history + flashcard mastery)
  const subjectMastery = ['Science', 'Mathematics', 'English'].map((subject) => {
    const book = catalogue.find((b) => b.subject === subject && b.verificationStatus === 'verified-local');
    const bStat = book ? bookStats[book.id] : null;
    const readPct = bStat?.readingPct ?? 0;

    const sQuizzes = (quizStats?.history || []).filter((h) => h.subject === subject);
    const qAttempt = sQuizzes.reduce((s, h) => s + (Number(h.total) || 0), 0);
    const qCorrect = sQuizzes.reduce((s, h) => s + (Number(h.score) || 0), 0);
    const qPct = qAttempt > 0 ? Math.round((qCorrect / qAttempt) * 100) : null;

    const sCards = flashcards.filter((f) => f.subject === subject);
    const cPct =
      sCards.length > 0
        ? Math.round((sCards.filter((f) => f.status === 'mastered').length / sCards.length) * 100)
        : null;

    const signals = [readPct > 0 || bStat ? readPct : null, qPct, cPct].filter((v) => v !== null);
    const masteryPct = signals.length > 0 ? Math.round(signals.reduce((a, b) => a + b, 0) / signals.length) : 0;

    return {
      subject,
      masteryPct,
      readingPct: readPct,
      quizPct: qPct,
      completedChapters: bStat?.completedChapters ?? 0,
      totalChapters: bStat?.totalChapters ?? 0,
      hasData: readPct > 0 || qPct !== null || (sCards.length > 0 && sCards.some((f) => f.status === 'mastered')),
    };
  });

  return {
    pagesStudied,
    chaptersCompleted,
    quizAccuracy,
    quizzesCompleted,
    totalAnswered,
    totalCorrect,
    streak,
    totalStudyMinutes,
    weeklyMinutes,
    earnedBadges,
    bookStats,
    subjectMastery,
  };
}
