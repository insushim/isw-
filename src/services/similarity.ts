// 자카드 유사도 계산
function jaccardSimilarity(str1: string, str2: string): number {
  const set1 = new Set(str1.split(''));
  const set2 = new Set(str2.split(''));

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

// n-gram 유사도 계산
function nGramSimilarity(str1: string, str2: string, n: number = 3): number {
  const getNGrams = (str: string, n: number): Set<string> => {
    const ngrams = new Set<string>();
    for (let i = 0; i <= str.length - n; i++) {
      ngrams.add(str.slice(i, i + n));
    }
    return ngrams;
  };

  const ngrams1 = getNGrams(str1, n);
  const ngrams2 = getNGrams(str2, n);

  if (ngrams1.size === 0 && ngrams2.size === 0) return 0;

  const intersection = new Set([...ngrams1].filter((x) => ngrams2.has(x)));
  const union = new Set([...ngrams1, ...ngrams2]);

  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

export interface SimilarityWarning {
  studentId1: string;
  studentId2: string;
  similarity: number;
}

export const similarityService = {
  // 두 문장의 유사도 계산
  calculateSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;

    const jaccard = jaccardSimilarity(text1, text2);
    const ngram = nGramSimilarity(text1, text2);

    // 가중 평균
    return jaccard * 0.3 + ngram * 0.7;
  },

  // 여러 학생 기록 간 유사도 검사
  checkBatchSimilarity(
    records: { studentId: string; content: string }[]
  ): SimilarityWarning[] {
    const warnings: SimilarityWarning[] = [];

    for (let i = 0; i < records.length; i++) {
      for (let j = i + 1; j < records.length; j++) {
        if (!records[i].content || !records[j].content) continue;

        const similarity = this.calculateSimilarity(
          records[i].content,
          records[j].content
        );

        if (similarity > 0.7) {
          // 70% 이상 유사시 경고
          warnings.push({
            studentId1: records[i].studentId,
            studentId2: records[j].studentId,
            similarity: Math.round(similarity * 100),
          });
        }
      }
    }

    return warnings.sort((a, b) => b.similarity - a.similarity);
  },

  // 이전 기록과의 유사도 검사
  checkWithPrevious(
    newContent: string,
    previousContents: string[]
  ): { index: number; similarity: number }[] {
    if (!newContent) return [];

    return previousContents
      .map((prev, index) => ({
        index,
        similarity: Math.round(this.calculateSimilarity(newContent, prev) * 100),
      }))
      .filter((item) => item.similarity > 50)
      .sort((a, b) => b.similarity - a.similarity);
  },

  // 유사도 수준 판단
  getSimilarityLevel(similarity: number): 'low' | 'medium' | 'high' {
    if (similarity >= 80) return 'high';
    if (similarity >= 60) return 'medium';
    return 'low';
  },

  // 유사도 경고 메시지 생성
  getSimilarityMessage(similarity: number): string {
    const level = this.getSimilarityLevel(similarity);
    switch (level) {
      case 'high':
        return `유사도 ${similarity}%: 내용이 매우 유사합니다. 수정이 필요합니다.`;
      case 'medium':
        return `유사도 ${similarity}%: 일부 내용이 유사합니다. 검토를 권장합니다.`;
      case 'low':
        return `유사도 ${similarity}%: 적절한 수준입니다.`;
    }
  },
};
