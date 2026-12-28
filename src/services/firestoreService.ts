import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { getWeekdayFromDateKey, slugifyKey } from '../lib/date';
import type { ClassLevel, SubjectName, TrackerStatus } from '../config/syllabus';
import {
  VALIDATION,
  type StudentProfile,
  type TodoDayRecord,
  type TodoTask,
  type TrackerRecord,
} from '../types/models';

export function buildTrackerRecordId(
  className: ClassLevel,
  subject: SubjectName,
  chapter: string
): string {
  const cSlug = slugifyKey(className);
  const sSlug = slugifyKey(subject).slice(0, 18);
  const chSlug = slugifyKey(chapter).slice(0, 72) || 'chapter';
  // Simple deterministic short hash suffix to reduce collisions on very long/special names
  let hash = 0;
  const full = `${className}|${subject}|${chapter.trim().toLowerCase()}`;
  for (let i = 0; i < full.length; i += 1) {
    hash = (hash * 31 + full.charCodeAt(i)) >>> 0;
  }
  const suffix = hash.toString(36).slice(0, 6);
  return `${cSlug}_${sSlug}_${chSlug}_${suffix}`.slice(0, 120);
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const lower = username.trim().toLowerCase();
  if (!VALIDATION.USERNAME_REGEX.test(lower)) return false;
  const path = `usernames/${lower}`;
  try {
    const snap = await getDoc(doc(db, 'usernames', lower));
    return !snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getStudentProfile(userId: string): Promise<StudentProfile | null> {
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    return snap.data() as StudentProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Atomically claims a unique username reservation and creates the student's profile.
 */
export async function createStudentProfileAtomic(params: {
  userId: string;
  email: string;
  username: string;
  selectedClass: ClassLevel;
}): Promise<StudentProfile> {
  const usernameClean = params.username.trim();
  const usernameLower = usernameClean.toLowerCase();

  if (!VALIDATION.USERNAME_REGEX.test(usernameClean)) {
    throw new Error(
      'Username must be 6–30 characters using only letters, numbers, dots, or underscores.'
    );
  }

  const available = await checkUsernameAvailable(usernameLower);
  if (!available) {
    throw new Error('This username is already taken. Please choose another username.');
  }

  const userRef = doc(db, 'users', params.userId);
  const usernameRef = doc(db, 'usernames', usernameLower);
  const batch = writeBatch(db);

  batch.set(usernameRef, {
    uid: params.userId,
    createdAt: serverTimestamp(),
  });

  batch.set(userRef, {
    userId: params.userId,
    email: params.email,
    username: usernameClean,
    usernameLower,
    selectedClass: params.selectedClass,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.userId}`);
  }

  return {
    userId: params.userId,
    email: params.email,
    username: usernameClean,
    usernameLower,
    selectedClass: params.selectedClass,
  };
}

export async function updateStudentClass(
  userId: string,
  selectedClass: ClassLevel
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      selectedClass,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadTodoForDate(
  userId: string,
  dateKey: string
): Promise<TodoDayRecord | null> {
  const path = `users/${userId}/todos/${dateKey}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'todos', dateKey));
    if (!snap.exists()) return null;
    return snap.data() as TodoDayRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveTodoForDate(
  userId: string,
  dateKey: string,
  tasks: TodoTask[]
): Promise<TodoDayRecord> {
  const sanitizedTasks: TodoTask[] = tasks
    .slice(0, VALIDATION.MAX_TASKS_PER_DAY)
    .map((task) => ({
      id: task.id.slice(0, 64),
      text: task.text.trim().slice(0, VALIDATION.MAX_TASK_LENGTH),
      completed: Boolean(task.completed),
    }))
    .filter((task) => task.text.length > 0);

  const weekday = getWeekdayFromDateKey(dateKey);
  const path = `users/${userId}/todos/${dateKey}`;
  const docRef = doc(db, 'users', userId, 'todos', dateKey);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        weekday,
        tasks: sanitizedTasks,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        dateKey,
        weekday,
        ownerId: userId,
        tasks: sanitizedTasks,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return {
    dateKey,
    weekday,
    ownerId: userId,
    tasks: sanitizedTasks,
  };
}

export async function loadTrackerRecords(
  userId: string,
  className?: ClassLevel
): Promise<TrackerRecord[]> {
  const path = `users/${userId}/tracker`;
  const uid = auth.currentUser?.uid;
  if (!uid || uid !== userId) return [];

  try {
    const colRef = collection(db, 'users', userId, 'tracker');
    const q = className
      ? query(colRef, where('ownerId', '==', uid), where('className', '==', className), limit(250))
      : query(colRef, where('ownerId', '==', uid), limit(250));

    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as TrackerRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTrackerRecord(params: {
  userId: string;
  className: ClassLevel;
  subject: SubjectName;
  chapter: string;
  status: TrackerStatus;
}): Promise<{ record: TrackerRecord; updatedExisting: boolean }> {
  const cleanChapter = params.chapter.trim().slice(0, VALIDATION.MAX_CHAPTER_LENGTH);
  if (!cleanChapter) {
    throw new Error('Please select or enter a chapter name.');
  }

  const recordId = buildTrackerRecordId(params.className, params.subject, cleanChapter);
  const path = `users/${params.userId}/tracker/${recordId}`;
  const docRef = doc(db, 'users', params.userId, 'tracker', recordId);

  try {
    const existingSnap = await getDoc(docRef);
    const updatedExisting = existingSnap.exists();

    if (updatedExisting) {
      await updateDoc(docRef, {
        status: params.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        recordId,
        ownerId: params.userId,
        className: params.className,
        subject: params.subject,
        chapter: cleanChapter,
        status: params.status,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      updatedExisting,
      record: {
        recordId,
        ownerId: params.userId,
        className: params.className,
        subject: params.subject,
        chapter: cleanChapter,
        status: params.status,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTrackerRecord(userId: string, recordId: string): Promise<void> {
  const path = `users/${userId}/tracker/${recordId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'tracker', recordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
