import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Loader2,
  Save,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  getChapterGroupsFor,
  SUBJECTS,
  TRACKER_STATUSES,
  type SubjectName,
  type TrackerStatus,
} from '../config/syllabus';
import { parseFriendlyError } from '../lib/firebase';
import {
  deleteTrackerRecord,
  saveTrackerRecord,
} from '../services/firestoreService';
import { VALIDATION, type StudentProfile, type TrackerRecord } from '../types/models';

interface TrackerPageProps {
  profile: StudentProfile;
  records: TrackerRecord[];
  onBack: () => void;
  onOpenProgress: () => void;
  onRecordsChanged: (updated: TrackerRecord[]) => void;
}

const STATUS_STYLE: Record<
  TrackerStatus,
  {
    activeBtn: string;
    inactiveBtn: string;
    badgeText: string;
    rowBg: string;
  }
> = {
  Completed: {
    activeBtn: 'border-emerald-600 bg-emerald-600 text-white shadow-xs',
    inactiveBtn:
      'border-slate-200 bg-slate-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-400',
    badgeText: 'text-emerald-700 dark:text-emerald-400',
    rowBg: 'bg-emerald-500',
  },
  Partial: {
    activeBtn: 'border-amber-500 bg-amber-500 text-white shadow-xs',
    inactiveBtn:
      'border-slate-200 bg-slate-50 text-amber-700 hover:border-amber-300 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400',
    badgeText: 'text-amber-700 dark:text-amber-400',
    rowBg: 'bg-amber-500',
  },
  Pending: {
    activeBtn: 'border-red-600 bg-red-600 text-white shadow-xs',
    inactiveBtn:
      'border-slate-200 bg-slate-50 text-red-700 hover:border-red-300 hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400',
    badgeText: 'text-red-700 dark:text-red-400',
    rowBg: 'bg-red-500',
  },
};

export function TrackerPage({
  profile,
  records,
  onBack,
  onOpenProgress,
  onRecordsChanged,
}: TrackerPageProps) {
  const [subject, setSubject] = useState<SubjectName>(SUBJECTS[0].id);
  const [selectedChapter, setSelectedChapter] = useState('');
  const [customChapter, setCustomChapter] = useState('');
  const [status, setStatus] = useState<TrackerStatus>('Pending');
  const [filterSubject, setFilterSubject] = useState<SubjectName | 'All'>('All');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const chapterGroups = useMemo(
    () => getChapterGroupsFor(profile.selectedClass, subject),
    [profile.selectedClass, subject]
  );

  const configuredChapters = useMemo(
    () => chapterGroups.flatMap((group) => group.chapters),
    [chapterGroups]
  );

  const classRecords = useMemo(
    () =>
      records
        .filter((r) => r.className === profile.selectedClass)
        .sort((a, b) => {
          const s = a.subject.localeCompare(b.subject);
          return s !== 0 ? s : a.chapter.localeCompare(b.chapter);
        }),
    [records, profile.selectedClass]
  );

  const visibleRecords = useMemo(
    () =>
      filterSubject === 'All'
        ? classRecords
        : classRecords.filter((r) => r.subject === filterSubject),
    [classRecords, filterSubject]
  );

  function handleSubjectChange(nextSubject: SubjectName) {
    setSubject(nextSubject);
    setSelectedChapter('');
    setCustomChapter('');
    setError('');
    setNotice('');
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');

    const finalChapter =
      configuredChapters.length > 0 && selectedChapter !== '__custom__'
        ? selectedChapter.trim()
        : customChapter.trim();

    if (!finalChapter) {
      setError('Please select or enter a chapter name before saving.');
      return;
    }

    setSaving(true);
    try {
      const { record, updatedExisting } = await saveTrackerRecord({
        userId: profile.userId,
        className: profile.selectedClass,
        subject,
        chapter: finalChapter,
        status,
      });

      const nextList = updatedExisting
        ? records.map((r) => (r.recordId === record.recordId ? record : r))
        : [...records, record];
      onRecordsChanged(nextList);

      setNotice(
        updatedExisting
          ? `Updated "${record.chapter}" (${subject}) to ${status}.`
          : `Saved "${record.chapter}" (${subject}) as ${status}.`
      );
      if (configuredChapters.length === 0 || selectedChapter === '__custom__') {
        setCustomChapter('');
      }
    } catch (err) {
      setError(parseFriendlyError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(record: TrackerRecord, nextStatus: TrackerStatus) {
    if (record.status === nextStatus) return;
    setError('');
    setNotice('');
    try {
      const { record: saved } = await saveTrackerRecord({
        userId: profile.userId,
        className: record.className,
        subject: record.subject,
        chapter: record.chapter,
        status: nextStatus,
      });
      onRecordsChanged(records.map((r) => (r.recordId === saved.recordId ? saved : r)));
      setNotice(`Updated "${saved.chapter}" to ${nextStatus}.`);
    } catch (err) {
      setError(parseFriendlyError(err));
    }
  }

  async function handleDelete(record: TrackerRecord) {
    setDeletingId(record.recordId);
    setError('');
    setNotice('');
    try {
      await deleteTrackerRecord(profile.userId, record.recordId);
      onRecordsChanged(records.filter((r) => r.recordId !== record.recordId));
      setNotice(`Removed "${record.chapter}" from your tracker.`);
    } catch (err) {
      setError(parseFriendlyError(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageHeader
        title="Study Tracker"
        subtitle={`${profile.selectedClass} · Chapter-wise progress`}
        onBack={onBack}
        backLabel="Dashboard"
        rightAction={
          <button
            type="button"
            onClick={onOpenProgress}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Report</span>
          </button>
        }
      />

      <main className="mx-auto max-w-4xl animate-page-enter px-4 py-6 sm:px-6 sm:py-8">
        {/* Ordered Tracker Form: 1. Subject -> 2. Chapter -> 3. Status -> 4. Save */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
          noValidate
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Record Chapter Progress
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Saving the same subject and chapter updates its status automatically without duplicates.
          </p>

          <div className="mt-5 space-y-5">
            {/* 1. Select Subject (exactly 5 required subjects) */}
            <div>
              <label
                htmlFor="tracker-subject"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                1. Select Subject
              </label>
              <select
                id="tracker-subject"
                value={subject}
                onChange={(e) => handleSubjectChange(e.target.value as SubjectName)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullTitle}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Select Chapter */}
            <div>
              <label
                htmlFor="tracker-chapter-select"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                2. Select Chapter ({profile.selectedClass})
              </label>

              {configuredChapters.length > 0 ? (
                <div className="mt-1.5 space-y-2.5">
                  <select
                    id="tracker-chapter-select"
                    value={selectedChapter}
                    onChange={(e) => setSelectedChapter(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">Choose a chapter ({configuredChapters.length})...</option>
                    {chapterGroups.length > 1
                      ? chapterGroups.map((group) => (
                          <optgroup key={group.label} label={group.label}>
                            {group.chapters.map((ch) => (
                              <option key={`${group.label}::${ch}`} value={ch}>
                                {ch}
                              </option>
                            ))}
                          </optgroup>
                        ))
                      : configuredChapters.map((ch) => (
                          <option key={ch} value={ch}>
                            {ch}
                          </option>
                        ))}
                    <option value="__custom__">+ Enter custom chapter name</option>
                  </select>

                  {selectedChapter === '__custom__' ? (
                    <input
                      type="text"
                      value={customChapter}
                      onChange={(e) =>
                        setCustomChapter(e.target.value.slice(0, VALIDATION.MAX_CHAPTER_LENGTH))
                      }
                      placeholder="Type official chapter title"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  ) : null}
                </div>
              ) : (
                <div className="mt-1.5 space-y-2">
                  <input
                    id="tracker-chapter-select"
                    type="text"
                    value={customChapter}
                    onChange={(e) =>
                      setCustomChapter(e.target.value.slice(0, VALIDATION.MAX_CHAPTER_LENGTH))
                    }
                    placeholder={`Enter your ${subject} chapter title`}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    The {profile.selectedClass} {subject} syllabus dropdown is ready to be populated
                    in <span className="font-mono">src/config/syllabus.ts</span> once you provide
                    your updated NCERT chapter list. Meanwhile, you can enter and track chapters directly above.
                  </p>
                </div>
              )}
            </div>

            {/* 3. Select Status */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                3. Select Status
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-2.5">
                {TRACKER_STATUSES.map((st) => {
                  const active = status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`h-11 rounded-xl border text-xs font-semibold transition-colors sm:text-sm ${
                        active ? STATUS_STYLE[st].activeBtn : STATUS_STYLE[st].inactiveBtn
                      }`}
                    >
                      {st}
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

            {notice ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            ) : null}

            {/* 4. Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save Progress</span>
            </button>
          </div>
        </form>

        {/* Saved Chapters List */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Saved Chapters ({classRecords.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Change status directly or remove an entry
              </p>
            </div>

            <select
              aria-label="Filter saved chapters by subject"
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value as SubjectName | 'All')}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullTitle}
                </option>
              ))}
            </select>
          </div>

          {visibleRecords.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No chapters recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select a subject, chapter, and status above to begin building your progress report.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {visibleRecords.map((rec) => (
                <div
                  key={rec.recordId}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {rec.subject}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {rec.chapter}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      aria-label={`Status for ${rec.chapter}`}
                      value={rec.status}
                      onChange={(e) =>
                        handleQuickStatus(rec, e.target.value as TrackerStatus)
                      }
                      className={`h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800 ${STATUS_STYLE[rec.status].badgeText}`}
                    >
                      {TRACKER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={deletingId === rec.recordId}
                      onClick={() => handleDelete(rec)}
                      aria-label={`Delete ${rec.chapter}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      {deletingId === rec.recordId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
