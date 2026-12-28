import { useState, type FormEvent } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { AlertCircle, ArrowRight, Loader2, Moon, Sun } from 'lucide-react';
import { BRAND_CONFIG, CLASS_OPTIONS, type ClassLevel } from '../config/syllabus';
import { auth, googleProvider, parseFriendlyError } from '../lib/firebase';
import {
  checkUsernameAvailable,
  createStudentProfileAtomic,
  getStudentProfile,
  updateStudentClass,
} from '../services/firestoreService';
import { VALIDATION, type StudentProfile } from '../types/models';

const LAST_SELECTED_CLASS_KEY = 'edutech_last_selected_class';

export function loadSelectedClassDraft(): ClassLevel {
  try {
    const raw = localStorage.getItem(LAST_SELECTED_CLASS_KEY);
    if (raw && CLASS_OPTIONS.includes(raw as ClassLevel)) {
      return raw as ClassLevel;
    }
  } catch {
    // Ignore storage error
  }
  return 'Class 9';
}

export function saveSelectedClassDraft(cls: ClassLevel): void {
  try {
    localStorage.setItem(LAST_SELECTED_CLASS_KEY, cls);
  } catch {
    // Ignore storage error
  }
}

function mapGoogleAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before finishing. Please try again.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled. Please click Continue with Google again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return parseFriendlyError(error);
  }
}

interface AuthPageProps {
  mode: 'auth' | 'complete-profile';
  currentUser: User | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onProfileReady: (profile: StudentProfile) => void;
  onRefreshUser: () => Promise<void>;
  onVerifyingChange?: (verifying: boolean) => void;
}

export function AuthPage({
  mode,
  currentUser,
  darkMode,
  onToggleDarkMode,
  onProfileReady,
  onRefreshUser,
  onVerifyingChange,
}: AuthPageProps) {
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(loadSelectedClassDraft);
  const [username, setUsername] = useState(() => {
    const raw = currentUser?.displayName?.replace(/[^a-zA-Z0-9._]/g, '') ?? '';
    return raw.length >= VALIDATION.USERNAME_MIN_LENGTH ? raw.slice(0, 24) : '';
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function handlePickClass(cls: ClassLevel) {
    setSelectedClass(cls);
    saveSelectedClassDraft(cls);
  }

  async function handleGoogleLogin() {
    setError('');
    setBusy(true);
    onVerifyingChange?.(true);
    saveSelectedClassDraft(selectedClass);

    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      await user.getIdToken(true);

      const existingProfile = await getStudentProfile(user.uid);
      if (existingProfile) {
        // Always apply the class selected right before signing in so the student can switch every time
        if (existingProfile.selectedClass !== selectedClass) {
          await updateStudentClass(user.uid, selectedClass);
        }
        onVerifyingChange?.(false);
        onProfileReady({
          ...existingProfile,
          selectedClass,
        });
        return;
      }

      // First-time Google user -> move cleanly to username + class setup
      onVerifyingChange?.(false);
      await onRefreshUser();
    } catch (err) {
      setError(mapGoogleAuthError(err));
    } finally {
      onVerifyingChange?.(false);
      setBusy(false);
    }
  }

  async function handleCompleteProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser || !currentUser.email) return;
    setError('');

    const cleanUsername = username.trim();
    if (cleanUsername.length < VALIDATION.USERNAME_MIN_LENGTH) {
      setError(`Username must be at least ${VALIDATION.USERNAME_MIN_LENGTH} characters long.`);
      return;
    }
    if (!VALIDATION.USERNAME_REGEX.test(cleanUsername)) {
      setError('Username can only contain letters, numbers, dots (.), and underscores (_).');
      return;
    }

    setBusy(true);
    try {
      const available = await checkUsernameAvailable(cleanUsername);
      if (!available) {
        setError('This username is already taken. Please choose another username.');
        return;
      }
      saveSelectedClassDraft(selectedClass);
      const created = await createStudentProfileAtomic({
        userId: currentUser.uid,
        email: currentUser.email,
        username: cleanUsername,
        selectedClass,
      });
      onProfileReady(created);
    } catch (err) {
      setError(parseFriendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setError('');
    await signOut(auth);
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6">
      {/* Subtle Light / Dark toggle */}
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition-colors hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <div className="w-full max-w-[440px] animate-page-enter">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          {/* 1. Website name at the top + 2. By Rajvardhan beneath */}
          <div className="text-center">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
              {BRAND_CONFIG.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">
              {BRAND_CONFIG.author}
            </p>
          </div>

          {mode === 'complete-profile' ? (
            <form onSubmit={handleCompleteProfile} className="mt-7 space-y-5" noValidate>
              <div className="text-center">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Set your Username & Class
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Signed in with {currentUser?.email}
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-username"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="mt-1.5 block h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-normal text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  6–30 characters · letters, numbers, dots, or underscores
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Class
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2.5">
                  {CLASS_OPTIONS.map((cls) => {
                    const active = selectedClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => handlePickClass(cls)}
                        className={`flex h-11 items-center justify-center rounded-xl border text-sm font-semibold transition-colors ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Enter Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="h-9 w-full text-xs font-medium text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Use a different Google account
              </button>
            </form>
          ) : (
            <div className="mt-8 space-y-6">
              {/* Always-available Class selection before signing in */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Class
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2.5">
                  {CLASS_OPTIONS.map((cls) => {
                    const active = selectedClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => handlePickClass(cls)}
                        className={`flex h-12 items-center justify-center rounded-xl border text-sm font-semibold transition-colors ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleLogin}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              <p className="text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Your tasks, tracker, and progress reports stay saved privately on your Google
                account. Select any class above to switch anytime.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
