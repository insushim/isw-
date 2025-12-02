import { Timestamp } from 'firebase/firestore';

export interface BaseEntity {
  id: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type RecordStatus = 'draft' | 'review' | 'final';

export type Semester = 1 | 2;

export type Gender = 'M' | 'F';

export type RecordType = 'autonomous' | 'club' | 'volunteer' | 'career' | 'behavior' | 'subject';

export type ToneType = 'formal' | 'warm' | 'objective';

export type TargetLength = 'short' | 'medium' | 'full';

export type AchievementLevel = '매우 잘함' | '잘함' | '보통' | '노력 요함';

export type CumulativeCategory = '학습' | '생활' | '교우관계' | '특별활동' | '상담' | '기타';

export type ActivityCategory = 'autonomous' | 'club' | 'volunteer' | 'career' | 'behavior' | 'subject';
