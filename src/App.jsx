import React, { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthOnboardingPage } from './pages/AuthOnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LibraryPage } from './pages/LibraryPage';
import { ReaderPage } from './pages/ReaderPage';
import { AiTutorPage } from './pages/AiTutorPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { ProgressPage } from './pages/ProgressPage';
import { PlannerPage } from './pages/PlannerPage';
import { ProfilePage } from './pages/ProfilePage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { DEFAULT_USER, INITIAL_TASKS, TEXTBOOKS, RECENT_ACTIVITY } from './data/unnatiData';
import {
  STORAGE_KEYS,
  loadJSON,
  saveJSON,
  loadReadingProgress,
  saveBookProgress,
  loadQuizStats,
  recordQuizResult,
  loadActivity,
  logActivity,
} from './services/storageService';
import { stopSpeaking } from './services/voiceService';

const VALID_ROUTES = [
  'landing',
  'login',
  'register',
  'dashboard',
  'library',
  'reader',
  'tutor',
  'voice',
  'flashcards',
  'progress',
  'planner',
  'profile',
];

function parseHashRoute() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'landing', bookId: 'sci-8', page: 28, subject: 'All' };
  const parts = raw.split('/');
  const route = VALID_ROUTES.includes(parts[0]) ? parts[0] : 'landing';
  if (route === 'reader') {
    const bookId = TEXTBOOKS.some((b) => b.id === parts[1]) ? parts[1] : 'sci-8';
    const page = Number(parts[2]) > 0 ? Number(parts[2]) : 28;
    return { route: 'reader', bookId, page, subject: 'All' };
  }
  if (route === 'library' && parts[1]) {
    return { route: 'library', bookId: 'sci-8', page: 28, subject: decodeURIComponent(parts[1]) };
  }
  return { route, bookId: 'sci-8', page: 28, subject: 'All' };
}

function buildHash(route, opts = {}) {
  if (route === 'reader') return `#reader/${opts.bookId || 'sci-8'}/${opts.page || 28}`;
  if (route === 'library' && opts.subject && opts.subject !== 'All') {
    return `#library/${encodeURIComponent(opts.subject)}`;
  }
  return `#${route}`;
}

export default function App() {
  const initialHash = parseHashRoute();

  const [user, setUser] = useState(() => loadJSON(STORAGE_KEYS.profile, DEFAULT_USER));
  const [route, setRoute] = useState(initialHash.route);
  const [librarySubject, setLibrarySubject] = useState(initialHash.subject || 'All');
  const [librarySearch, setLibrarySearch] = useState('');
  const [readerState, setReaderState] = useState({
    bookId: initialHash.bookId || 'sci-8',
    page: initialHash.page || 28,
  });
  const [tasks, setTasks] = useState(() => loadJSON(STORAGE_KEYS.tasks, INITIAL_TASKS));
  const [readingProgress, setReadingProgress] = useState(() => loadReadingProgress({}));
  const [quizStats, setQuizStats] = useState(() => loadQuizStats());
  const [customBooks, setCustomBooks] = useState([]);
  const [activity, setActivity] = useState(() => loadActivity(RECENT_ACTIVITY));

  const allBooks = [...customBooks, ...TEXTBOOKS];

  const handleLogActivity = (title, subtitle, subject = 'Science') => {
    const updated = logActivity(title, subtitle, subject, RECENT_ACTIVITY);
    setActivity(updated);
  };

  useEffect(() => {
    saveJSON(STORAGE_KEYS.profile, user);
  }, [user]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.tasks, tasks);
  }, [tasks]);

  // Listen to browser Back / Forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      stopSpeaking();
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      if (parsed.route === 'reader') {
        setReaderState({ bookId: parsed.bookId, page: parsed.page });
      }
      if (parsed.route === 'library') {
        setLibrarySubject(parsed.subject || 'All');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute, opts = {}) => {
    stopSpeaking();
    const targetHash = buildHash(nextRoute, opts);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLanguageChange = (language) => {
    setUser((prev) => ({ ...prev, language }));
  };

  const handleOpenReader = (bookId = 'sci-8', page) => {
    const book = allBooks.find((b) => b.id === bookId) || allBooks[0];
    const resolvedPage = page ?? readingProgress[bookId]?.page ?? book.lastVisitedPage ?? 1;
    setReaderState({ bookId: book.id, page: resolvedPage });
    navigate('reader', { bookId: book.id, page: resolvedPage });
  };

  const handleAddCustomBook = (book) => {
    setCustomBooks((prev) => [book, ...prev]);
    handleLogActivity(`Added ${book.title}`, `${book.subject} • ${book.fileSize} PDF`, book.subject);
  };

  const handleFocusComplete = (subject, minutes) => {
    handleLogActivity(`Focused on ${subject} for ${minutes} min`, 'Completed Pomodoro session', 'Focus');
  };

  const handleProgressUpdate = (bookId, page, totalPages) => {
    setReaderState((prev) => (prev.bookId === bookId ? { ...prev, page } : prev));
    const updated = saveBookProgress(bookId, page, totalPages);
    setReadingProgress(updated);
  };

  const handleOpenLibrary = (subject = 'All') => {
    setLibrarySubject(subject);
    navigate('library', { subject });
  };

  const handleQuizComplete = (subject, score, total) => {
    const updated = recordQuizResult(subject, score, total);
    setQuizStats(updated);
    handleLogActivity(`Completed ${subject} Quiz`, `Scored ${score}/${total}`, subject);
  };

  const handleToggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const handleAddTask = (task) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Screen 1: Marketing Landing Page
  if (route === 'landing') {
    return (
      <LandingPage
        onLogin={() => navigate('login')}
        onGetStarted={() => navigate('register')}
      />
    );
  }

  // Screen 2: Login / Register / 5-Step Profile Setup
  if (route === 'login' || route === 'register') {
    return (
      <AuthOnboardingPage
        initialMode={route}
        onBackToLanding={() => navigate('landing')}
        onComplete={(profile) => {
          setUser(profile);
          navigate('dashboard');
        }}
      />
    );
  }

  // Screen 5: Dedicated Full-Workspace Digital Textbook Reader
  if (route === 'reader') {
    return (
      <ReaderPage
        bookId={readerState.bookId}
        books={allBooks}
        initialPage={readerState.page}
        user={user}
        onLanguageChange={handleLanguageChange}
        onProgressUpdate={handleProgressUpdate}
        onBackToLibrary={() => navigate('library')}
        onOpenVoice={() => navigate('voice')}
        onOpenTutor={() => navigate('tutor')}
        onOpenQuiz={() => navigate('progress')}
      />
    );
  }

  // Header metadata per authenticated screen
  const headerMeta = {
    dashboard: {
      title: `Good Morning, ${user.firstName}!`,
      subtitle: 'Ready to continue your learning journey?',
      showSearch: false,
    },
    library: {
      title: 'My Learning Library',
      subtitle: 'Explore your textbooks and start learning.',
      showSearch: true,
    },
    tutor: {
      title: 'Unnati AI Tutor',
      subtitle: 'Ask doubts, explore stories, and revise faster.',
      showSearch: false,
    },
    voice: {
      title: 'Voice Assistant',
      subtitle: 'Speak your doubts and listen to explanations.',
      showSearch: false,
    },
    flashcards: {
      title: 'Revision Flashcards',
      subtitle: 'Flip, practice, and master key concepts with spaced repetition.',
      showSearch: false,
    },
    progress: {
      title: 'My Progress & Quizzes',
      subtitle: 'Track mastery, take chapter quizzes, and monitor your streak.',
      showSearch: false,
    },
    planner: {
      title: 'Study Planner',
      subtitle: 'Organise today’s reading and revision goals.',
      showSearch: false,
    },
    profile: {
      title: 'Profile & Settings',
      subtitle: 'Manage your saved board, standard, and AI language.',
      showSearch: false,
    },
  };

  const meta = headerMeta[route] || headerMeta.dashboard;

  return (
    <AppShell
      route={route}
      navigate={navigate}
      user={user}
      onLanguageChange={handleLanguageChange}
      onFocusComplete={handleFocusComplete}
      onLogout={() => navigate('landing')}
      headerTitle={meta.title}
      headerSubtitle={meta.subtitle}
      showSearch={meta.showSearch}
      searchValue={librarySearch}
      onSearchChange={setLibrarySearch}
    >
      {route === 'dashboard' && (
        <DashboardPage
          user={user}
          tasks={tasks}
          activity={activity}
          readingProgress={readingProgress}
          quizStats={quizStats}
          onToggleTask={handleToggleTask}
          onOpenReader={handleOpenReader}
          onOpenLibrary={handleOpenLibrary}
          onOpenTutor={() => navigate('tutor')}
          onOpenVoice={() => navigate('voice')}
          onOpenPlanner={() => navigate('planner')}
          onOpenQuiz={() => navigate('progress')}
        />
      )}
      {route === 'library' && (
        <LibraryPage
          key={librarySubject}
          user={user}
          customBooks={customBooks}
          onAddCustomBook={handleAddCustomBook}
          readingProgress={readingProgress}
          initialSubject={librarySubject}
          globalSearch={librarySearch}
          onOpenReader={handleOpenReader}
        />
      )}
      {route === 'tutor' && (
        <AiTutorPage
          user={user}
          onLanguageChange={handleLanguageChange}
          onOpenVoice={() => navigate('voice')}
        />
      )}
      {route === 'voice' && (
        <VoiceAssistantPage
          user={user}
          onLanguageChange={handleLanguageChange}
          onOpenTutor={() => navigate('tutor')}
        />
      )}
      {route === 'flashcards' && (
        <FlashcardsPage user={user} onActivity={handleLogActivity} />
      )}
      {route === 'progress' && (
        <ProgressPage
          quizStats={quizStats}
          readingProgress={readingProgress}
          onQuizComplete={handleQuizComplete}
        />
      )}
      {route === 'planner' && (
        <PlannerPage
          tasks={tasks}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
        />
      )}
      {route === 'profile' && (
        <ProfilePage
          user={user}
          onUpdateUser={setUser}
          onLogout={() => navigate('landing')}
        />
      )}
    </AppShell>
  );
}
