import { Timestamp } from 'firebase/firestore';
import { Gender, ActivityCategory } from './common';

export interface StudentCharacteristics {
  personality: string[];
  strengths: string[];
  interests: string[];
  learningStyle: string;
  socialSkills: string[];
  specialNeeds?: string;
}

export interface ActivityLog {
  id: string;
  date: string;
  category: ActivityCategory;
  content: string;
  tags: string[];
  attachments?: string[];
}

export interface Student {
  id: string;
  name: string;
  studentNumber: number;
  grade: number;
  classNumber: number;
  gender: Gender;
  teacherId: string;
  schoolId: string;
  year: number;

  characteristics: StudentCharacteristics;
  activityLogs: ActivityLog[];

  // 추가 정보
  clubName?: string;
  careerHope?: string;
  volunteerHours?: {
    school: number;
    outside: number;
  };

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface StudentFormData {
  name: string;
  studentNumber: number;
  grade: number;
  classNumber: number;
  gender: Gender;
  characteristics: StudentCharacteristics;
}
