import { useState, useCallback } from 'react';
import { geminiService } from '@/services/gemini';
import { recordGenerator } from '@/services/gemini/record-generator';
import {
  RecordGenerationRequest,
  RecordGenerationResult,
  CumulativeRecord,
} from '@/types/records';
import { StudentCharacteristics } from '@/types/student';

interface UseGeminiReturn {
  isGenerating: boolean;
  error: string | null;
  generateAutonomous: (
    request: RecordGenerationRequest,
    grade: number
  ) => Promise<RecordGenerationResult>;
  generateClub: (
    request: RecordGenerationRequest,
    grade: number,
    clubName: string
  ) => Promise<RecordGenerationResult>;
  generateVolunteer: (
    request: RecordGenerationRequest,
    grade: number,
    schoolHours: number,
    outsideHours: number
  ) => Promise<RecordGenerationResult>;
  generateCareer: (
    request: RecordGenerationRequest,
    grade: number,
    careerHope?: string
  ) => Promise<RecordGenerationResult>;
  generateBehavior: (
    request: RecordGenerationRequest,
    grade: number,
    semester: 1 | 2,
    cumulativeRecords: CumulativeRecord[],
    previousRecord?: string
  ) => Promise<RecordGenerationResult>;
  generateCumulativeRecord: (
    date: string,
    category: string,
    observation: string,
    grade: number,
    characteristics: StudentCharacteristics
  ) => Promise<RecordGenerationResult>;
  generateSubjectComment: (
    request: RecordGenerationRequest,
    grade: number,
    semester: 1 | 2,
    subject: string,
    assessmentResults: { name: string; score: number; maxScore: number; level: string }[]
  ) => Promise<RecordGenerationResult>;
  clearError: () => void;
}

export function useGemini(): UseGeminiReturn {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: unknown) => {
    const message = err instanceof Error ? err.message : 'AI 생성에 실패했습니다.';
    setError(message);
    throw err;
  }, []);

  const generateAutonomous = useCallback(
    async (request: RecordGenerationRequest, grade: number) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateAutonomous(request, grade);
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const generateClub = useCallback(
    async (request: RecordGenerationRequest, grade: number, clubName: string) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateClub(request, grade, clubName);
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const generateVolunteer = useCallback(
    async (
      request: RecordGenerationRequest,
      grade: number,
      schoolHours: number,
      outsideHours: number
    ) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateVolunteer(
          request,
          grade,
          schoolHours,
          outsideHours
        );
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const generateCareer = useCallback(
    async (request: RecordGenerationRequest, grade: number, careerHope?: string) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateCareer(request, grade, careerHope);
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const generateBehavior = useCallback(
    async (
      request: RecordGenerationRequest,
      grade: number,
      semester: 1 | 2,
      cumulativeRecords: CumulativeRecord[],
      previousRecord?: string
    ) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateBehavior(
          request,
          grade,
          semester,
          cumulativeRecords,
          previousRecord
        );
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const generateCumulativeRecord = useCallback(
    async (
      date: string,
      category: string,
      observation: string,
      grade: number,
      characteristics: StudentCharacteristics
    ) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateCumulativeRecord(
          date,
          category,
          observation,
          grade,
          characteristics
        );
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const generateSubjectComment = useCallback(
    async (
      request: RecordGenerationRequest,
      grade: number,
      semester: 1 | 2,
      subject: string,
      assessmentResults: { name: string; score: number; maxScore: number; level: string }[]
    ) => {
      setIsGenerating(true);
      setError(null);
      try {
        const result = await recordGenerator.generateSubjectComment(
          request,
          grade,
          semester,
          subject,
          assessmentResults
        );
        return result;
      } catch (err) {
        return handleError(err);
      } finally {
        setIsGenerating(false);
      }
    },
    [handleError]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    isGenerating,
    error,
    generateAutonomous,
    generateClub,
    generateVolunteer,
    generateCareer,
    generateBehavior,
    generateCumulativeRecord,
    generateSubjectComment,
    clearError,
  };
}
