import { geminiService } from './index';
import * as prompts from './prompts';
import {
  RecordGenerationRequest,
  RecordGenerationResult,
  NEIS_CHAR_LIMITS,
  CumulativeRecord,
} from '@/types/records';
import { StudentCharacteristics } from '@/types/student';

export const recordGenerator = {
  // 자율활동
  async generateAutonomous(
    request: RecordGenerationRequest,
    grade: number
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createAutonomousPrompt({
      grade,
      activities: request.referenceData.activityLogs.filter(
        (a) => a.category === 'autonomous'
      ),
      characteristics: request.referenceData.characteristics || {
        personality: [],
        strengths: [],
        interests: [],
        learningStyle: '',
        socialSkills: [],
      },
      focusAreas: request.options.focusAreas,
      targetLength: request.options.targetLength,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.autonomous);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 동아리활동
  async generateClub(
    request: RecordGenerationRequest,
    grade: number,
    clubName: string
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createClubPrompt({
      grade,
      clubName,
      activities: request.referenceData.activityLogs.filter(
        (a) => a.category === 'club'
      ),
      characteristics: request.referenceData.characteristics || {
        personality: [],
        strengths: [],
        interests: [],
        learningStyle: '',
        socialSkills: [],
      },
      targetLength: request.options.targetLength,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.club);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 봉사활동
  async generateVolunteer(
    request: RecordGenerationRequest,
    grade: number,
    schoolHours: number,
    outsideHours: number
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createVolunteerPrompt({
      grade,
      schoolHours,
      outsideHours,
      activities: request.referenceData.activityLogs.filter(
        (a) => a.category === 'volunteer'
      ),
      characteristics: request.referenceData.characteristics || {
        personality: [],
        strengths: [],
        interests: [],
        learningStyle: '',
        socialSkills: [],
      },
      targetLength: request.options.targetLength,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.volunteer);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 진로활동
  async generateCareer(
    request: RecordGenerationRequest,
    grade: number,
    careerHope?: string
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createCareerPrompt({
      grade,
      careerHope,
      activities: request.referenceData.activityLogs.filter(
        (a) => a.category === 'career'
      ),
      characteristics: request.referenceData.characteristics || {
        personality: [],
        strengths: [],
        interests: [],
        learningStyle: '',
        socialSkills: [],
      },
      targetLength: request.options.targetLength,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.career);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 행동특성 및 종합의견
  async generateBehavior(
    request: RecordGenerationRequest,
    grade: number,
    semester: 1 | 2,
    cumulativeRecords: CumulativeRecord[],
    previousRecord?: string
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createBehaviorPrompt({
      grade,
      semester,
      characteristics: request.referenceData.characteristics || {
        personality: [],
        strengths: [],
        interests: [],
        learningStyle: '',
        socialSkills: [],
      },
      cumulativeRecords,
      activities: request.referenceData.activityLogs,
      previousRecord,
      targetLength: request.options.targetLength,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.behaviorTotal);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 누가기록
  async generateCumulativeRecord(
    date: string,
    category: string,
    observation: string,
    grade: number,
    characteristics: StudentCharacteristics
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createCumulativeRecordPrompt({
      grade,
      date,
      category,
      observation,
      characteristics,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.cumulativeRecord);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 교과별 종합의견
  async generateSubjectComment(
    request: RecordGenerationRequest,
    grade: number,
    semester: 1 | 2,
    subject: string,
    assessmentResults: { name: string; score: number; maxScore: number; level: string }[]
  ): Promise<RecordGenerationResult> {
    const prompt = prompts.createSubjectCommentPrompt({
      grade,
      semester,
      subject,
      characteristics: request.referenceData.characteristics || {
        personality: [],
        strengths: [],
        interests: [],
        learningStyle: '',
        socialSkills: [],
      },
      assessmentResults,
      activities: request.referenceData.activityLogs.filter(
        (a) => a.tags?.includes(subject)
      ),
      targetLength: request.options.targetLength,
    });

    const content = await geminiService.generateWithRetry(prompt);
    const cleaned = this.cleanContent(content, NEIS_CHAR_LIMITS.subjectComment);

    return {
      content: cleaned,
      characterCount: cleaned.length,
      keywords: this.extractKeywords(cleaned),
      suggestions: [],
    };
  },

  // 일괄 생성
  async generateBatch<T>(
    items: { id: string; data: T }[],
    generator: (item: T) => Promise<RecordGenerationResult>,
    onProgress?: (current: number, total: number) => void
  ): Promise<Map<string, RecordGenerationResult>> {
    const results = new Map<string, RecordGenerationResult>();
    const batchSize = 3;

    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);

      await Promise.all(
        batch.map(async (item) => {
          try {
            const result = await generator(item.data);
            results.set(item.id, result);
          } catch (error) {
            console.error(`Failed to generate for ${item.id}:`, error);
            results.set(item.id, {
              content: '',
              characterCount: 0,
              keywords: [],
              suggestions: ['생성 실패'],
            });
          }
        })
      );

      onProgress?.(Math.min(i + batchSize, items.length), items.length);

      // API 속도 제한 대응
      if (i + batchSize < items.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    return results;
  },

  // 유틸리티 함수들
  cleanContent(content: string, maxLength: number): string {
    // 마크다운 제거
    let cleaned = content
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/^#+\s/gm, '')
      .replace(/^[-*]\s/gm, '')
      .trim();

    // 글자수 제한
    if (cleaned.length > maxLength) {
      // 문장 단위로 자르기
      const sentences = cleaned.match(/[^.!?]+[.!?]+/g) || [cleaned];
      cleaned = '';
      for (const sentence of sentences) {
        if (cleaned.length + sentence.length <= maxLength) {
          cleaned += sentence;
        } else {
          break;
        }
      }
    }

    return cleaned.trim();
  },

  extractKeywords(content: string): string[] {
    const keywords: string[] = [];
    const patterns = [
      { regex: /리더십/g, keyword: '리더십' },
      { regex: /협력/g, keyword: '협력' },
      { regex: /창의/g, keyword: '창의성' },
      { regex: /배려/g, keyword: '배려' },
      { regex: /성실/g, keyword: '성실' },
      { regex: /적극/g, keyword: '적극성' },
      { regex: /참여/g, keyword: '참여' },
      { regex: /성장/g, keyword: '성장' },
      { regex: /발전/g, keyword: '발전' },
      { regex: /노력/g, keyword: '노력' },
      { regex: /소통/g, keyword: '소통' },
      { regex: /책임/g, keyword: '책임감' },
    ];

    patterns.forEach(({ regex, keyword }) => {
      if (regex.test(content)) {
        keywords.push(keyword);
      }
    });

    return [...new Set(keywords)];
  },
};
