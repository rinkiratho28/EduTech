import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BRAND_CONFIG, type ClassLevel } from './config/syllabus';
import { getTodayDateKey } from './lib/date';
import { auth, isOfflineError, parseFriendlyError, testConnection } from './lib/firebase';
import { AuthPage, saveSelectedClassDraft } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { TodoListPage } from './pages/TodoListPage';
import { TrackerPage } from './pages/TrackerPage';
import { ProgressReportPage } from './pages/ProgressReportPage';
import {
  CategoryDetailPage,
  ContentHubPage,
  SubjectDetailPage,
} from './pages/ContentPage';
import {
  getStudentProfile,
  loadTodoForDate,
  loadTrackerRecords,
  updateStudentClass,
} from './services/firestoreService';
import type {
  AppRoute,
  StudentProfile,
  TodoDayRecord,
  TrackerRecord,
} from './types/models';

const THEME_STORAGE_KEY = 'edutech_theme';

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'dashboard') return { page: 'dashboard' };
  if (clean === 'todo') return { page: 'todo' };
  if (clean === 'tracker') return { page: 'tracker' };
  if (clean === 'progress') return { page: 'progress' };
  if (clean === 'content') return { page: 'content' };

  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'content' && parts.length === 2) {
    return { page: 'subject', subjectSlug: parts[1] };
  }
  if (parts[0] === 'content' && parts.length >= 3) {
    return { page: 'category', subjectSlug: parts[1], categorySlug: parts[2] };
  }
  return { page: 'dashboard' };
}

function buildHash(route: AppRoute): string {
  switch (route.page) {
    case 'dashboard':
      return '#dashboard';
    case 'todo':
      return '#todo';
    case 'tracker':
      return '#tracker';
    case 'progress':
      return '#progress';
    case 'content':
      return '#content';
    case 'subject':
      return `#content/${route.subjectSlug}`;
    case 'category':
      return `#content/${route.subjectSlug}/${route.categorySlug}`;
  }
}

function EduTechApp() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(window.location.hash));
  const [todayTodo, setTodayTodo] = useState<TodoDayRecord | null>(null);
  const [trackerRecords, setTrackerRecords] = useState<TrackerRecord[]>([]);
  const isVerifyingRef = useRef(false);

  // Apply Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  // Run startup Firestore connectivity test once
  useEffect(() => {
    void testConnection();
  }, []);

  // Listen to browser hash changes (Back/Forward buttons)
  useEffect(() => {
    function handleHashChange() {
      setRoute(parseHashRoute(window.location.hash));
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const hash = buildHash(nextRoute);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const hydrateUserProfile = useCallback(async (user: User | null) => {
    setFirebaseUser(user);
    setLoadError('');
    if (!user) {
      setProfile(null);
      setTodayTodo(null);
      setTrackerRecords([]);
      setProfileLoading(false);
      return;
    }

    if (!user.emailVerified) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    try {
      let existing: StudentProfile | null = null;
      try {
        existing = await getStudentProfile(user.uid);
      } catch (firstErr) {
        if (isOfflineError(firstErr)) {
          // One automatic retry after short pause for transient iframe/network hiccups
          await new Promise((resolve) => setTimeout(resolve, 1200));
          existing = await getStudentProfile(user.uid);
        } else {
          throw firstErr;
        }
      }

      setProfile(existing);

      if (existing) {
        saveSelectedClassDraft(existing.selectedClass);
        const [today, records] = await Promise.all([
          loadTodoForDate(user.uid, getTodayDateKey()),
          loadTrackerRecords(user.uid),
        ]);
        setTodayTodo(today);
        setTrackerRecords(records);
      }
    } catch (err) {
      setLoadError(parseFriendlyError(err));
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthReady(true);
      if (isVerifyingRef.current) return;
      void hydrateUserProfile(user);
    });
    return unsubscribe;
  }, [hydrateUserProfile]);

  const handleRefreshUser = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
    }
    await hydrateUserProfile(auth.currentUser);
  }, [hydrateUserProfile]);

  const handleProfileReady = useCallback(
    async (createdProfile: StudentProfile) => {
      if (auth.currentUser) {
        setFirebaseUser(auth.currentUser);
      }
      setLoadError('');
      setProfile(createdProfile);
      navigate({ page: 'dashboard' });
      try {
        const [today, records] = await Promise.all([
          loadTodoForDate(createdProfile.userId, getTodayDateKey()),
          loadTrackerRecords(createdProfile.userId),
        ]);
        setTodayTodo(today);
        setTrackerRecords(records);
      } catch (err) {
        setLoadError(parseFriendlyError(err));
      }
    },
    [navigate]
  );

  const handleChangeClass = useCallback(
    async (newClass: ClassLevel) => {
      if (!profile) return;
      saveSelectedClassDraft(newClass);
      await updateStudentClass(profile.userId, newClass);
      setProfile((prev) => (prev ? { ...prev, selectedClass: newClass } : prev));
    },
    [profile]
  );

  const handleLogout = useCallback(async () => {
    await signOut(auth);
    window.location.hash = '';
    setRoute({ page: 'dashboard' });
  }, []);

  // Loading gate
  if (!authReady || profileLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="font-display text-sm font-semibold text-slate-600 dark:text-slate-400">
          Loading {BRAND_CONFIG.name}...
        </p>
      </div>
    );
  }

  // Graceful recovery if Firestore backend is temporarily unreachable
  if (firebaseUser && loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <WifiOff className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-xl font-bold tracking-tight">
            Database Connection Issue
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {loadError}
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => void hydrateUserProfile(firebaseUser)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated -> Page 1 Registration / Login
  if (!firebaseUser) {
    return (
      <AuthPage
        mode="auth"
        currentUser={null}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onProfileReady={handleProfileReady}
        onRefreshUser={handleRefreshUser}
        onVerifyingChange={(v) => {
          isVerifyingRef.current = v;
        }}
      />
    );
  }

  // Google user missing Firestore profile (first sign-in -> set Username + Class)
  if (!profile) {
    return (
      <AuthPage
        mode="complete-profile"
        currentUser={firebaseUser}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onProfileReady={handleProfileReady}
        onRefreshUser={handleRefreshUser}
        onVerifyingChange={(v) => {
          isVerifyingRef.current = v;
        }}
      />
    );
  }

  // Authenticated + Verified + Profile Loaded -> Full Study Platform
  switch (route.page) {
    case 'todo':
      return (
        <TodoListPage
          profile={profile}
          onBack={() => navigate({ page: 'dashboard' })}
          onTodaySaved={setTodayTodo}
        />
      );

    case 'tracker':
      return (
        <TrackerPage
          profile={profile}
          records={trackerRecords}
          onBack={() => navigate({ page: 'dashboard' })}
          onOpenProgress={() => navigate({ page: 'progress' })}
          onRecordsChanged={setTrackerRecords}
        />
      );

    case 'progress':
      return (
        <ProgressReportPage
          profile={profile}
          records={trackerRecords}
          onBack={() => navigate({ page: 'dashboard' })}
          onOpenTracker={() => navigate({ page: 'tracker' })}
        />
      );

    case 'content':
      return (
        <ContentHubPage
          profile={profile}
          onBack={() => navigate({ page: 'dashboard' })}
          onSelectSubject={(subjectSlug) => navigate({ page: 'subject', subjectSlug })}
        />
      );

    case 'subject':
      return (
        <SubjectDetailPage
          profile={profile}
          subjectSlug={route.subjectSlug}
          onBack={() => navigate({ page: 'content' })}
          onSelectCategory={(subjectSlug, categorySlug) =>
            navigate({ page: 'category', subjectSlug, categorySlug })
          }
        />
      );

    case 'category':
      return (
        <CategoryDetailPage
          profile={profile}
          subjectSlug={route.subjectSlug}
          categorySlug={route.categorySlug}
          onBack={() => navigate({ page: 'subject', subjectSlug: route.subjectSlug })}
        />
      );

    case 'dashboard':
    default:
      return (
        <DashboardPage
          profile={profile}
          todayTodo={todayTodo}
          trackerRecords={trackerRecords}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onChangeClass={handleChangeClass}
          onOpenTodo={() => navigate({ page: 'todo' })}
          onOpenTracker={() => navigate({ page: 'tracker' })}
          onOpenContent={() => navigate({ page: 'content' })}
          onOpenProgress={() => navigate({ page: 'progress' })}
          onLogout={handleLogout}
        />
      );
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <EduTechApp />
    </ErrorBoundary>
  );
}
