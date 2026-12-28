import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronDown,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  FolderOpen,
  Globe2,
  Maximize2,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  getCategoryChapterGroups,
  SUBJECT_BY_SLUG,
  SUBJECTS,
  type SubjectConfig,
} from '../config/syllabus';
import { getContentResources, type ContentResource } from '../config/contentLibrary';
import type { StudentProfile } from '../types/models';

const ACCENT_CLASSES: Record<
  SubjectConfig['accent'],
  { iconBox: string; hoverBorder: string; linkText: string }
> = {
  blue: {
    iconBox: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
    hoverBorder: 'hover:border-blue-300 dark:hover:border-blue-700',
    linkText: 'text-blue-600 dark:text-blue-400',
  },
  indigo: {
    iconBox: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    hoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-700',
    linkText: 'text-indigo-600 dark:text-indigo-400',
  },
  amber: {
    iconBox: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    hoverBorder: 'hover:border-amber-300 dark:hover:border-amber-700',
    linkText: 'text-amber-600 dark:text-amber-400',
  },
  violet: {
    iconBox: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
    hoverBorder: 'hover:border-violet-300 dark:hover:border-violet-700',
    linkText: 'text-violet-600 dark:text-violet-400',
  },
  teal: {
    iconBox: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
    hoverBorder: 'hover:border-teal-300 dark:hover:border-teal-700',
    linkText: 'text-teal-600 dark:text-teal-400',
  },
};

function SubjectIcon({ slug }: { slug: string }) {
  switch (slug) {
    case 'science':
      return <FlaskConical className="h-6 w-6" />;
    case 'maths':
      return <Calculator className="h-6 w-6" />;
    case 'sst':
      return <Globe2 className="h-6 w-6" />;
    case 'english':
      return <BookOpen className="h-6 w-6" />;
    case 'ai':
      return <Cpu className="h-6 w-6" />;
    default:
      return <FileText className="h-6 w-6" />;
  }
}

function SubjectCover({
  subject,
  className = '',
}: {
  subject: SubjectConfig;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const style = ACCENT_CLASSES[subject.accent];

  if (!subject.coverImage || failed) {
    return (
      <div className={`flex items-center justify-center ${style.iconBox} ${className}`}>
        <SubjectIcon slug={subject.slug} />
      </div>
    );
  }

  return (
    <img
      src={subject.coverImage}
      alt={subject.coverAlt ?? subject.fullTitle}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

interface ContentHubPageProps {
  profile: StudentProfile;
  onBack: () => void;
  onSelectSubject: (subjectSlug: string) => void;
}

export function ContentHubPage({
  profile,
  onBack,
  onSelectSubject,
}: ContentHubPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageHeader
        title="Content"
        subtitle={`${profile.selectedClass} · Select a subject`}
        onBack={onBack}
        backLabel="Dashboard"
      />

      <main className="mx-auto max-w-5xl animate-page-enter px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Subjects
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Choose any subject to open its structured notes, sheets, solutions, and study guides.
          </p>
        </div>

        {/* Exactly 5 subject cards: Science, Maths, SST, English, AI */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECTS.map((subj) => {
            const style = ACCENT_CLASSES[subj.accent];
            const showBookArt = profile.selectedClass === 'Class 9' && Boolean(subj.coverImage);
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onSelectSubject(subj.slug)}
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${style.hoverBorder}`}
              >
                <div>
                  {showBookArt ? (
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
                      <SubjectCover
                        subject={subj}
                        className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div className="px-6 pt-6">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${style.iconBox}`}
                      >
                        <SubjectIcon slug={subj.slug} />
                      </div>
                    </div>
                  )}

                  <div className={showBookArt ? 'p-5' : 'px-6 pt-5 pb-4'}>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {subj.cardTitle}
                    </h3>
                    {profile.selectedClass === 'Class 9' && subj.bookTitle ? (
                      <p className="mt-0.5 text-xs font-medium text-slate-400 dark:text-slate-500">
                        {subj.bookTitle}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      {subj.description}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between border-t border-slate-100 px-6 py-4 text-xs font-semibold dark:border-slate-800 ${style.linkText}`}
                >
                  <span>{subj.categories.length} categories</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

interface SubjectDetailPageProps {
  profile: StudentProfile;
  subjectSlug: string;
  onBack: () => void;
  onSelectCategory: (subjectSlug: string, categorySlug: string) => void;
}

export function SubjectDetailPage({
  profile,
  subjectSlug,
  onBack,
  onSelectCategory,
}: SubjectDetailPageProps) {
  const subject = SUBJECT_BY_SLUG[subjectSlug];

  if (!subject) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <PageHeader title="Subject Not Found" onBack={onBack} backLabel="Content" />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The selected subject could not be found.
          </p>
        </main>
      </div>
    );
  }

  const style = ACCENT_CLASSES[subject.accent];
  const showBookThumb = profile.selectedClass === 'Class 9' && Boolean(subject.coverImage);

  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageHeader
        title={subject.fullTitle}
        subtitle={`${profile.selectedClass} · Content categories`}
        onBack={onBack}
        backLabel="Content"
      />

      <main className="mx-auto max-w-4xl animate-page-enter px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex items-center gap-4">
          {showBookThumb ? (
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
              <SubjectCover subject={subject} className="h-full w-full" />
            </div>
          ) : (
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.iconBox}`}>
              <SubjectIcon slug={subject.slug} />
            </div>
          )}
          <div>
            <h2 className="font-['Handlee',cursive] text-xl font-bold text-slate-900 dark:text-white">
              {subject.fullTitle}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {profile.selectedClass === 'Class 9' && subject.bookTitle
                ? `${subject.bookTitle} · ${subject.description}`
                : subject.description}
            </p>
          </div>
        </div>

        <div className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {subject.categories.map((cat, idx) => {
            const resources = getContentResources(profile.selectedClass, subject.id, cat.slug);
            const chapterGroups = getCategoryChapterGroups(
              profile.selectedClass,
              subject.id,
              cat.slug
            );
            const chapterCount = chapterGroups.reduce(
              (sum, group) => sum + group.chapters.length,
              0
            );
            const unitLabel = subject.id === 'Artificial Intelligence (AI)' ? 'units' : 'chapters';
            const countLabel =
              resources.length > 0 && chapterCount > 0
                ? `${resources.length} ready · ${chapterCount} ${unitLabel}`
                : resources.length > 0
                  ? `${resources.length} items`
                  : chapterCount > 0
                    ? `${chapterCount} ${unitLabel}`
                    : 'Coming soon';

            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onSelectCategory(subject.slug, cat.slug)}
                className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 sm:px-6"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className={`font-display text-base ${idx === 0 ? 'font-normal' : 'font-semibold'} text-slate-900 dark:text-white`}>
                      {cat.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                    {countLabel}
                  </span>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${style.linkText}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

interface CategoryDetailPageProps {
  profile: StudentProfile;
  subjectSlug: string;
  categorySlug: string;
  onBack: () => void;
}

function ResourceCard({
  item,
  linkText,
  onZoomImage,
  compact = false,
}: {
  item: ContentResource;
  linkText: string;
  onZoomImage: (resource: ContentResource) => void;
  compact?: boolean;
}) {
  return (
    <article
      className={
        compact
          ? 'rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-slate-900'
          : 'rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900'
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {item.chapter || item.updatedAt ? (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {[compact ? undefined : item.chapter, item.updatedAt].filter(Boolean).join(' · ')}
            </p>
          ) : null}
          <h3
            className={`${item.updatedAt || (!compact && item.chapter) ? 'mt-1' : ''} font-display ${compact ? 'text-base' : 'text-lg'} font-bold text-slate-900 dark:text-white`}
          >
            {item.title}
          </h3>
          {item.isPlaceholder ? (
            <p className="mt-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              Placeholder Content
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {item.pdfUrl ? (
            <>
              <button
                type="button"
                onClick={() => onZoomImage(item)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 ${linkText}`}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Full View</span>
              </button>
              <a
                href={item.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Open</span>
              </a>
              <a
                href={item.pdfUrl}
                download
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save</span>
              </a>
            </>
          ) : null}

          {item.imageUrl ? (
            <>
              <button
                type="button"
                onClick={() => onZoomImage(item)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 ${linkText}`}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Full View</span>
              </button>
              <a
                href={item.imageUrl}
                download
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save</span>
              </a>
            </>
          ) : null}

          {item.resourceUrl ? (
            <a
              href={item.resourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 ${linkText}`}
            >
              <span>Open</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>

      {item.pdfUrl ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-950">
          <object
            data={`${item.pdfUrl}#view=FitH`}
            type="application/pdf"
            aria-label={item.title}
            className="h-[460px] w-full sm:h-[560px]"
          >
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-600 shadow-xs dark:bg-slate-800 dark:text-slate-300">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                {item.pdfPages ? (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.pdfPages}-page PDF notes
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <a
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 ${linkText}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open PDF</span>
                </a>
                <a
                  href={item.pdfUrl}
                  download
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </a>
              </div>
            </div>
          </object>
          <div className="flex items-center justify-between border-t border-slate-200 bg-white/90 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FileText className="h-3.5 w-3.5" />
              {item.pdfPages ? `PDF Document · ${item.pdfPages} pages` : 'PDF Document'}
            </span>
            <button
              type="button"
              onClick={() => onZoomImage(item)}
              className={`font-semibold hover:underline ${linkText}`}
            >
              Read fullscreen
            </button>
          </div>
        </div>
      ) : null}

      {item.imageUrl ? (
        <button
          type="button"
          onClick={() => onZoomImage(item)}
          className="group relative mt-4 block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left dark:border-slate-700 dark:bg-slate-950"
          aria-label={`Open full view of ${item.title}`}
        >
          <img
            src={item.imageUrl}
            alt={item.imageAlt ?? item.title}
            className="h-auto w-full object-contain transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
            <Maximize2 className="h-3.5 w-3.5" />
            Tap to zoom
          </span>
        </button>
      ) : null}

      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {item.description}
      </p>

      {item.body && item.body.length > 0 ? (
        <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
          {item.body.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function CategoryDetailPage({
  profile,
  subjectSlug,
  categorySlug,
  onBack,
}: CategoryDetailPageProps) {
  const subject = SUBJECT_BY_SLUG[subjectSlug];
  const category = subject?.categories.find((c) => c.slug === categorySlug);

  const resources =
    subject && category
      ? getContentResources(profile.selectedClass, subject.id, category.slug)
      : [];
  const chapterGroups =
    subject && category
      ? getCategoryChapterGroups(profile.selectedClass, subject.id, category.slug)
      : [];

  // Map resources to matching chapters so uploaded items render inside their exact chapter row
  const resourcesByChapter = new Map<string, ContentResource[]>();
  const matchedChapterNames = new Set<string>();
  for (const group of chapterGroups) {
    for (const ch of group.chapters) {
      matchedChapterNames.add(ch);
    }
  }
  const unmatchedResources: ContentResource[] = [];
  for (const res of resources) {
    if (res.chapter && matchedChapterNames.has(res.chapter)) {
      const existing = resourcesByChapter.get(res.chapter) ?? [];
      existing.push(res);
      resourcesByChapter.set(res.chapter, existing);
    } else {
      unmatchedResources.push(res);
    }
  }

  // Auto-open the first chapter that already has uploaded content
  let firstAvailableRowKey: string | null = null;
  for (const group of chapterGroups) {
    for (const ch of group.chapters) {
      if ((resourcesByChapter.get(ch)?.length ?? 0) > 0) {
        firstAvailableRowKey = `${group.label}::${ch}`;
        break;
      }
    }
    if (firstAvailableRowKey) break;
  }

  const [expandedKey, setExpandedKey] = useState<string | null>(firstAvailableRowKey);
  const [lightboxItem, setLightboxItem] = useState<ContentResource | null>(null);

  useEffect(() => {
    setExpandedKey(firstAvailableRowKey);
    setLightboxItem(null);
  }, [profile.selectedClass, subjectSlug, categorySlug, firstAvailableRowKey]);

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem]);

  if (!subject || !category) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <PageHeader title="Resource Not Found" onBack={onBack} backLabel="Back" />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The requested content category could not be found.
          </p>
        </main>
      </div>
    );
  }

  const style = ACCENT_CLASSES[subject.accent];

  // Track running chapter number for Maths Part I (1–8) & Part II (9–14)
  let mathsRunningIndex = 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageHeader
        title={category.label}
        subtitle={`${profile.selectedClass} · ${subject.fullTitle}`}
        onBack={onBack}
        backLabel={subject.cardTitle}
      />

      <main className="mx-auto max-w-3xl animate-page-enter px-4 py-6 sm:px-6 sm:py-8">
        {chapterGroups.length > 0 ? (
          <div className="space-y-6">
            {unmatchedResources.length > 0 ? (
              <div className="space-y-4">
                {unmatchedResources.map((item) => (
                  <ResourceCard
                    key={item.id}
                    item={item}
                    linkText={style.linkText}
                    onZoomImage={setLightboxItem}
                  />
                ))}
              </div>
            ) : null}

            {chapterGroups.map((group) => (
              <section
                key={group.label}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/40 sm:px-6">
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {group.label}
                  </h2>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {group.chapters.map((chapter, idx) => {
                    const displayNumber =
                      subject.id === 'Mathematics' ? ++mathsRunningIndex : idx + 1;
                    const rowKey = `${group.label}::${chapter}`;
                    const isOpen = expandedKey === rowKey;
                    const showUnitPrefix = chapter.startsWith('Unit ');
                    const chapterResources = resourcesByChapter.get(chapter) ?? [];
                    const hasContent = chapterResources.length > 0;

                    return (
                      <div key={rowKey}>
                        <button
                          type="button"
                          onClick={() => setExpandedKey(isOpen ? null : rowKey)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 sm:px-6"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            {showUnitPrefix ? null : (
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold tabular-nums ${
                                  hasContent
                                    ? style.iconBox
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                              >
                                {displayNumber}
                              </span>
                            )}
                            <span className="text-sm font-medium text-slate-900 dark:text-white">
                              {chapter}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <span
                              className={`text-xs font-semibold ${
                                hasContent ? style.linkText : 'hidden font-normal text-slate-400 sm:inline'
                              }`}
                            >
                              {hasContent ? 'Available' : 'Coming soon'}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                hasContent ? style.linkText : 'text-slate-400'
                              } ${isOpen ? 'rotate-180' : ''}`}
                            />
                          </div>
                        </button>

                        {isOpen ? (
                          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/30 sm:px-6">
                            {hasContent ? (
                              <div className="space-y-4">
                                {chapterResources.map((item) => (
                                  <ResourceCard
                                    key={item.id}
                                    item={item}
                                    linkText={style.linkText}
                                    onZoomImage={setLightboxItem}
                                    compact
                                  />
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {category.label} for{' '}
                                <strong className="text-slate-700 dark:text-slate-200">
                                  {chapter}
                                </strong>{' '}
                                is coming soon. You can add its material anytime in{' '}
                                <span className="font-mono">src/config/contentLibrary.ts</span>.
                              </p>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : resources.length > 0 ? (
          <div className="space-y-4">
            {resources.map((item) => (
              <ResourceCard
                key={item.id}
                item={item}
                linkText={style.linkText}
                onZoomImage={setLightboxItem}
              />
            ))}
          </div>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${style.iconBox}`}>
              <FolderOpen className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Content Coming Soon
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {category.label} for {profile.selectedClass} {subject.fullTitle} has not been
              published yet. No placeholder textbook material has been invented.
            </p>
            <p className="mx-auto mt-4 max-w-md border-t border-slate-100 pt-4 text-xs text-slate-400 dark:border-slate-800">
              Ready to update: add structured entries under key{' '}
              <span className="font-mono text-slate-600 dark:text-slate-300">
                {`${profile.selectedClass}::${subject.id}::${category.slug}`}
              </span>{' '}
              in <span className="font-mono">src/config/contentLibrary.ts</span>.
            </p>
          </section>
        )}
      </main>

      {lightboxItem && (lightboxItem.imageUrl || lightboxItem.pdfUrl) ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white sm:text-base">
                {lightboxItem.title}
              </p>
              {lightboxItem.chapter ? (
                <p className="truncate text-xs text-slate-300">
                  {lightboxItem.chapter}
                  {lightboxItem.pdfPages ? ` · ${lightboxItem.pdfPages} pages` : ''}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {lightboxItem.pdfUrl ? (
                <a
                  href={lightboxItem.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 sm:inline-flex"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
              ) : null}
              <a
                href={lightboxItem.pdfUrl ?? lightboxItem.imageUrl}
                download
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close full view"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="flex min-h-0 flex-1 items-center justify-center overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxItem.pdfUrl ? (
              <iframe
                src={`${lightboxItem.pdfUrl}#view=FitH`}
                title={lightboxItem.title}
                className="h-full w-full max-w-5xl rounded-xl border border-slate-700 bg-white shadow-2xl"
              />
            ) : (
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.imageAlt ?? lightboxItem.title}
                className="max-h-full max-w-full rounded-xl bg-white object-contain shadow-2xl"
              />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
