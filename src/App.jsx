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
import { DEFAULT_USER, INITIAL_TASKS } from './data/unnatiData';

const STORAGE_KEY = 'unnati_student_profile_v1';
const TASKS_STORAGE_KEY = 'unnati_study_tasks_v1';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  // Routes: landing | login | register | dashboard | library | reader | tutor | voice | progress | planner | profile
  const [route, setRoute] = useState('landing');
  const [librarySubject, setLibrarySubject] = useState('All');
  const [librarySearch, setLibrarySearch] = useState('');
  const [readerState, setReaderState] = useState({ bookId: 'sci-8', page: 28 });
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore storage quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore storage quota errors
    }
  }, [tasks]);

  const handleLanguageChange = (language) => {
    setUser((prev) => ({ ...prev, language }));
  };

  const handleOpenReader = (bookId = 'sci-8', page = 28) => {
    setReaderState({ bookId, page });
    setRoute('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLibrary = (subject = 'All') => {
    setLibrarySubject(subject);
    setRoute('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const navigate = (nextRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        initialPage={readerState.page}
        user={user}
        onLanguageChange={handleLanguageChange}
        onBackToLibrary={() => navigate('library')}
        onOpenVoice={() => navigate('voice')}
        onOpenTutor={() => navigate('tutor')}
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
    progress: {
      title: 'My Progress',
      subtitle: 'Track your chapters, accuracy, and weekly consistency.',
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
          onToggleTask={handleToggleTask}
          onOpenReader={handleOpenReader}
          onOpenLibrary={handleOpenLibrary}
          onOpenTutor={() => navigate('tutor')}
          onOpenVoice={() => navigate('voice')}
          onOpenPlanner={() => navigate('planner')}
        />
      )}
      {route === 'library' && (
        <LibraryPage
          key={librarySubject}
          user={user}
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
      {route === 'progress' && <ProgressPage />}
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
