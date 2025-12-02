import { create } from 'zustand';
import {
  CreativeActivityRecord,
  BehaviorRecord,
  SubjectRecord,
  RecordStats,
  CumulativeRecord,
} from '@/types/records';
import {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  COLLECTIONS,
  recordQueries,
} from '@/services/firebase/firestore';

interface RecordState {
  creativeRecords: CreativeActivityRecord[];
  behaviorRecords: BehaviorRecord[];
  subjectRecords: SubjectRecord[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCreativeRecords: (teacherId: string, year: number) => Promise<void>;
  fetchBehaviorRecords: (teacherId: string, year: number) => Promise<void>;
  fetchSubjectRecords: (teacherId: string, year: number) => Promise<void>;

  saveCreativeRecord: (record: Omit<CreativeActivityRecord, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  saveBehaviorRecord: (record: Omit<BehaviorRecord, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  saveSubjectRecord: (record: Omit<SubjectRecord, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;

  updateCreativeRecord: (id: string, data: Partial<CreativeActivityRecord>) => Promise<void>;
  updateBehaviorRecord: (id: string, data: Partial<BehaviorRecord>) => Promise<void>;
  updateSubjectRecord: (id: string, data: Partial<SubjectRecord>) => Promise<void>;

  addCumulativeRecord: (behaviorRecordId: string, record: CumulativeRecord) => Promise<void>;
  updateCumulativeRecord: (behaviorRecordId: string, record: CumulativeRecord) => Promise<void>;
  deleteCumulativeRecord: (behaviorRecordId: string, recordId: string) => Promise<void>;

  getRecordStats: (studentCount: number) => RecordStats;
  getStudentCreativeRecord: (studentId: string, year: number, semester: 1 | 2) => CreativeActivityRecord | undefined;
  getStudentBehaviorRecord: (studentId: string, year: number, semester: 1 | 2) => BehaviorRecord | undefined;

  clearError: () => void;
}

export const useRecordStore = create<RecordState>((set, get) => ({
  creativeRecords: [],
  behaviorRecords: [],
  subjectRecords: [],
  isLoading: false,
  error: null,

  fetchCreativeRecords: async (teacherId: string, year: number) => {
    set({ isLoading: true, error: null });
    try {
      const records = await getDocuments<CreativeActivityRecord>(
        COLLECTIONS.CREATIVE_RECORDS,
        recordQueries.getByTeacher(teacherId, year)
      );
      set({ creativeRecords: records, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : '창체 기록을 불러오는데 실패했습니다.';
      set({ error: message, isLoading: false });
    }
  },

  fetchBehaviorRecords: async (teacherId: string, year: number) => {
    set({ isLoading: true, error: null });
    try {
      const records = await getDocuments<BehaviorRecord>(
        COLLECTIONS.BEHAVIOR_RECORDS,
        recordQueries.getByTeacher(teacherId, year)
      );
      set({ behaviorRecords: records, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : '행동특성 기록을 불러오는데 실패했습니다.';
      set({ error: message, isLoading: false });
    }
  },

  fetchSubjectRecords: async (teacherId: string, year: number) => {
    set({ isLoading: true, error: null });
    try {
      const records = await getDocuments<SubjectRecord>(
        COLLECTIONS.SUBJECT_RECORDS,
        recordQueries.getByTeacher(teacherId, year)
      );
      set({ subjectRecords: records, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : '교과 기록을 불러오는데 실패했습니다.';
      set({ error: message, isLoading: false });
    }
  },

  saveCreativeRecord: async (record) => {
    set({ isLoading: true, error: null });
    try {
      const id = await createDocument(COLLECTIONS.CREATIVE_RECORDS, record);
      const newRecord = { id, ...record } as CreativeActivityRecord;
      set((state) => ({
        creativeRecords: [...state.creativeRecords, newRecord],
        isLoading: false,
      }));
      return id;
    } catch (error) {
      const message = error instanceof Error ? error.message : '창체 기록 저장에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  saveBehaviorRecord: async (record) => {
    set({ isLoading: true, error: null });
    try {
      const id = await createDocument(COLLECTIONS.BEHAVIOR_RECORDS, record);
      const newRecord = { id, ...record } as BehaviorRecord;
      set((state) => ({
        behaviorRecords: [...state.behaviorRecords, newRecord],
        isLoading: false,
      }));
      return id;
    } catch (error) {
      const message = error instanceof Error ? error.message : '행동특성 기록 저장에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  saveSubjectRecord: async (record) => {
    set({ isLoading: true, error: null });
    try {
      const id = await createDocument(COLLECTIONS.SUBJECT_RECORDS, record);
      const newRecord = { id, ...record } as SubjectRecord;
      set((state) => ({
        subjectRecords: [...state.subjectRecords, newRecord],
        isLoading: false,
      }));
      return id;
    } catch (error) {
      const message = error instanceof Error ? error.message : '교과 기록 저장에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateCreativeRecord: async (id: string, data: Partial<CreativeActivityRecord>) => {
    set({ isLoading: true, error: null });
    try {
      await updateDocument(COLLECTIONS.CREATIVE_RECORDS, id, data);
      set((state) => ({
        creativeRecords: state.creativeRecords.map((r) =>
          r.id === id ? { ...r, ...data } : r
        ),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : '창체 기록 수정에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateBehaviorRecord: async (id: string, data: Partial<BehaviorRecord>) => {
    set({ isLoading: true, error: null });
    try {
      await updateDocument(COLLECTIONS.BEHAVIOR_RECORDS, id, data);
      set((state) => ({
        behaviorRecords: state.behaviorRecords.map((r) =>
          r.id === id ? { ...r, ...data } : r
        ),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : '행동특성 기록 수정에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateSubjectRecord: async (id: string, data: Partial<SubjectRecord>) => {
    set({ isLoading: true, error: null });
    try {
      await updateDocument(COLLECTIONS.SUBJECT_RECORDS, id, data);
      set((state) => ({
        subjectRecords: state.subjectRecords.map((r) =>
          r.id === id ? { ...r, ...data } : r
        ),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : '교과 기록 수정에 실패했습니다.';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  addCumulativeRecord: async (behaviorRecordId: string, record: CumulativeRecord) => {
    const { behaviorRecords } = get();
    const behaviorRecord = behaviorRecords.find((r) => r.id === behaviorRecordId);

    if (!behaviorRecord) return;

    const updatedRecords = [...behaviorRecord.cumulativeRecords, record];

    await updateDocument(COLLECTIONS.BEHAVIOR_RECORDS, behaviorRecordId, {
      cumulativeRecords: updatedRecords,
    });

    set((state) => ({
      behaviorRecords: state.behaviorRecords.map((r) =>
        r.id === behaviorRecordId
          ? { ...r, cumulativeRecords: updatedRecords }
          : r
      ),
    }));
  },

  updateCumulativeRecord: async (behaviorRecordId: string, record: CumulativeRecord) => {
    const { behaviorRecords } = get();
    const behaviorRecord = behaviorRecords.find((r) => r.id === behaviorRecordId);

    if (!behaviorRecord) return;

    const updatedRecords = behaviorRecord.cumulativeRecords.map((r) =>
      r.id === record.id ? record : r
    );

    await updateDocument(COLLECTIONS.BEHAVIOR_RECORDS, behaviorRecordId, {
      cumulativeRecords: updatedRecords,
    });

    set((state) => ({
      behaviorRecords: state.behaviorRecords.map((r) =>
        r.id === behaviorRecordId
          ? { ...r, cumulativeRecords: updatedRecords }
          : r
      ),
    }));
  },

  deleteCumulativeRecord: async (behaviorRecordId: string, recordId: string) => {
    const { behaviorRecords } = get();
    const behaviorRecord = behaviorRecords.find((r) => r.id === behaviorRecordId);

    if (!behaviorRecord) return;

    const updatedRecords = behaviorRecord.cumulativeRecords.filter(
      (r) => r.id !== recordId
    );

    await updateDocument(COLLECTIONS.BEHAVIOR_RECORDS, behaviorRecordId, {
      cumulativeRecords: updatedRecords,
    });

    set((state) => ({
      behaviorRecords: state.behaviorRecords.map((r) =>
        r.id === behaviorRecordId
          ? { ...r, cumulativeRecords: updatedRecords }
          : r
      ),
    }));
  },

  getRecordStats: (studentCount: number): RecordStats => {
    const { creativeRecords, behaviorRecords, subjectRecords } = get();

    const countByStatus = (records: { status: string }[]) =>
      records.filter((r) => r.status === 'final').length;

    return {
      behavior: {
        completed: countByStatus(behaviorRecords),
        total: studentCount,
      },
      autonomous: {
        completed: creativeRecords.filter(
          (r) => r.autonomous.content && r.status === 'final'
        ).length,
        total: studentCount,
      },
      club: {
        completed: creativeRecords.filter(
          (r) => r.club.content && r.status === 'final'
        ).length,
        total: studentCount,
      },
      volunteer: {
        completed: creativeRecords.filter(
          (r) => r.volunteer.content && r.status === 'final'
        ).length,
        total: studentCount,
      },
      career: {
        completed: creativeRecords.filter(
          (r) => r.career.content && r.status === 'final'
        ).length,
        total: studentCount,
      },
      subject: {
        completed: countByStatus(subjectRecords),
        total: studentCount * 6, // 주요 교과 수
      },
    };
  },

  getStudentCreativeRecord: (studentId: string, year: number, semester: 1 | 2) => {
    return get().creativeRecords.find(
      (r) => r.studentId === studentId && r.year === year && r.semester === semester
    );
  },

  getStudentBehaviorRecord: (studentId: string, year: number, semester: 1 | 2) => {
    return get().behaviorRecords.find(
      (r) => r.studentId === studentId && r.year === year && r.semester === semester
    );
  },

  clearError: () => set({ error: null }),
}));
