import type { ClassLevel, SubjectName, TrackerStatus } from '../config/syllabus';

export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  USERNAME_REGEX: /^[a-zA-Z0-9._]{6,30}$/,
  USERNAME_MIN_LENGTH: 6,
  USERNAME_MAX_LENGTH: 30,
  PASSWORD_MIN_LENGTH: 6,
  MAX_TASKS_PER_DAY: 50,
  MAX_TASK_LENGTH: 300,
  MAX_CHAPTER_LENGTH: 160,
} as const;

export interface StudentProfile {
  userId: string;
  email: string;
  username: string;
  usernameLower: string;
  selectedClass: ClassLevel;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TodoTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface TodoDayRecord {
  dateKey: string;
  weekday: string;
  ownerId: string;
  tasks: TodoTask[];
  updatedAt?: unknown;
}

export interface TrackerRecord {
  recordId: string;
  ownerId: string;
  className: ClassLevel;
  subject: SubjectName;
  chapter: string;
  status: TrackerStatus;
  updatedAt?: unknown;
}

export type AppRoute =
  | { page: 'dashboard' }
  | { page: 'todo' }
  | { page: 'tracker' }
  | { page: 'progress' }
  | { page: 'content' }
  | { page: 'subject'; subjectSlug: string }
  | { page: 'category'; subjectSlug: string; categorySlug: string };
