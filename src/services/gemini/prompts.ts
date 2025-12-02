import { StudentCharacteristics, ActivityLog } from '@/types/student';
import { CumulativeRecord } from '@/types/records';
import { TargetLength } from '@/types/common';

export const SYSTEM_CONTEXT = `
당신은 대한민국 초등학교 생활기록부 작성을 돕는 전문 AI 어시스턴트입니다.

기본 원칙:
1. 모든 문장은 "~함.", "~임.", "~음."으로 종결합니다.
2. 학생의 이름은 절대 포함하지 않습니다.
3. 구체적인 활동과 성장 과정을 기술합니다.
4. 긍정적이고 발전적인 관점으로 작성합니다.
5. 교육부 학교생활기록부 기재요령을 준수합니다.
6. 다른 학생과 비교하는 표현은 사용하지 않습니다.
7. 주관적 평가보다 객관적 사실 위주로 기술합니다.

글자수 제한:
- 자율활동: 500자
- 동아리활동: 500자
- 봉사활동: 500자
- 진로활동: 700자
- 행동특성 및 종합의견: 500자
- 교과별 세부능력 및 특기사항: 500자
`;

const getLengthGuide = (targetLength: TargetLength, max: number): string => {
  switch (targetLength) {
    case 'short':
      return `${Math.round(max * 0.6)}-${Math.round(max * 0.7)}자`;
    case 'medium':
      return `${Math.round(max * 0.8)}-${Math.round(max * 0.9)}자`;
    case 'full':
      return `${Math.round(max * 0.95)}-${max}자`;
  }
};

export const createAutonomousPrompt = (data: {
  grade: number;
  activities: ActivityLog[];
  characteristics: StudentCharacteristics;
  focusAreas: string[];
  targetLength: TargetLength;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: 자율활동 특기사항

### 학생 정보
- 학년: ${data.grade}학년
- 성격 특성: ${data.characteristics.personality.join(', ') || '정보 없음'}
- 강점: ${data.characteristics.strengths.join(', ') || '정보 없음'}

### 활동 기록
${data.activities.length > 0 ? data.activities.map((a) => `- ${a.date}: ${a.content}`).join('\n') : '- 활동 기록 없음'}

### 작성 지침
1. 중점 영역: ${data.focusAreas.length > 0 ? data.focusAreas.join(', ') : '전반적인 활동'}
2. 분량: ${getLengthGuide(data.targetLength, 500)}
3. 자율활동 영역(자치·적응, 창의주제선택활동 등)에서의 활동 내용과 성장을 기술
4. 리더십, 협력, 자기주도성 등의 역량 발달을 구체적으로 서술

### 출력 형식
오직 생활기록부 기재 내용만 출력하세요. 다른 설명이나 제목 없이 바로 내용만 작성합니다.
`;

export const createClubPrompt = (data: {
  grade: number;
  clubName: string;
  activities: ActivityLog[];
  characteristics: StudentCharacteristics;
  targetLength: TargetLength;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: 동아리활동 특기사항

### 학생 정보
- 학년: ${data.grade}학년
- 동아리명: ${data.clubName || '미지정'}
- 관심사: ${data.characteristics.interests.join(', ') || '정보 없음'}
- 강점: ${data.characteristics.strengths.join(', ') || '정보 없음'}

### 활동 기록
${data.activities.length > 0 ? data.activities.map((a) => `- ${a.date}: ${a.content}`).join('\n') : '- 활동 기록 없음'}

### 작성 지침
1. 분량: ${getLengthGuide(data.targetLength, 500)}
2. 동아리 활동에서의 구체적인 참여 내용과 역할을 기술
3. 활동을 통한 배움과 성장, 역량 발달을 서술
4. 동아리 내에서의 협력, 기여도 등을 포함

### 출력 형식
오직 생활기록부 기재 내용만 출력하세요.
`;

export const createVolunteerPrompt = (data: {
  grade: number;
  schoolHours: number;
  outsideHours: number;
  activities: ActivityLog[];
  characteristics: StudentCharacteristics;
  targetLength: TargetLength;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: 봉사활동 특기사항

### 학생 정보
- 학년: ${data.grade}학년
- 교내 봉사: ${data.schoolHours}시간
- 교외 봉사: ${data.outsideHours}시간
- 성격 특성: ${data.characteristics.personality.join(', ') || '정보 없음'}

### 활동 기록
${data.activities.length > 0 ? data.activities.map((a) => `- ${a.date}: ${a.content}`).join('\n') : '- 활동 기록 없음'}

### 작성 지침
1. 분량: ${getLengthGuide(data.targetLength, 500)}
2. 봉사활동의 구체적인 내용과 봉사 정신을 기술
3. 봉사를 통한 배려심, 나눔, 공동체 의식의 성장을 서술
4. 자발적 참여와 지속성을 강조

### 출력 형식
오직 생활기록부 기재 내용만 출력하세요.
`;

export const createCareerPrompt = (data: {
  grade: number;
  careerHope?: string;
  activities: ActivityLog[];
  characteristics: StudentCharacteristics;
  targetLength: TargetLength;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: 진로활동 특기사항

### 학생 정보
- 학년: ${data.grade}학년
- 희망 진로: ${data.careerHope || '미정'}
- 관심사: ${data.characteristics.interests.join(', ') || '정보 없음'}
- 강점: ${data.characteristics.strengths.join(', ') || '정보 없음'}

### 활동 기록
${data.activities.length > 0 ? data.activities.map((a) => `- ${a.date}: ${a.content}`).join('\n') : '- 활동 기록 없음'}

### 작성 지침
1. 분량: ${getLengthGuide(data.targetLength, 700)}
2. 진로 탐색 활동과 자기 이해 과정을 구체적으로 기술
3. 진로 희망과 관련된 노력, 관심 분야 탐구 활동을 서술
4. 진로 성숙도와 직업관 형성 과정을 포함

### 출력 형식
오직 생활기록부 기재 내용만 출력하세요.
`;

export const createBehaviorPrompt = (data: {
  grade: number;
  semester: 1 | 2;
  characteristics: StudentCharacteristics;
  cumulativeRecords: CumulativeRecord[];
  activities: ActivityLog[];
  assessmentSummary?: string;
  previousRecord?: string;
  targetLength: TargetLength;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: 행동특성 및 종합의견

### 학생 정보
- 학년: ${data.grade}학년 ${data.semester}학기
- 성격 특성: ${data.characteristics.personality.join(', ') || '정보 없음'}
- 강점: ${data.characteristics.strengths.join(', ') || '정보 없음'}
- 관심사: ${data.characteristics.interests.join(', ') || '정보 없음'}
- 사회성: ${data.characteristics.socialSkills.join(', ') || '정보 없음'}

### 누가기록
${data.cumulativeRecords.length > 0 ? data.cumulativeRecords.map((r) => `- ${r.date} [${r.category}]: ${r.content}`).join('\n') : '- 누가기록 없음'}

### 주요 활동
${data.activities.length > 0 ? data.activities.map((a) => `- ${a.date}: ${a.content}`).join('\n') : '- 활동 기록 없음'}

${data.assessmentSummary ? `### 학습 성향\n${data.assessmentSummary}` : ''}

${data.previousRecord ? `### 이전 학기 기록 (참고)\n${data.previousRecord}` : ''}

### 작성 지침
1. 분량: ${getLengthGuide(data.targetLength, 500)}
2. 학생의 인성, 학습 태도, 교우 관계, 특기 등을 종합적으로 기술
3. 한 학기 동안의 성장과 변화를 구체적으로 서술
4. 앞으로의 발전 가능성과 격려의 메시지를 포함
5. 누가기록의 내용을 자연스럽게 녹여서 작성

### 출력 형식
오직 생활기록부 기재 내용만 출력하세요.
`;

export const createCumulativeRecordPrompt = (data: {
  grade: number;
  date: string;
  category: string;
  observation: string;
  characteristics: StudentCharacteristics;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: 행동발달 누가기록

### 학생 정보
- 학년: ${data.grade}학년
- 기록 날짜: ${data.date}
- 기록 영역: ${data.category}

### 관찰 내용
${data.observation}

### 학생 특성
- 성격: ${data.characteristics.personality.join(', ') || '정보 없음'}
- 강점: ${data.characteristics.strengths.join(', ') || '정보 없음'}

### 작성 지침
1. 분량: 150-200자
2. 관찰된 행동을 구체적이고 객관적으로 기술
3. 상황, 행동, 결과의 구조로 서술
4. 해당 행동의 의미나 성장 포인트를 간결하게 언급

### 출력 형식
오직 누가기록 내용만 출력하세요.
`;

export const createSubjectCommentPrompt = (data: {
  grade: number;
  semester: 1 | 2;
  subject: string;
  characteristics: StudentCharacteristics;
  assessmentResults: {
    name: string;
    score: number;
    maxScore: number;
    level: string;
  }[];
  activities: ActivityLog[];
  targetLength: TargetLength;
}) => `
${SYSTEM_CONTEXT}

## 작성 요청: ${data.subject} 교과 세부능력 및 특기사항

### 학생 정보
- 학년: ${data.grade}학년 ${data.semester}학기
- 학습 스타일: ${data.characteristics.learningStyle || '정보 없음'}
- 강점: ${data.characteristics.strengths.join(', ') || '정보 없음'}

### 평가 결과
${data.assessmentResults.length > 0 ? data.assessmentResults.map((r) => `- ${r.name}: ${r.score}/${r.maxScore}점 (${r.level})`).join('\n') : '- 평가 결과 없음'}

### 수업 활동 기록
${data.activities.length > 0 ? data.activities.map((a) => `- ${a.date}: ${a.content}`).join('\n') : '- 활동 기록 없음'}

### 작성 지침
1. 분량: ${getLengthGuide(data.targetLength, 500)}
2. 해당 교과에서의 학습 태도, 참여도, 성취를 구체적으로 기술
3. 특별히 잘한 활동이나 프로젝트를 구체적으로 언급
4. 교과 역량의 발달과 성장 과정을 서술
5. 평가 결과를 직접 언급하지 않고, 역량과 성장 위주로 작성

### 출력 형식
오직 생활기록부 기재 내용만 출력하세요.
`;

// 교육과정 관련 프롬프트
export const createWeeklyPlanPrompt = (data: {
  grade: number;
  week: number;
  theme?: string;
  subjects: { name: string; unit: string; topics: string[] }[];
  events: string[];
}) => `
당신은 초등학교 ${data.grade}학년 담임교사입니다.

## 작성 요청: ${data.week}주차 주간학습안내

### 정보
- 학년: ${data.grade}학년
- 주차: ${data.week}주차
${data.theme ? `- 주간 주제: ${data.theme}` : ''}

### 교과별 학습 내용
${data.subjects.map((s) => `- ${s.name}: ${s.unit} - ${s.topics.join(', ')}`).join('\n')}

### 주간 행사
${data.events.length > 0 ? data.events.join(', ') : '없음'}

### 작성 지침
1. 학부모님께 보내는 친근하고 따뜻한 어조로 작성
2. 각 교과의 주요 학습 내용 간략히 안내
3. 가정에서 도움 주실 점 안내
4. 준비물이나 특별 활동 안내 포함

### 출력 형식
마크다운 형식으로 작성하세요.
`;

export const createRubricPrompt = (data: {
  grade: number;
  subject: string;
  assessmentName: string;
  achievementStandards: string[];
  criteria: string[];
}) => `
당신은 초등학교 평가 전문가입니다.

## 작성 요청: 수행평가 채점 루브릭

### 정보
- 학년: ${data.grade}학년
- 교과: ${data.subject}
- 평가명: ${data.assessmentName}
- 성취기준: ${data.achievementStandards.join(', ')}
- 평가 요소: ${data.criteria.join(', ')}

### 작성 지침
1. 각 평가 요소별 4단계 수준(매우 잘함/잘함/보통/노력 요함)으로 구분
2. 각 수준은 관찰 가능한 구체적 행동으로 기술
3. 초등학생 수준에 적합하게 작성

### 출력 형식
JSON 형식으로 출력하세요:
[
  {
    "criterion": "평가 요소명",
    "levels": [
      { "level": "매우 잘함", "score": 4, "description": "기술" },
      { "level": "잘함", "score": 3, "description": "기술" },
      { "level": "보통", "score": 2, "description": "기술" },
      { "level": "노력 요함", "score": 1, "description": "기술" }
    ]
  }
]
`;
