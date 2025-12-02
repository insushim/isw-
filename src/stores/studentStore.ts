import { create } from 'zustand';
import { Student, ActivityLog } from '@/types/student';
import {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  COLLECTIONS,
  studentQueries,
} from '@/services/firebase/firestore';

interface StudentState {
  students: Student[];
  selectedStudent: Student | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchStudents: (teacherId: string) => Promise<void>;
  fetchStudentsByClass: (teacherId: string, grade: number, classNumber: number) => Promise<void>;
  addStudent: (student: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateStudent: (id: string, data: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  selectStudent: (student: Student | null) => void;
  addActivityLog: (studentId: string, log: Omit<ActivityLog, 'id'>) => Promise<void>;
  getStudent: (id: string) => Student | undefined;
  clearError: () => void;
}

export const useStudentStore = create<StudentState>((set, get) => ({
  students: [],
  selectedStudent: null,
  isLoading: false,
  error: null,

  fetchStudents: async (teacherId: string) => {
    set({ isLoading: true, error: null });
    try {
      const students = await getDocuments<Student>(
        COLLECTIONS.STUDENTS,
        studentQueries.getByTeacher(teacherId)
      );
      set({ students, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : '학생 목록을 불러오는데 실패했습니다.';
      set({ error: message, isLoading: false });
    }
  },

  fetchStudentsByClass: async (teacherId: string, grade: number, classNumber: number) => {
    set({ isLoading: true, error: null });
    try {
      const students = await getDocuments<Student>(
        COLLECTIONS.STUDENTS,
        studentQueries.getByClass(teacherId, grade, classNumber)
      );
      set({ students, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : '학생 목록을 불러오는데 실패했습니다.';
      set({ error: message, isLoading: false });
    }
  },

  addStudent: async (studentData) => {
    set({ isLoading: true, error: null });
    try {
      const id = await createDocument(COLLECTIONS.STUDENTS, {
        ...studentData,
        activityLogs: [],
      });

      // 목록 새로고침
      const { students } = get();
      const newStudent = { id, ...studentData, activityLogs: [] } as unknown as Student;
      set({ students: [...students, newStudent].sort((a, b) => a.studentNumber - b.studentNumber), isLoading: false });

      return id;
    } catch (error) {
      const message = error instanceof Error ? error.message : '학생 추가에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateStudent: async (id: string, data: Partial<Student>) => {
    set({ isLoading: true, error: null });
    try {
      await updateDocument(COLLECTIONS.STUDENTS, id, data);

      const { students, selectedStudent } = get();
      const updatedStudents = students.map((s) =>
        s.id === id ? { ...s, ...data } : s
      );

      set({
        students: updatedStudents,
        selectedStudent: selectedStudent?.id === id ? { ...selectedStudent, ...data } : selectedStudent,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '학생 정보 수정에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  deleteStudent: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await deleteDocument(COLLECTIONS.STUDENTS, id);

      const { students, selectedStudent } = get();
      set({
        students: students.filter((s) => s.id !== id),
        selectedStudent: selectedStudent?.id === id ? null : selectedStudent,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '학생 삭제에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  selectStudent: (student) => set({ selectedStudent: student }),

  addActivityLog: async (studentId: string, log: Omit<ActivityLog, 'id'>) => {
    const { students, selectedStudent } = get();
    const student = students.find((s) => s.id === studentId);

    if (!student) return;

    const newLog: ActivityLog = {
      ...log,
      id: crypto.randomUUID(),
    };

    const updatedLogs = [...student.activityLogs, newLog];

    await updateDocument(COLLECTIONS.STUDENTS, studentId, {
      activityLogs: updatedLogs,
    });

    const updatedStudents = students.map((s) =>
      s.id === studentId ? { ...s, activityLogs: updatedLogs } : s
    );

    set({
      students: updatedStudents,
      selectedStudent:
        selectedStudent?.id === studentId
          ? { ...selectedStudent, activityLogs: updatedLogs }
          : selectedStudent,
    });
  },

  getStudent: (id: string) => get().students.find((s) => s.id === id),

  clearError: () => set({ error: null }),
}));
