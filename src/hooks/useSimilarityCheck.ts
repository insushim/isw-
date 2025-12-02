import { useState, useCallback, useMemo } from 'react';
import { similarityService, SimilarityWarning } from '@/services/similarity';

interface UseSimilarityCheckReturn {
  checkSimilarity: (text1: string, text2: string) => number;
  checkBatchSimilarity: (
    records: { studentId: string; content: string }[]
  ) => SimilarityWarning[];
  checkWithPrevious: (
    newContent: string,
    previousContents: string[]
  ) => { index: number; similarity: number }[];
  getSimilarityLevel: (similarity: number) => 'low' | 'medium' | 'high';
  getSimilarityMessage: (similarity: number) => string;
}

export function useSimilarityCheck(): UseSimilarityCheckReturn {
  const checkSimilarity = useCallback((text1: string, text2: string) => {
    return Math.round(similarityService.calculateSimilarity(text1, text2) * 100);
  }, []);

  const checkBatchSimilarity = useCallback(
    (records: { studentId: string; content: string }[]) => {
      return similarityService.checkBatchSimilarity(records);
    },
    []
  );

  const checkWithPrevious = useCallback(
    (newContent: string, previousContents: string[]) => {
      return similarityService.checkWithPrevious(newContent, previousContents);
    },
    []
  );

  const getSimilarityLevel = useCallback((similarity: number) => {
    return similarityService.getSimilarityLevel(similarity);
  }, []);

  const getSimilarityMessage = useCallback((similarity: number) => {
    return similarityService.getSimilarityMessage(similarity);
  }, []);

  return {
    checkSimilarity,
    checkBatchSimilarity,
    checkWithPrevious,
    getSimilarityLevel,
    getSimilarityMessage,
  };
}

// 실시간 유사도 검사를 위한 훅
interface UseRealtimeSimilarityOptions {
  currentContent: string;
  compareContents: string[];
  threshold?: number;
  enabled?: boolean;
}

interface UseRealtimeSimilarityReturn {
  maxSimilarity: number;
  similarityLevel: 'low' | 'medium' | 'high';
  warnings: { index: number; similarity: number }[];
  hasWarning: boolean;
}

export function useRealtimeSimilarity({
  currentContent,
  compareContents,
  threshold = 70,
  enabled = true,
}: UseRealtimeSimilarityOptions): UseRealtimeSimilarityReturn {
  const warnings = useMemo(() => {
    if (!enabled || !currentContent) return [];
    return similarityService.checkWithPrevious(currentContent, compareContents);
  }, [currentContent, compareContents, enabled]);

  const maxSimilarity = useMemo(() => {
    if (warnings.length === 0) return 0;
    return Math.max(...warnings.map((w) => w.similarity));
  }, [warnings]);

  const similarityLevel = useMemo(() => {
    return similarityService.getSimilarityLevel(maxSimilarity);
  }, [maxSimilarity]);

  const hasWarning = maxSimilarity >= threshold;

  return {
    maxSimilarity,
    similarityLevel,
    warnings,
    hasWarning,
  };
}
