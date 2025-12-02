import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  DocumentData,
  QueryConstraint,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';

// 컬렉션 이름
export const COLLECTIONS = {
  USERS: 'users',
  STUDENTS: 'students',
  CURRICULUMS: 'curriculums',
  GRADE_CURRICULUMS: 'gradeCurriculums',
  CLASS_CURRICULUMS: 'classCurriculums',
  WEEKLY_PLANS: 'weeklyPlans',
  ASSESSMENTS: 'assessments',
  STUDENT_SCORES: 'studentScores',
  CREATIVE_RECORDS: 'creativeRecords',
  BEHAVIOR_RECORDS: 'behaviorRecords',
  SUBJECT_RECORDS: 'subjectRecords',
  TEMPLATES: 'templates',
  ACTIVITY_LOGS: 'activityLogs',
} as const;

// 문서 생성
export const createDocument = async <T extends DocumentData>(
  collectionName: string,
  data: T
): Promise<string> => {
  const colRef = collection(db, collectionName);
  const docRef = await addDoc(colRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

// 문서 조회
export const getDocument = async <T>(
  collectionName: string,
  docId: string
): Promise<T | null> => {
  const docRef = doc(db, collectionName, docId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as T;
  }
  return null;
};

// 문서 목록 조회
export const getDocuments = async <T>(
  collectionName: string,
  constraints: QueryConstraint[] = []
): Promise<T[]> => {
  const colRef = collection(db, collectionName);
  const q = query(colRef, ...constraints);
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];
};

// 문서 업데이트
export const updateDocument = async <T extends DocumentData>(
  collectionName: string,
  docId: string,
  data: Partial<T>
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// 문서 삭제
export const deleteDocument = async (
  collectionName: string,
  docId: string
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await deleteDoc(docRef);
};

// 배치 쓰기 (여러 문서 동시 처리)
export const batchWrite = async (
  operations: Array<{
    type: 'create' | 'update' | 'delete';
    collection: string;
    id?: string;
    data?: DocumentData;
  }>
): Promise<void> => {
  const batch = writeBatch(db);

  for (const op of operations) {
    const colRef = collection(db, op.collection);

    if (op.type === 'create' && op.data) {
      const docRef = doc(colRef);
      batch.set(docRef, {
        ...op.data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (op.type === 'update' && op.id && op.data) {
      const docRef = doc(db, op.collection, op.id);
      batch.update(docRef, {
        ...op.data,
        updatedAt: serverTimestamp(),
      });
    } else if (op.type === 'delete' && op.id) {
      const docRef = doc(db, op.collection, op.id);
      batch.delete(docRef);
    }
  }

  await batch.commit();
};

// 쿼리 헬퍼
export const queryHelpers = {
  whereEqual: (field: string, value: unknown) => where(field, '==', value),
  whereIn: (field: string, values: unknown[]) => where(field, 'in', values),
  orderByField: (field: string, direction: 'asc' | 'desc' = 'asc') =>
    orderBy(field, direction),
  limitTo: (n: number) => limit(n),
};

// 학생 관련 쿼리
export const studentQueries = {
  getByTeacher: (teacherId: string) => [
    where('teacherId', '==', teacherId),
    orderBy('studentNumber', 'asc'),
  ],
  getByClass: (teacherId: string, grade: number, classNumber: number) => [
    where('teacherId', '==', teacherId),
    where('grade', '==', grade),
    where('classNumber', '==', classNumber),
    orderBy('studentNumber', 'asc'),
  ],
};

// 기록 관련 쿼리
export const recordQueries = {
  getByStudent: (studentId: string, year: number, semester: number) => [
    where('studentId', '==', studentId),
    where('year', '==', year),
    where('semester', '==', semester),
  ],
  getByTeacher: (teacherId: string, year: number) => [
    where('teacherId', '==', teacherId),
    where('year', '==', year),
    orderBy('updatedAt', 'desc'),
  ],
};
