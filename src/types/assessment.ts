import { Timestamp } from 'firebase/firestore';
import { Semester, AchievementLevel } from './common';

export interface RubricLevel {
  score: number;
  description: string;
}

export interface RubricCriterion {
  criterion: string;
  maxScore: number;
  levels: RubricLevel[];
}

export interface Assessment {
  id: string;
  name: string;
  type: '수행평가' | '지필평가' | '관찰평가' | '포트폴리오' | '자기평가' | '동료평가';
  unit: string;
  achievementStandards: string[];

  scheduledDate: string;
  weight: number;

  rubric: RubricCriterion[];

  isCompleted: boolean;
}

export interface AssessmentPlan {
  id: string;
  classId: string;
  teacherId: string;
  year: number;
  semester: Semester;
  subject: string;

  assessments: Assessment[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CriterionScore {
  criterionIndex: number;
  score: number;
  feedback?: string;
}

export interface StudentScore {
  id: string;
  studentId: string;
  assessmentId: string;
  assessmentPlanId: string;

  scores: CriterionScore[];

  totalScore: number;
  achievementLevel: AchievementLevel;

  teacherNote?: string;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AssessmentResult {
  assessmentId: string;
  assessmentName: string;
  score: number;
  maxScore: number;
  level: string;
}
