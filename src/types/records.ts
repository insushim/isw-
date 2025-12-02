import { Timestamp } from 'firebase/firestore';
import { RecordStatus, Semester, CumulativeCategory, RecordType, ToneType, TargetLength } from './common';
import { StudentCharacteristics, ActivityLog } from './student';
import { StudentScore, AssessmentResult } from './assessment';

// NEIS 글자수 제한
export const NEIS_CHAR_LIMITS = {
  autonomous: 500,
  club: 500,
  volunteer: 500,
  career: 700,
  behaviorTotal: 500,
  subjectComment: 500,
  cumulativeRecord: 200,
} as const;

export type NEISCharLimitKey = keyof typeof NEIS_CHAR_LIMITS;

// 창의적 체험활동 기록
export interface CreativeActivityRecord {
  id: string;
  studentId: string;
  teacherId: string;
  year: number;
  semester: Semester;
  grade: number;

  autonomous: {
    content: string;
    characterCount: number;
    generatedAt?: Timestamp;
    isEdited: boolean;
    activityLogs: string[];
  };

  club: {
    clubName: string;
    content: string;
    characterCount: number;
    generatedAt?: Timestamp;
    isEdited: boolean;
    activityLogs: string[];
  };

  volunteer: {
    schoolHours: number;
    outsideHours: number;
    content: string;
    characterCount: number;
    generatedAt?: Timestamp;
    isEdited: boolean;
    activityLogs: string[];
  };

  career: {
    content: string;
    characterCount: number;
    generatedAt?: Timestamp;
    isEdited: boolean;
    activityLogs: string[];
    careerHope?: string;
  };

  status: RecordStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// 누가기록
export interface CumulativeRecord {
  id: string;
  date: string;
  category: CumulativeCategory;
  content: string;
  characterCount: number;
  isUsedInFinal: boolean;
  generatedAt?: Timestamp;
  isEdited: boolean;
}

// 행동특성 및 종합의견
export interface BehaviorRecord {
  id: string;
  studentId: string;
  teacherId: string;
  year: number;
  semester: Semester;
  grade: number;

  comprehensiveOpinion: {
    content: string;
    characterCount: number;
    generatedAt?: Timestamp;
    isEdited: boolean;
  };

  cumulativeRecords: CumulativeRecord[];

  status: RecordStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// 교과별 세부능력 및 특기사항
export interface SubjectRecord {
  id: string;
  studentId: string;
  teacherId: string;
  year: number;
  semester: Semester;
  grade: number;
  subject: string;

  content: string;
  characterCount: number;

  assessmentResults: AssessmentResult[];
  activityLogs: string[];

  generatedAt?: Timestamp;
  isEdited: boolean;
  status: RecordStatus;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// AI 생성 옵션
export interface RecordGenerationOptions {
  tone: ToneType;
  focusAreas: string[];
  excludeTopics?: string[];
  targetLength: TargetLength;
  includeGrowth: boolean;
}

// AI 생성 요청
export interface RecordGenerationRequest {
  studentId: string;
  recordType: RecordType;
  options: RecordGenerationOptions;
  referenceData: {
    activityLogs: ActivityLog[];
    assessmentResults?: StudentScore[];
    previousRecords?: string[];
    characteristics?: StudentCharacteristics;
  };
}

// AI 생성 결과
export interface RecordGenerationResult {
  content: string;
  characterCount: number;
  keywords: string[];
  suggestions: string[];
  alternativeVersions?: string[];
}

// 템플릿
export interface RecordTemplate {
  id: string;
  name: string;
  category: RecordType;
  grade: number | 'all';

  template: string;
  variables: {
    name: string;
    description: string;
    examples: string[];
  }[];

  tags: string[];
  usageCount: number;
  rating: number;

  createdBy: string;
  isPublic: boolean;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// 기록 통계
export interface RecordStats {
  behavior: { completed: number; total: number };
  autonomous: { completed: number; total: number };
  club: { completed: number; total: number };
  volunteer: { completed: number; total: number };
  career: { completed: number; total: number };
  subject: { completed: number; total: number };
}
