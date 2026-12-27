import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { GuidedTour } from './components/GuidedTour';
import { LandingPage } from './pages/LandingPage';
import { AuthOnboardingPage } from './pages/AuthOnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LibraryPage } from './pages/LibraryPage';
import { PlannerPage } from './pages/PlannerPage';
import { ProfilePage } from './pages/ProfilePage';

// Code-split heavy workspaces so initial landing/dashboard loads stay fast
const ReaderPage = lazy(() =>
  import('./pages/ReaderPage').then((m) => ({ default: m.ReaderPage }))
);
const AiTutorPage = lazy(() =>
  import('./pages/AiTutorPage').then((m) => ({ default: m.AiTutorPage }))
);
const VoiceAssistantPage = lazy(() =>
  import('./pages/VoiceAssistantPage').then((m) => ({ default: m.VoiceAssistantPage }))
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage }))
);
const FlashcardsPage = lazy(() =>
  import('./pages/FlashcardsPage').then((m) => ({ default: m.FlashcardsPage }))
);

function RouteLoader() {
  return (
    <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-text-secondary">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
      <span className="text-[13px] font-semibold">Loading workspace...</span>
    </div>
  );
}
import { DEFAULT_USER, INITIAL_TASKS } from './data/unnatiData';
import { OFFICIAL_CATALOGUE } from './data/catalogue';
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
  loadFocusStats,
} from './services/storageService';
import {
  listImportedPdfs,
  saveImportedPdf,
  deleteImportedPdf,
  saveChapterMetadata,
  getStorageDiagnostics,
  listReadingEvents,
  listAllReadingPositions,
} from './services/indexedDbService';
import { computeLearningMetrics } from './services/metricsService';
import { stopSpeaking } from './services/voiceService';
import { t } from './i18n/translations';

import { DEFAULT_EDUCATOR } from './data/mock/educators';
import {
  loadEducatorAssignments,
  saveEducatorAssignments,
  getEducatorClasses,
  getEnrichedStudents,
  computeEducatorOverview,
} from './services/educatorStore';

const EducatorLayout = lazy(() =>
  import('./components/educator/EducatorLayout').then((m) => ({ default: m.EducatorLayout }))
);
const EducatorOverviewPage = lazy(() =>
  import('./pages/educator/EducatorOverviewPage').then((m) => ({ default: m.EducatorOverviewPage }))
);
const EducatorMyClassPage = lazy(() =>
  import('./pages/educator/EducatorMyClassPage').then((m) => ({ default: m.EducatorMyClassPage }))
);
const EducatorAssignmentsPage = lazy(() =>
  import('./pages/educator/EducatorAssignmentsPage').then((m) => ({ default: m.EducatorAssignmentsPage }))
);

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
  'educator',
];

function parseHashRoute() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'landing', bookId: 'sci-8', page: 28, subject: 'All' };
  const parts = raw.split('/');
  const route = VALID_ROUTES.includes(parts[0]) ? parts[0] : 'landing';
  if (route === 'reader') {
    const bookId = parts[1] || 'sci-8';
    const page = Number(parts[2]) > 0 ? Number(parts[2]) : 11;
    return { route: 'reader', bookId, page, subject: 'All' };
  }
  if (route === 'library' && parts[1]) {
    return { route: 'library', bookId: 'sci-8', page: 28, subject: decodeURIComponent(parts[1]) };
  }
  if (route === 'educator') {
    const sub = parts[1] || 'overview'; // overview | classes | assignments
    const detailId = parts[2] || null;
    return {
      route: 'educator',
      educatorSub: ['overview', 'classes', 'assignments'].includes(sub) ? sub : 'overview',
      detailId,
      bookId: 'sci-8',
      page: 28,
      subject: 'All',
    };
  }
  return { route, bookId: 'sci-8', page: 28, subject: 'All' };
}

function buildHash(route, opts = {}) {
  if (route === 'reader') return `#reader/${opts.bookId || 'sci-8'}/${opts.page || 28}`;
  if (route === 'library' && opts.subject && opts.subject !== 'All') {
    return `#library/${encodeURIComponent(opts.subject)}`;
  }
  if (route === 'educator') {
    const sub = opts.sub || 'overview';
    return opts.detailId ? `#educator/${sub}/${opts.detailId}` : `#educator/${sub}`;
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
  const [storageInfo, setStorageInfo] = useState({ available: false, importedCount: 0, approxBytes: 0 });
  const [activity, setActivity] = useState(() => loadActivity([]));
  const [readingEvents, setReadingEvents] = useState([]);
  const [focusStats, setFocusStats] = useState(() => loadFocusStats());
  const [tourOpen, setTourOpen] = useState(false);

  // Show the guided walkthrough on every login/new visit unless the student chose "Don't show again"
  const maybeShowTourOnLogin = () => {
    const neverShow = loadJSON(STORAGE_KEYS.tourSeen, false);
    if (!neverShow) {
      setTimeout(() => setTourOpen(true), 450);
    }
  };

  useEffect(() => {
    if (route === 'dashboard') {
      const neverShow = loadJSON(STORAGE_KEYS.tourSeen, false);
      let shownThisSession = false;
      try {
        shownThisSession = sessionStorage.getItem('unnati_tour_session_shown') === '1';
      } catch {
        shownThisSession = false;
      }
      if (!neverShow && !shownThisSession) {
        const timer = setTimeout(() => setTourOpen(true), 450);
        return () => clearTimeout(timer);
      }
    }
    return undefined;
  }, [route]);

  const handleFinishTour = () => {
    setTourOpen(false);
    try {
      sessionStorage.setItem('unnati_tour_session_shown', '1');
    } catch {
      // ignore
    }
  };

  const handleNeverShowTourAgain = () => {
    setTourOpen(false);
    saveJSON(STORAGE_KEYS.tourSeen, true);
    try {
      sessionStorage.setItem('unnati_tour_session_shown', '1');
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('unnati_tour_session_shown');
    } catch {
      // ignore
    }
    setTourOpen(false);
    navigate('landing');
  };

  const handleReplayTour = () => {
    if (route !== 'dashboard') {
      navigate('dashboard');
    }
    setTimeout(() => setTourOpen(true), 220);
  };

  // --- Educator Dashboard state (separate from student state) ---
  const [educatorSub, setEducatorSub] = useState(initialHash.educatorSub || 'overview');
  const [educatorDetailId, setEducatorDetailId] = useState(initialHash.detailId || null);
  const [educatorClassId, setEducatorClassId] = useState('cls-8a');
  const [educatorSearch, setEducatorSearch] = useState('');
  const [educatorAssignments, setEducatorAssignments] = useState(() => loadEducatorAssignments());

  useEffect(() => {
    saveEducatorAssignments(educatorAssignments);
  }, [educatorAssignments]);

  const educatorClasses = getEducatorClasses(DEFAULT_EDUCATOR);
  const educatorStudents = getEnrichedStudents(educatorAssignments);
  const educatorOverview = computeEducatorOverview(educatorAssignments, DEFAULT_EDUCATOR);

  const allBooks = [...customBooks, ...OFFICIAL_CATALOGUE];
  const flashcardsData = loadJSON(STORAGE_KEYS.flashcards, []);
  const metrics = computeLearningMetrics({
    readingEvents,
    quizStats,
    focusSessions: focusStats,
    flashcards: flashcardsData,
    catalogue: allBooks,
  });

  // Refresh reading events periodically when navigating to dashboard/progress
  useEffect(() => {
    if (route === 'dashboard' || route === 'progress') {
      listReadingEvents().then(setReadingEvents).catch(() => {});
      setFocusStats(loadFocusStats());
    }
  }, [route]);

  // Hydrate persistent imported PDFs from IndexedDB and cache verified chapter metadata
  useEffect(() => {
    let activeUrls = [];
    (async () => {
      try {
        // Cache verified chapter mappings in IndexedDB for Phase 9 RAG
        for (const book of OFFICIAL_CATALOGUE) {
          if (book.verificationStatus === 'verified-local' && book.chapters?.length) {
            await saveChapterMetadata(book.id, book.chapters, book.printedPageOffset);
          }
        }
        const saved = await listImportedPdfs();
        const hydrated = saved
          .filter((rec) => rec?.blob)
          .map((rec) => {
            const url = URL.createObjectURL(rec.blob);
            activeUrls.push(url);
            const { blob: _blob, ...meta } = rec;
            return { ...meta, pdfUrl: url, isCustom: true };
          });
        setCustomBooks(hydrated);
        // Hydrate Resume Reading positions from IndexedDB so progress survives localStorage clears
        const savedPositions = await listAllReadingPositions();
        if (savedPositions.length > 0) {
          setReadingProgress((prev) => {
            const next = { ...prev };
            for (const pos of savedPositions) {
              const cur = next[pos.textbookId];
              if (!cur || (pos.updatedAt || 0) >= (cur.updatedAt || 0)) {
                next[pos.textbookId] = {
                  page: pos.pdfPage,
                  totalPages: pos.totalPages || cur?.totalPages || 100,
                  progress: Math.max(
                    5,
                    Math.min(100, Math.round((pos.pdfPage / Math.max(1, pos.totalPages || cur?.totalPages || 100)) * 100))
                  ),
                  updatedAt: pos.updatedAt,
                };
              }
            }
            return next;
          });
        }
        const diag = await getStorageDiagnostics();
        setStorageInfo(diag);
      } catch (err) {
        console.warn('IndexedDB hydration skipped:', err?.message || err);
      }
    })();

    return () => {
      for (const u of activeUrls) URL.revokeObjectURL(u);
    };
  }, []);

  const handleLogActivity = (title, subtitle, subject = 'Science') => {
    const updated = logActivity(title, subtitle, subject, []);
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
      if (parsed.route === 'educator') {
        setEducatorSub(parsed.educatorSub || 'overview');
        setEducatorDetailId(parsed.detailId || null);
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

  const handleAddCustomBook = async (meta, fileBlob) => {
    try {
      await saveImportedPdf(meta, fileBlob);
      const diag = await getStorageDiagnostics();
      setStorageInfo(diag);
    } catch (err) {
      console.warn('Failed to persist PDF in IndexedDB:', err?.message || err);
    }
    const url = URL.createObjectURL(fileBlob);
    const hydrated = { ...meta, pdfUrl: url, isCustom: true };
    setCustomBooks((prev) => [hydrated, ...prev]);
    handleLogActivity(`Imported ${meta.title}`, `${meta.subject} • ${meta.fileSize} (Saved in IndexedDB)`, meta.subject);
    handleOpenReader(hydrated.id, 1);
  };

  const handleDeleteCustomBook = async (id) => {
    try {
      await deleteImportedPdf(id);
      const diag = await getStorageDiagnostics();
      setStorageInfo(diag);
    } catch (err) {
      console.warn('Failed to delete PDF from IndexedDB:', err?.message || err);
    }
    setCustomBooks((prev) => {
      const target = prev.find((b) => b.id === id);
      if (target?.pdfUrl?.startsWith('blob:')) URL.revokeObjectURL(target.pdfUrl);
      return prev.filter((b) => b.id !== id);
    });
  };

  const handleFocusComplete = (subject, minutes) => {
    setFocusStats(loadFocusStats());
    handleLogActivity(`Focused on ${subject} for ${minutes} min`, 'Completed Pomodoro session', 'Focus');
  };

  const handleProgressUpdate = (bookId, page, totalPages) => {
    setReaderState((prev) => {
      if (prev.bookId === bookId && prev.page === page) return prev;
      return prev.bookId === bookId ? { ...prev, page } : prev;
    });
    const cur = readingProgress[bookId];
    if (cur && cur.page === page && cur.totalPages === totalPages) return;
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

  // Screen 2: Login / Register / 5-Step Profile Setup (with demo Student / Educator role toggle)
  if (route === 'login' || route === 'register') {
    return (
      <AuthOnboardingPage
        initialMode={route}
        onBackToLanding={() => navigate('landing')}
        onEducatorLogin={() => {
          setEducatorSub('overview');
          setEducatorDetailId(null);
          navigate('educator', { sub: 'overview' });
        }}
        onComplete={(profile) => {
          setUser(profile);
          try {
            sessionStorage.removeItem('unnati_tour_session_shown');
          } catch {
            // ignore
          }
          navigate('dashboard');
          maybeShowTourOnLogin();
        }}
      />
    );
  }

  // Educator Portal (separate layout, strictly 3 main sections: Overview, My Class, Assignments)
  if (route === 'educator') {
    const goEducator = (sub, detailId = null) => {
      setEducatorSub(sub);
      setEducatorDetailId(detailId);
      navigate('educator', { sub, detailId });
    };

    const eduHeader = {
      overview: {
        title: 'Educator Overview',
        subtitle: `${DEFAULT_EDUCATOR.school} • ${DEFAULT_EDUCATOR.subjectSpecialty}`,
      },
      classes: {
        title: educatorDetailId ? 'Student Profile' : 'My Class',
        subtitle: educatorDetailId
          ? 'Detailed learning activity, progress, and assignments.'
          : 'Monitor progress and support your assigned classes.',
      },
      assignments: {
        title: educatorDetailId ? 'Assignment Details' : 'Assignments',
        subtitle: educatorDetailId
          ? 'Submission status and student-wise scores.'
          : 'Track existing assignments or create new ones.',
      },
    }[educatorSub] || { title: 'Educator Overview', subtitle: '' };

    return (
      <Suspense fallback={<RouteLoader />}>
        <EducatorLayout
          section={`educator-${educatorSub}`}
          educator={DEFAULT_EDUCATOR}
          language={user.language}
          onLanguageChange={handleLanguageChange}
          onNavigate={(id) => goEducator(id.replace('educator-', ''), null)}
          onSwitchToStudent={() => navigate('dashboard')}
          onLogout={() => navigate('landing')}
          headerTitle={eduHeader.title}
          headerSubtitle={eduHeader.subtitle}
        >
          {educatorSub === 'overview' && (
            <EducatorOverviewPage
              educator={DEFAULT_EDUCATOR}
              overview={educatorOverview}
              onOpenStudent={(stuId) => goEducator('classes', stuId)}
              onOpenAssignments={() => goEducator('assignments', null)}
            />
          )}
          {educatorSub === 'classes' && (
            <EducatorMyClassPage
              classes={educatorClasses}
              students={educatorStudents}
              selectedClassId={educatorClassId}
              onSelectClass={setEducatorClassId}
              searchQuery={educatorSearch}
              onSearchChange={setEducatorSearch}
              selectedStudentId={educatorDetailId}
              onOpenStudent={(stuId) => goEducator('classes', stuId)}
              onBackToList={() => goEducator('classes', null)}
            />
          )}
          {educatorSub === 'assignments' && (
            <EducatorAssignmentsPage
              classes={educatorClasses}
              students={educatorStudents}
              assignments={educatorAssignments}
              selectedAssignmentId={educatorDetailId}
              onOpenAssignment={(asgId) => goEducator('assignments', asgId)}
              onBackToList={() => goEducator('assignments', null)}
              onOpenStudent={(stuId) => goEducator('classes', stuId)}
              onCreateAssignment={(newAsg) =>
                setEducatorAssignments((prev) => [newAsg, ...prev])
              }
            />
          )}
        </EducatorLayout>
      </Suspense>
    );
  }

  // Screen 5: Dedicated Full-Workspace Digital Textbook Reader (lazy-loaded)
  if (route === 'reader') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <ReaderPage
          key={readerState.bookId}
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
      </Suspense>
    );
  }

  // Header metadata per authenticated screen (fully translated!)
  const lang = user.language;
  const headerMeta = {
    dashboard: {
      title: t(lang, 'hdr.dashboard.title', { name: user.firstName }),
      subtitle: t(lang, 'hdr.dashboard.sub'),
      showSearch: false,
    },
    library: {
      title: t(lang, 'hdr.library.title'),
      subtitle: t(lang, 'hdr.library.sub'),
      showSearch: true,
    },
    tutor: {
      title: t(lang, 'hdr.tutor.title'),
      subtitle: t(lang, 'hdr.tutor.sub'),
      showSearch: false,
    },
    voice: {
      title: t(lang, 'hdr.voice.title'),
      subtitle: t(lang, 'hdr.voice.sub'),
      showSearch: false,
    },
    flashcards: {
      title: t(lang, 'hdr.flashcards.title'),
      subtitle: t(lang, 'hdr.flashcards.sub'),
      showSearch: false,
    },
    progress: {
      title: t(lang, 'hdr.progress.title'),
      subtitle: t(lang, 'hdr.progress.sub'),
      showSearch: false,
    },
    planner: {
      title: t(lang, 'hdr.planner.title'),
      subtitle: t(lang, 'hdr.planner.sub'),
      showSearch: false,
    },
    profile: {
      title: t(lang, 'hdr.profile.title'),
      subtitle: t(lang, 'hdr.profile.sub'),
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
      onStartTour={handleReplayTour}
      onLogout={handleLogout}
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
          metrics={metrics}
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
          onDeleteCustomBook={handleDeleteCustomBook}
          storageInfo={storageInfo}
          readingProgress={readingProgress}
          initialSubject={librarySubject}
          globalSearch={librarySearch}
          onOpenReader={handleOpenReader}
        />
      )}
      {route === 'tutor' && (
        <Suspense fallback={<RouteLoader />}>
          <AiTutorPage
            user={user}
            onLanguageChange={handleLanguageChange}
            onOpenVoice={() => navigate('voice')}
          />
        </Suspense>
      )}
      {route === 'voice' && (
        <Suspense fallback={<RouteLoader />}>
          <VoiceAssistantPage
            user={user}
            onLanguageChange={handleLanguageChange}
            onOpenTutor={() => navigate('tutor')}
          />
        </Suspense>
      )}
      {route === 'flashcards' && (
        <Suspense fallback={<RouteLoader />}>
          <FlashcardsPage user={user} onActivity={handleLogActivity} />
        </Suspense>
      )}
      {route === 'progress' && (
        <Suspense fallback={<RouteLoader />}>
          <ProgressPage
            language={user.language}
            quizStats={quizStats}
            metrics={metrics}
            readingProgress={readingProgress}
            onQuizComplete={handleQuizComplete}
          />
        </Suspense>
      )}
      {route === 'planner' && (
        <PlannerPage
          language={user.language}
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
          onLogout={handleLogout}
        />
      )}
      <GuidedTour
        open={tourOpen}
        language={user.language}
        onComplete={handleFinishTour}
        onNeverShowAgain={handleNeverShowTourAgain}
      />
    </AppShell>
  );
}
