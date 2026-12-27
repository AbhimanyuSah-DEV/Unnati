// Centralized localStorage persistence helpers for UNNATI

export const STORAGE_KEYS = {
  profile: 'unnati_student_profile_v1',
  tasks: 'unnati_study_tasks_v1',
  chats: 'unnati_ai_chats_v1',
  progress: 'unnati_reading_progress_v1',
  quizStats: 'unnati_quiz_stats_v1',
  bookmarksPrefix: 'unnati_bookmarks_',
  geminiKey: 'unnati_gemini_api_key_v1',
  flashcards: 'unnati_flashcards_v1',
  activity: 'unnati_recent_activity_v1',
  focusMinutes: 'unnati_focus_minutes_v1',
};

export function getGeminiApiKey() {
  try {
    const envKey = import.meta?.env?.VITE_GEMINI_API_KEY;
    if (envKey && envKey.trim()) return envKey.trim();
    const stored = localStorage.getItem(STORAGE_KEYS.geminiKey);
    return stored ? stored.trim() : '';
  } catch {
    return '';
  }
}

export function setGeminiApiKey(key) {
  try {
    if (!key || !key.trim()) localStorage.removeItem(STORAGE_KEYS.geminiKey);
    else localStorage.setItem(STORAGE_KEYS.geminiKey, key.trim());
  } catch {
    // ignore storage errors
  }
}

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

export function loadActivity(fallback = []) {
  return loadJSON(STORAGE_KEYS.activity, fallback);
}

export function logActivity(title, subtitle, subject = 'Science', fallback = []) {
  const colorMap = {
    Science: { color: '#176B50', bg: '#DDF2E7' },
    Mathematics: { color: '#1E4E8C', bg: '#E8F1FF' },
    English: { color: '#5B3A8C', bg: '#F2EAFE' },
    Focus: { color: '#9A6300', bg: '#FFEEDC' },
  };
  const style = colorMap[subject] || colorMap.Science;
  const current = loadActivity(fallback);
  const updated = [
    {
      id: `act-${Date.now()}`,
      title,
      subtitle,
      time: 'Just now',
      color: style.color,
      bg: style.bg,
    },
    ...current.slice(0, 7),
  ];
  saveJSON(STORAGE_KEYS.activity, updated);
  return updated;
}

export function loadFocusStats() {
  return loadJSON(STORAGE_KEYS.focusMinutes, {
    totalMinutes: 340,
    sessionsCompleted: 6,
  });
}

export function recordFocusSession(minutes) {
  const cur = loadFocusStats();
  const updated = {
    totalMinutes: cur.totalMinutes + minutes,
    sessionsCompleted: cur.sessionsCompleted + 1,
  };
  saveJSON(STORAGE_KEYS.focusMinutes, updated);
  return updated;
}
