import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Semester } from '@/types/common';

interface SettingsState {
  // 현재 학년도 및 학기
  currentYear: number;
  currentSemester: Semester;

  // 학교 정보
  schoolId: string | null;
  schoolName: string | null;

  // 학급 정보
  grade: number | null;
  classNumber: number | null;

  // AI 설정
  aiSettings: {
    defaultTone: 'formal' | 'warm' | 'objective';
    defaultLength: 'short' | 'medium' | 'full';
    autoSave: boolean;
    similarityThreshold: number;
  };

  // 테마
  theme: 'light' | 'dark' | 'system';

  // Actions
  setCurrentYear: (year: number) => void;
  setCurrentSemester: (semester: Semester) => void;
  setSchoolInfo: (id: string, name: string) => void;
  setClassInfo: (grade: number, classNumber: number) => void;
  setAISettings: (settings: Partial<SettingsState['aiSettings']>) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  resetSettings: () => void;
}

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;

const defaultSettings: Pick<
  SettingsState,
  | 'currentYear'
  | 'currentSemester'
  | 'schoolId'
  | 'schoolName'
  | 'grade'
  | 'classNumber'
  | 'aiSettings'
  | 'theme'
> = {
  currentYear: currentMonth >= 3 ? currentYear : currentYear - 1,
  currentSemester: currentMonth >= 9 || currentMonth < 3 ? 2 : 1,
  schoolId: null,
  schoolName: null,
  grade: null,
  classNumber: null,
  aiSettings: {
    defaultTone: 'warm',
    defaultLength: 'full',
    autoSave: true,
    similarityThreshold: 70,
  },
  theme: 'system',
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setCurrentYear: (year) => set({ currentYear: year }),

      setCurrentSemester: (semester) => set({ currentSemester: semester }),

      setSchoolInfo: (id, name) =>
        set({ schoolId: id, schoolName: name }),

      setClassInfo: (grade, classNumber) =>
        set({ grade, classNumber }),

      setAISettings: (settings) =>
        set((state) => ({
          aiSettings: { ...state.aiSettings, ...settings },
        })),

      setTheme: (theme) => set({ theme }),

      resetSettings: () => set(defaultSettings),
    }),
    {
      name: 'settings-storage',
    }
  )
);
