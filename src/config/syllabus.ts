export type ClassLevel = 'Class 8' | 'Class 9' | 'Class 10';

export type SubjectName =
  | 'Science'
  | 'Mathematics'
  | 'Social Science (SST)'
  | 'English'
  | 'Artificial Intelligence (AI)';

export type TrackerStatus = 'Completed' | 'Partial' | 'Pending';

/**
 * Single configurable brand file. Change `name` or `author` here
 * to rebrand the entire application without editing UI components.
 */
export const BRAND_CONFIG = {
  name: 'EduTech',
  author: 'By Rajvardhan',
  tagline: 'Structured Study Management for CBSE Students',
} as const;

/**
 * Strictly three supported classes.
 */
export const CLASS_OPTIONS: readonly ClassLevel[] = [
  'Class 8',
  'Class 9',
  'Class 10',
] as const;

export const TRACKER_STATUSES: readonly TrackerStatus[] = [
  'Completed',
  'Partial',
  'Pending',
] as const;

export interface ContentCategoryConfig {
  slug: string;
  label: string;
  description: string;
}

export interface ChapterGroup {
  label: string;
  chapters: string[];
}

export interface SubjectConfig {
  id: SubjectName;
  slug: string;
  /** Label shown on Content subject cards */
  cardTitle: string;
  /** Full name shown inside Study Tracker and Progress Reports */
  fullTitle: string;
  shortCode: string;
  accent: 'blue' | 'indigo' | 'amber' | 'violet' | 'teal';
  description: string;
  /** Optional textbook title shown as quiet metadata */
  bookTitle?: string;
  /** Optional cover image shown on the Content Hub card and Subject header */
  coverImage?: string;
  coverAlt?: string;
  categories: readonly ContentCategoryConfig[];
}

/**
 * Five required subjects with exact requested content categories.
 * Add or reorder categories here without rebuilding page templates.
 */
export const SUBJECTS: readonly SubjectConfig[] = [
  {
    id: 'Science',
    slug: 'science',
    cardTitle: 'Science',
    fullTitle: 'Science',
    shortCode: 'SCI',
    accent: 'blue',
    bookTitle: 'Exploration',
    coverImage: '/src/assets/images/science_exploration_cover_1798472846921.jpg',
    coverAlt: 'Exploration — Class 9 Secondary Science book cover artwork',
    description: 'Physics, chemistry, and biology concepts organized by study format.',
    categories: [
      { slug: 'notes', label: 'Notes', description: 'Structured chapter summaries and core concepts.' },
      { slug: 'short-revision-notes', label: 'Short Revision Notes', description: 'Quick bite-sized notes for rapid revision before exams.' },
      { slug: 'ncert-solutions', label: 'NCERT Solutions', description: 'Step-by-step textbook exercise and in-text solutions.' },
      { slug: 'formula-sheet', label: 'Formula Sheet', description: 'Quick reference equations, units, and constants.' },
      {
        slug: 'tagde-level-questions',
        label: 'Tagde Level ke Questions',
        description: 'Higher-order reasoning and exam-depth practice problems.',
      },
    ],
  },
  {
    id: 'Mathematics',
    slug: 'maths',
    cardTitle: 'Maths',
    fullTitle: 'Mathematics',
    shortCode: 'MTH',
    accent: 'indigo',
    bookTitle: 'Ganita Manjari',
    description: 'Number systems, algebra, geometry, and problem-solving references.',
    categories: [
      { slug: 'notes', label: 'Notes', description: 'Concept notes, worked examples, and key methods.' },
      { slug: 'ncert-solutions', label: 'NCERT Solutions', description: 'Complete step-by-step exercise solutions.' },
      { slug: 'formula-sheet', label: 'Formula Sheet', description: 'All essential algebraic and geometric formulas.' },
      { slug: 'theorem-sheet', label: 'Theorem Sheet', description: 'Formal statements, proofs, and corollaries.' },
      {
        slug: 'tagde-level-questions',
        label: 'Tagde Level ke Questions',
        description: 'Challenging multi-step and competency-based questions.',
      },
    ],
  },
  {
    id: 'Social Science (SST)',
    slug: 'sst',
    cardTitle: 'SST',
    fullTitle: 'Social Science (SST)',
    shortCode: 'SST',
    accent: 'amber',
    description: 'History, geography, political science, and economics revision tools.',
    categories: [
      { slug: 'notes', label: 'Notes', description: 'Detailed chapter notes arranged topic by topic.' },
      { slug: 'revision-notes', label: 'Revision Notes', description: 'Condensed exam-eve takeaways and bullet summaries.' },
      { slug: 'mind-maps', label: 'Mind Maps', description: 'Visual relationship maps connecting key themes.' },
      { slug: 'mnemonics', label: 'Mnemonics', description: 'Memory cues for lists, sequences, and facts.' },
      { slug: 'op-questions', label: 'OP Questions', description: 'High-priority expected and high-weightage questions.' },
      { slug: 'dates-and-events', label: 'Dates and Events', description: 'Chronological timelines and milestone references.' },
    ],
  },
  {
    id: 'English',
    slug: 'english',
    cardTitle: 'English',
    fullTitle: 'English',
    shortCode: 'ENG',
    accent: 'violet',
    bookTitle: 'Kaveri',
    coverImage: '/src/assets/images/english_kaveri_cover_1798472846236.jpg',
    coverAlt: 'Kaveri — Class 9 English book cover artwork',
    description: 'Literature prose, poetry analysis, vocabulary, and grammar guides.',
    categories: [
      { slug: 'story', label: 'Story', description: 'Structured story reading guides and plot breakdowns.' },
      { slug: 'poem-explanation', label: 'Poem Explanation', description: 'Stanza-by-stanza meanings and central ideas.' },
      { slug: 'summary', label: 'Summary', description: 'Concise chapter and poem recaps for revision.' },
      { slug: 'keywords-and-phrases', label: 'Keywords and Phrases', description: 'High-value vocabulary, idioms, and context usage.' },
      { slug: 'poetic-devices', label: 'Poetic Devices', description: 'Metaphor, alliteration, imagery, and literary devices.' },
      { slug: 'grammar', label: 'Grammar', description: 'Rules, usage patterns, and practice guides.' },
      { slug: 'ncert-solutions', label: 'NCERT Solutions', description: 'Textbook comprehension and writing solutions.' },
    ],
  },
  {
    id: 'Artificial Intelligence (AI)',
    slug: 'ai',
    cardTitle: 'AI',
    fullTitle: 'Artificial Intelligence (AI)',
    shortCode: 'AI',
    accent: 'teal',
    description: 'Foundational concepts, visual frameworks, and structured Q&A.',
    categories: [
      { slug: 'notes', label: 'Notes', description: 'Concept explanations covering units and practical applications.' },
      { slug: 'mind-maps', label: 'Mind Maps', description: 'Visual topic overviews connecting AI workflows.' },
      { slug: 'questions-and-answers', label: 'Questions and Answers', description: 'Short, long, and case-based Q&A banks.' },
    ],
  },
] as const;

export const SUBJECT_BY_ID: Record<SubjectName, SubjectConfig> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectName, SubjectConfig>
);

export const SUBJECT_BY_SLUG: Record<string, SubjectConfig> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<string, SubjectConfig>
);

/**
 * Class 9 Grouped Syllabus — populated strictly from user-provided lists.
 */
const CLASS_9_SCIENCE_GROUPS: ChapterGroup[] = [
  {
    label: 'Class 9 Science',
    chapters: [
      'Exploration: Entering the World of Secondary Science',
      'Cell: The Building Block of Life',
      'Tissues in Action',
      'Describing Motion Around Us',
      'Exploring Mixtures and their Separation',
      'How Forces Affect Motion',
      'Work, Energy, and Simple Machines',
      'Journey Inside the Atom',
      'Atomic Foundations of Matter',
      'Sound Waves: Characteristics and Applications',
      'Reproduction: How Life Continues',
      'Patterns in Life: Diversity and Classification',
      'Earth as a System: Energy, Matter, and Life',
    ],
  },
];

const CLASS_9_SST_GROUPS: ChapterGroup[] = [
  {
    label: 'Part 1 (9 Chapters)',
    chapters: [
      'Understanding Social Science',
      "Shaping of the Earth's Surface",
      'Atmosphere and Climate',
      'Early Humans and Beginning of Civilisation',
      'State and Society up to 1000 CE',
      'Democracy',
      'Elections',
      'Building Blocks in Economics: The Problem of Choice',
      'The Price Puzzle: What Drives the Market',
    ],
  },
  {
    label: 'Part 2 (6 Chapters)',
    chapters: [
      'Oceans and Life',
      'Life on Earth',
      'Resistance and Resilience (1000–1700 CE)',
      'Governance and Public Policy',
      'Managing Your Personal Finances',
      'From Ideas to Startups',
    ],
  },
];

const CLASS_9_MATHS_GROUPS: ChapterGroup[] = [
  {
    label: 'Part I (Chapters 1–8)',
    chapters: [
      'Orienting Yourself: The Use of Coordinates',
      'Introduction to Linear Polynomials',
      'The World of Numbers',
      'Exploring Algebraic Identities',
      "I'm Up and Down, and Round and Round",
      'Measuring Space: Perimeter and Area',
      'The Mathematics of Maybe: Introduction to Probability',
      'Predicting What Comes Next: Exploring Sequences and Progressions',
    ],
  },
  {
    label: 'Part II (Chapters 9–14)',
    chapters: [
      'Propositions and their Converses',
      'How Quantities Combine: Understanding Data',
      'The World of Algorithms',
      'Quadrilaterals',
      'Two Variables, One Line',
      'Math of Space: Surface Area and Volume',
    ],
  },
];

const CLASS_9_ENGLISH_PROSE: ChapterGroup = {
  label: 'Prose',
  chapters: [
    'How I Taught My Grandmother to Read',
    'The Pot Maker',
    'Winds of Change',
    'Vitamin-M',
    'The World of Limitless Possibilities',
    'Twin Melodies',
    'Carrier of Words',
    'Follow That Dream',
  ],
};

const CLASS_9_ENGLISH_POETRY: ChapterGroup = {
  label: 'Poetry',
  chapters: [
    'Bharat Our Land',
    'Gifts of Grace: Honouring Our Vocations',
    'Canvas of Soil',
    'I Cannot Remember My Mother',
    'Nine Gold Medals',
    'A Friend Found in Music',
    'Words',
    'Believe in Yourself',
  ],
};

const CLASS_9_AI_GROUPS: ChapterGroup[] = [
  {
    label: 'Part A: Employability Skills',
    chapters: [
      'Unit 1: Communication Skills-I',
      'Unit 2: Self-Management Skills-I',
      'Unit 3: ICT Skills-I',
      'Unit 4: Entrepreneurial Skills-I',
      'Unit 5: Green Skills-I',
    ],
  },
  {
    label: 'Part B: Subject-Specific Skills',
    chapters: [
      'Unit 1: AI Reflection, Project Cycle and Ethics',
      'Unit 2: Data Literacy',
      'Unit 3: Math for AI (Statistics & Probability)',
      'Unit 4: Introduction to Generative AI',
      'Unit 5: Introduction to Python',
    ],
  },
];

/**
 * Editable grouped chapter registry separated strictly by class and subject.
 * Class 8 and Class 10 remain intentionally empty until their official lists are provided.
 */
export const CHAPTER_GROUPS_BY_CLASS: Record<ClassLevel, Record<SubjectName, ChapterGroup[]>> = {
  'Class 8': {
    Science: [],
    Mathematics: [],
    'Social Science (SST)': [],
    English: [],
    'Artificial Intelligence (AI)': [],
  },
  'Class 9': {
    Science: CLASS_9_SCIENCE_GROUPS,
    Mathematics: CLASS_9_MATHS_GROUPS,
    'Social Science (SST)': CLASS_9_SST_GROUPS,
    English: [CLASS_9_ENGLISH_PROSE, CLASS_9_ENGLISH_POETRY],
    'Artificial Intelligence (AI)': CLASS_9_AI_GROUPS,
  },
  'Class 10': {
    Science: [],
    Mathematics: [],
    'Social Science (SST)': [],
    English: [],
    'Artificial Intelligence (AI)': [],
  },
};

export function getChapterGroupsFor(className: ClassLevel, subject: SubjectName): ChapterGroup[] {
  return CHAPTER_GROUPS_BY_CLASS[className]?.[subject] ?? [];
}

/**
 * Flattened chapter list helper for Study Tracker and validations.
 */
export function getChaptersFor(className: ClassLevel, subject: SubjectName): string[] {
  return getChapterGroupsFor(className, subject).flatMap((group) => group.chapters);
}

/**
 * Returns the exact chapter/unit sections to show inside a Content category page.
 * For Class 9 Science & Mathematics:
 * - Formula Sheet / Theorem Sheet -> [] (kept as Content Coming Soon)
 * For Class 9 English:
 * - Story -> Prose only
 * - Poem Explanation / Poetic Devices -> Poetry only
 * - Summary / Keywords and Phrases / NCERT Solutions -> Prose + Poetry
 * - Grammar -> [] (kept as Content Coming Soon)
 */
export function getCategoryChapterGroups(
  className: ClassLevel,
  subject: SubjectName,
  categorySlug: string
): ChapterGroup[] {
  if (
    className === 'Class 9' &&
    (subject === 'Science' || subject === 'Mathematics') &&
    (categorySlug === 'formula-sheet' || categorySlug === 'theorem-sheet')
  ) {
    return [];
  }

  if (className === 'Class 9' && subject === 'English') {
    if (categorySlug === 'grammar') return [];
    if (categorySlug === 'story') return [CLASS_9_ENGLISH_PROSE];
    if (categorySlug === 'poem-explanation' || categorySlug === 'poetic-devices') {
      return [CLASS_9_ENGLISH_POETRY];
    }
    return [CLASS_9_ENGLISH_PROSE, CLASS_9_ENGLISH_POETRY];
  }

  return getChapterGroupsFor(className, subject);
}
