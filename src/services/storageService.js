// Centralized localStorage persistence helpers for UNNATI

export const STORAGE_KEYS = {
  profile: 'unnati_student_profile_v1',
  tasks: 'unnati_study_tasks_v1',
  chats: 'unnati_ai_chats_v1',
  progress: 'unnati_reading_progress_v1',
  quizStats: 'unnati_quiz_stats_v1',
  bookmarksPrefix: 'unnati_bookmarks_',
};

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or privacy-mode storage errors
  }
}

export function loadBookmarks(bookId, fallback = [28, 24]) {
  return loadJSON(`${STORAGE_KEYS.bookmarksPrefix}${bookId}`, fallback);
}

export function saveBookmarks(bookId, pages) {
  saveJSON(`${STORAGE_KEYS.bookmarksPrefix}${bookId}`, pages);
}

export function loadReadingProgress(defaults = {}) {
  return loadJSON(STORAGE_KEYS.progress, defaults);
}

export function saveBookProgress(bookId, page, totalPages = 45) {
  const all = loadReadingProgress({});
  const pct = Math.max(5, Math.min(100, Math.round((page / Math.max(1, totalPages)) * 100)));
  const updated = {
    ...all,
    [bookId]: { page, totalPages, progress: pct, updatedAt: Date.now() },
  };
  saveJSON(STORAGE_KEYS.progress, updated);
  return updated;
}

export function loadQuizStats() {
  return loadJSON(STORAGE_KEYS.quizStats, {
    totalAnswered: 25,
    totalCorrect: 22,
    quizzesCompleted: 3,
    history: [
      { id: 'q-init-1', subject: 'Science', score: 9, total: 10, date: 'Yesterday' },
      { id: 'q-init-2', subject: 'English', score: 8, total: 10, date: '2 days ago' },
      { id: 'q-init-3', subject: 'Mathematics', score: 5, total: 5, date: '3 days ago' },
    ],
  });
}

export function recordQuizResult(subject, score, total) {
  const current = loadQuizStats();
  const updated = {
    totalAnswered: current.totalAnswered + total,
    totalCorrect: current.totalCorrect + score,
    quizzesCompleted: current.quizzesCompleted + 1,
    history: [
      { id: `q-${Date.now()}`, subject, score, total, date: 'Just now' },
      ...current.history.slice(0, 9),
    ],
  };
  saveJSON(STORAGE_KEYS.quizStats, updated);
  return updated;
}
