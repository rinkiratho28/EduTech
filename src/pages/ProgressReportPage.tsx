import { useMemo } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { BRAND_CONFIG, SUBJECTS, type TrackerStatus } from '../config/syllabus';
import {
  computeProgressSummary,
  downloadProgressCsv,
  downloadProgressPdf,
} from '../lib/exportReport';
import type { StudentProfile, TrackerRecord } from '../types/models';

interface ProgressReportPageProps {
  profile: StudentProfile;
  records: TrackerRecord[];
  onBack: () => void;
  onOpenTracker: () => void;
}

const STATUS_TEXT_CLASS: Record<TrackerStatus, string> = {
  Completed: 'text-emerald-700 dark:text-emerald-400',
  Partial: 'text-amber-700 dark:text-amber-400',
  Pending: 'text-red-700 dark:text-red-400',
};

export function ProgressReportPage({
  profile,
  records,
  onBack,
  onOpenTracker,
}: ProgressReportPageProps) {
  const classRecords = useMemo(
    () => records.filter((r) => r.className === profile.selectedClass),
    [records, profile.selectedClass]
  );

  const summary = useMemo(() => computeProgressSummary(classRecords), [classRecords]);

  const groupedBySubject = useMemo(
    () =>
      SUBJECTS.map((subj) => ({
        subject: subj.fullTitle,
        items: classRecords
          .filter((r) => r.subject === subj.id)
          .sort((a, b) => a.chapter.localeCompare(b.chapter)),
      })).filter((g) => g.items.length > 0),
    [classRecords]
  );

  const generatedOn = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageHeader
        title="Progress Report"
        subtitle={`${profile.username} · ${profile.selectedClass}`}
        onBack={onBack}
        backLabel="Dashboard"
        rightAction={
          <button
            type="button"
            onClick={() => downloadProgressPdf(profile, classRecords)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            <span>PDF</span>
          </button>
        }
      />

      <main className="print-container mx-auto max-w-4xl animate-page-enter px-4 py-6 sm:px-6 sm:py-8">
        {/* Export Action Bar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generated from your live saved records · Completed = 100%, Partial = 50%, Pending = 0%
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadProgressPdf(profile, classRecords)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={() => downloadProgressCsv(profile, classRecords)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Download CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Report Sheet */}
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {/* Header Banner */}
          <div className="border-b border-slate-200 bg-indigo-600 px-6 py-6 text-white dark:border-slate-800">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight">
                  {BRAND_CONFIG.name} Progress Report
                </h2>
                <p className="mt-1 text-xs font-medium text-indigo-100">
                  {BRAND_CONFIG.author} · {generatedOn}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-display text-lg font-bold">{profile.username}</p>
                <p className="text-xs text-indigo-100">{profile.selectedClass}</p>
              </div>
            </div>
          </div>

          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-4 border-b border-slate-200 p-6 dark:border-slate-800 sm:grid-cols-5">
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {summary.total}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Tracked
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {summary.completed}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Completed
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {summary.partial}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Partial
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">
                {summary.pending}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Pending
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                {summary.overallPercent}%
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Overall Progress
              </p>
            </div>
          </div>

          {/* Subject-wise progress breakdown */}
          <div className="border-b border-slate-200 p-6 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Subject-Wise Completion
            </h3>
            <div className="mt-4 space-y-4">
              {summary.bySubject.map((item) => (
                <div key={item.subject} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.subject}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.completed} done · {item.partial} partial · {item.pending} pending ·{' '}
                      <strong className="text-slate-900 dark:text-white">{item.percent}%</strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Grouped records table */}
          <div className="p-6">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              All Saved Chapter Records
            </h3>

            {groupedBySubject.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No chapters saved yet for {profile.selectedClass}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Add chapters in the Study Tracker and your report will populate automatically.
                </p>
                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="no-print mt-4 inline-flex h-10 items-center rounded-xl bg-teal-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  Open Study Tracker
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-6">
                {groupedBySubject.map((group) => (
                  <div key={group.subject}>
                    <h4 className="border-b border-slate-200 pb-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      {group.subject} ({group.items.length})
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <th className="py-2 pr-4">Chapter</th>
                            <th className="w-32 py-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {group.items.map((rec) => (
                            <tr key={rec.recordId}>
                              <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                                {rec.chapter}
                              </td>
                              <td
                                className={`py-2.5 text-right text-xs font-semibold ${STATUS_TEXT_CLASS[rec.status]}`}
                              >
                                {rec.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>
      </main>
    </div>
  );
}
