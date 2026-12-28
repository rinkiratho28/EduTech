import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckSquare,
  LogOut,
  Moon,
  Sun,
  Target,
  UserCircle2,
} from 'lucide-react';
import { BRAND_CONFIG, CLASS_OPTIONS, type ClassLevel } from '../config/syllabus';
import type { StudentProfile, TodoDayRecord, TrackerRecord } from '../types/models';
import { computeProgressSummary } from '../lib/exportReport';
import { formatReadableDate, getTodayDateKey } from '../lib/date';

interface DashboardPageProps {
  profile: StudentProfile;
  todayTodo: TodoDayRecord | null;
  trackerRecords: TrackerRecord[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onChangeClass: (newClass: ClassLevel) => Promise<void>;
  onOpenTodo: () => void;
  onOpenTracker: () => void;
  onOpenContent: () => void;
  onOpenProgress: () => void;
  onLogout: () => Promise<void>;
}

export function DashboardPage({
  profile,
  todayTodo,
  trackerRecords,
  darkMode,
  onToggleDarkMode,
  onChangeClass,
  onOpenTodo,
  onOpenTracker,
  onOpenContent,
  onOpenProgress,
  onLogout,
}: DashboardPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [updatingClass, setUpdatingClass] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  const classRecords = trackerRecords.filter((r) => r.className === profile.selectedClass);
  const summary = computeProgressSummary(classRecords);
  const todayTasks = todayTodo?.tasks ?? [];
  const todayDone = todayTasks.filter((t) => t.completed).length;
  const todayKey = getTodayDateKey();

  async function handleSelectClass(cls: ClassLevel) {
    if (cls === profile.selectedClass) return;
    setUpdatingClass(true);
    try {
      await onChangeClass(cls);
    } finally {
      setUpdatingClass(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Dashboard Header: Top-left Username + Class | Top-right Website Name + Progress Icon + Profile Menu */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Top-left: Student username + selected class slightly below */}
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold leading-tight text-slate-900 dark:text-white sm:text-lg">
              {profile.username}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {profile.selectedClass}
            </p>
          </div>

          {/* Top-right: Website name + Progress Report icon + Account menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <span className="hidden font-display text-base font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:inline">
              {BRAND_CONFIG.name}
            </span>

            <button
              type="button"
              onClick={onOpenProgress}
              aria-label="Open Progress Report"
              title="Progress Report"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400 dark:hover:bg-slate-700"
            >
              <BarChart3 className="h-5 w-5" />
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <UserCircle2 className="h-5 w-5" />
              </button>

              {menuOpen ? (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {profile.username}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {profile.email}
                    </p>
                  </div>

                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Switch Class
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {CLASS_OPTIONS.map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          disabled={updatingClass}
                          onClick={() => handleSelectClass(cls)}
                          className={`h-8 rounded-lg text-xs font-semibold transition-colors ${
                            profile.selectedClass === cls
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {cls.replace('Class ', '')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleDarkMode();
                        setMenuOpen(false);
                      }}
                      className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                      <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl animate-page-enter px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Mobile brand caption + greeting */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 sm:hidden">
              {BRAND_CONFIG.name}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Study Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {formatReadableDate(todayKey)} · {profile.selectedClass}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProgress}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:text-indigo-400"
          >
            <BarChart3 className="h-4 w-4" />
            <span>View Progress Report</span>
          </button>
        </div>

        {/* Three prominent main dashboard actions */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* 1. To-Do List */}
          <button
            type="button"
            onClick={onOpenTodo}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs transition-all hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <CheckSquare className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                To-Do List
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Plan daily study tasks by date with automatic weekday tracking and saved checkboxes.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
              <span className="tabular-nums">
                {todayTasks.length > 0
                  ? `${todayDone} / ${todayTasks.length} done today`
                  : 'No tasks saved today'}
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>

          {/* 2. Tracker */}
          <button
            type="button"
            onClick={onOpenTracker}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs transition-all hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                Tracker
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Record chapter-wise status across Science, Maths, SST, English, and AI.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-teal-600 dark:border-slate-800 dark:text-teal-400">
              <span className="tabular-nums">
                {summary.total > 0
                  ? `${summary.overallPercent}% overall progress`
                  : 'Start tracking chapters'}
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>

          {/* 3. Content */}
          <button
            type="button"
            onClick={onOpenContent}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs transition-all hover:border-violet-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <BookOpen className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                Content
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Access organized notes, solutions, formulas, mind maps, and revision resources.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-violet-600 dark:border-slate-800 dark:text-violet-400">
              <span>5 subjects available</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        </div>

        {/* Clean real-data summary strip */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {profile.selectedClass} Progress Snapshot
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Calculated from your saved records
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {summary.completed}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                Completed
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="font-mono text-2xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                {summary.partial}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                Partial
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="font-mono text-2xl font-semibold tabular-nums text-red-600 dark:text-red-400">
                {summary.pending}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                Pending
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="font-mono text-2xl font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                {summary.overallPercent}%
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                Overall Score
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
