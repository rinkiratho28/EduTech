import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  formatReadableDate,
  getTodayDateKey,
  getWeekdayFromDateKey,
} from '../lib/date';
import { parseFriendlyError } from '../lib/firebase';
import { loadTodoForDate, saveTodoForDate } from '../services/firestoreService';
import { VALIDATION, type StudentProfile, type TodoDayRecord, type TodoTask } from '../types/models';

interface TodoListPageProps {
  profile: StudentProfile;
  onBack: () => void;
  onTodaySaved: (record: TodoDayRecord) => void;
}

function makeTaskId(): string {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function TodoListPage({ profile, onBack, onTodaySaved }: TodoListPageProps) {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateKey);
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const weekday = getWeekdayFromDateKey(selectedDate);
  const completedCount = tasks.filter((t) => t.completed && t.text.trim().length > 0).length;
  const nonEmptyCount = tasks.filter((t) => t.text.trim().length > 0).length;

  useEffect(() => {
    let active = true;
    async function fetchDay() {
      setLoading(true);
      setError('');
      setNotice('');
      try {
        const record = await loadTodoForDate(profile.userId, selectedDate);
        if (!active) return;
        if (record && record.tasks.length > 0) {
          setTasks(record.tasks);
        } else {
          setTasks([{ id: makeTaskId(), text: '', completed: false }]);
        }
        setDirty(false);
      } catch (err) {
        if (!active) return;
        setError(parseFriendlyError(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchDay();
    return () => {
      active = false;
    };
  }, [profile.userId, selectedDate]);

  function handleDateChange(newDate: string) {
    if (!newDate) return;
    setSelectedDate(newDate);
  }

  function handleAddTask() {
    if (tasks.length >= VALIDATION.MAX_TASKS_PER_DAY) {
      setError(`Maximum ${VALIDATION.MAX_TASKS_PER_DAY} tasks allowed per date.`);
      return;
    }
    setTasks((prev) => [...prev, { id: makeTaskId(), text: '', completed: false }]);
    setDirty(true);
    setNotice('');
  }

  function handleUpdateTaskText(id: string, text: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, text: text.slice(0, VALIDATION.MAX_TASK_LENGTH) } : task
      )
    );
    setDirty(true);
    setNotice('');
  }

  function handleToggleTask(id: string) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
    setDirty(true);
    setNotice('');
  }

  function handleRemoveTask(id: string) {
    setTasks((prev) => {
      const filtered = prev.filter((task) => task.id !== id);
      return filtered.length > 0 ? filtered : [{ id: makeTaskId(), text: '', completed: false }];
    });
    setDirty(true);
    setNotice('');
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const saved = await saveTodoForDate(profile.userId, selectedDate, tasks);
      setTasks(
        saved.tasks.length > 0
          ? saved.tasks
          : [{ id: makeTaskId(), text: '', completed: false }]
      );
      setDirty(false);
      if (selectedDate === getTodayDateKey()) {
        onTodaySaved(saved);
      }
      setNotice(
        saved.tasks.length > 0
          ? `Saved ${saved.tasks.length} ${saved.tasks.length === 1 ? 'task' : 'tasks'} for ${weekday}, ${formatReadableDate(selectedDate)}.`
          : `Cleared saved tasks for ${weekday}, ${formatReadableDate(selectedDate)}.`
      );
    } catch (err) {
      setError(parseFriendlyError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageHeader
        title="My To-Do List"
        subtitle={`${profile.username} · ${profile.selectedClass}`}
        onBack={onBack}
        backLabel="Dashboard"
      />

      <main className="mx-auto max-w-3xl animate-page-enter px-4 py-6 sm:px-6 sm:py-8">
        {/* Date Picker & Automatic Weekday Panel */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label
                htmlFor="todo-date-picker"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Select Date</span>
              </label>
              <input
                id="todo-date-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 dark:border-indigo-900/60 dark:bg-indigo-950/40">
              <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                Day of week (auto-calculated)
              </p>
              <p className="font-display text-lg font-bold text-indigo-900 dark:text-indigo-100">
                {weekday}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>{formatReadableDate(selectedDate)}</span>
            <span className="font-mono tabular-nums">
              {completedCount} / {nonEmptyCount} completed
              {dirty ? ' · Unsaved changes' : ''}
            </span>
          </div>
        </section>

        {/* Task List Section */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Tasks for {weekday}
            </h2>
            <button
              type="button"
              onClick={handleAddTask}
              disabled={loading || tasks.length >= VALIDATION.MAX_TASKS_PER_DAY}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Task</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-3 py-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {tasks.map((task, idx) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-2.5 rounded-xl border p-2 transition-colors sm:gap-3 sm:p-2.5 ${
                    task.completed
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-slate-50/70 focus-within:border-indigo-400 focus-within:bg-white dark:border-slate-700/80 dark:bg-slate-800/50 dark:focus-within:bg-slate-800'
                  }`}
                >
                  {/* Auto number */}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white font-mono text-xs font-semibold tabular-nums text-slate-600 shadow-xs dark:bg-slate-900 dark:text-slate-300">
                    {idx + 1}
                  </span>

                  {/* Accessible touch-friendly checkbox */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`Mark task ${idx + 1} as ${task.completed ? 'incomplete' : 'complete'}`}
                    onClick={() => handleToggleTask(task.id)}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                      task.completed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-indigo-400 dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </button>

                  {/* Editable task text */}
                  <input
                    type="text"
                    value={task.text}
                    onChange={(e) => handleUpdateTaskText(task.id, e.target.value)}
                    placeholder={`Write task ${idx + 1}...`}
                    aria-label={`Task ${idx + 1} description`}
                    className={`h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400 ${
                      task.completed
                        ? 'text-slate-500 line-through dark:text-slate-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  />

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveTask(task.id)}
                    aria-label={`Remove task ${idx + 1}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {error ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {notice ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : null}

          {/* Prominent Save button at the bottom */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save Tasks</span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="h-12 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Back to Dashboard
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
