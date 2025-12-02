import { Timestamp } from 'firebase/firestore';
import { Semester } from './common';

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  type: string;
  description?: string;
}

export interface SchoolCurriculum {
  id: string;
  schoolId: string;
  year: number;

  vision: string;
  goals: string[];

  characteristicPrograms: {
    name: string;
    description: string;
    relatedSubjects: string[];
  }[];

  events: SchoolEvent[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AssessmentInfo {
  id: string;
  name: string;
  type: string;
  scheduledDate: string;
  weight: number;
}

export interface SubjectPlan {
  subjectId: string;
  subjectName: string;
  yearlyHours: number;
  weeklyHours: number;

  units: {
    id: string;
    name: string;
    hours: number;
    period: { startWeek: number; endWeek: number };
    achievementStandards: string[];
    keyCompetencies: string[];
  }[];

  assessmentPlan: {
    semester: Semester;
    assessments: AssessmentInfo[];
  }[];
}

export interface CreativeActivityPlan {
  autonomous: {
    yearlyHours: number;
    activities: {
      name: string;
      hours: number;
      period: string;
      description: string;
    }[];
  };
  club: {
    yearlyHours: number;
    clubs: {
      name: string;
      hours: number;
      description: string;
    }[];
  };
  volunteer: {
    yearlyHours: number;
    activities: {
      name: string;
      hours: number;
      type: '교내' | '교외';
      description: string;
    }[];
  };
  career: {
    yearlyHours: number;
    activities: {
      name: string;
      hours: number;
      description: string;
    }[];
  };
}

export interface GradeCurriculum {
  id: string;
  schoolCurriculumId: string;
  grade: number;
  year: number;

  focus: string;
  goals: string[];

  subjectPlans: SubjectPlan[];
  creativeActivities: CreativeActivityPlan;

  monthlyThemes: {
    month: number;
    theme: string;
    keywords: string[];
  }[];

  crossCurricularTopics: {
    topic: string;
    hours: number;
    subjects: string[];
  }[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WeeklyPlan {
  id: string;
  classId: string;
  year: number;
  semester: Semester;
  week: number;
  startDate: string;
  endDate: string;

  theme?: string;

  dailySchedule: {
    day: number;
    date: string;
    isHoliday: boolean;
    holidayName?: string;
    periods: {
      period: number;
      subject: string;
      unit: string;
      topic: string;
      notes?: string;
    }[];
  }[];

  notices: string;
  homework: string[];
  materials: string[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ClassCurriculum {
  id: string;
  gradeCurriculumId: string;
  classNumber: number;
  teacherId: string;
  year: number;

  classGoals: string[];
  classRules: string[];

  weeklyPlans: WeeklyPlan[];

  classActivities: {
    name: string;
    frequency: string;
    description: string;
  }[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
}
