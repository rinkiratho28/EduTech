import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BRAND_CONFIG } from '../config/syllabus';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  backLabel?: string;
  rightAction?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
  rightAction,
}: PageHeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>

          <div className="min-w-0">
            <h1 className="truncate font-display text-base font-bold leading-tight text-slate-900 dark:text-white sm:text-lg">
              {title}
            </h1>
            {subtitle ? (
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {rightAction ?? (
            <span className="hidden font-display text-sm font-extrabold text-indigo-600 dark:text-indigo-400 sm:inline">
              {BRAND_CONFIG.name}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
