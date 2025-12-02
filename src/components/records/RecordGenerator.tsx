import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, RefreshCw, Save, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { CharacterCounter, CopyButton, SimilarityWarning } from '@/components/common';
import { useGemini } from '@/hooks/useGemini';
import { useSimilarityCheck } from '@/hooks/useSimilarityCheck';
import { useStudentStore } from '@/stores/studentStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { NEIS_CHAR_LIMITS } from '@/types/records';
import { RecordType } from '@/types/common';
import { toast } from 'sonner';

const schema = z.object({
  recordType: z.enum(['autonomous', 'club', 'volunteer', 'career', 'behavior', 'subject']),
  tone: z.enum(['formal', 'warm', 'objective']),
  targetLength: z.enum(['short', 'medium', 'full']),
  focusAreas: z.array(z.string()),
  includeGrowth: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface RecordGeneratorProps {
  studentId: string;
  onSave?: (content: string, type: RecordType) => void;
}

const focusAreaOptions: Record<RecordType, string[]> = {
  autonomous: ['리더십', '협력', '자기주도성', '창의성', '문제해결'],
  club: ['활동참여', '기술발달', '협동심', '창의성', '책임감'],
  volunteer: ['봉사정신', '배려심', '공동체의식', '지속성', '자발성'],
  career: ['자기이해', '진로탐색', '직업관', '목표의식', '노력'],
  behavior: ['인성', '학습태도', '교우관계', '특기', '성장'],
  subject: ['이해력', '참여도', '창의성', '협력', '발표력'],
};

const recordTypeLabels: Record<RecordType, string> = {
  autonomous: '자율활동',
  club: '동아리활동',
  volunteer: '봉사활동',
  career: '진로활동',
  behavior: '행동특성 및 종합의견',
  subject: '교과별 세부능력',
};

export const RecordGenerator: React.FC<RecordGeneratorProps> = ({
  studentId,
  onSave,
}) => {
  const [generatedContent, setGeneratedContent] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [similarityWarnings, setSimilarityWarnings] = useState<
    { index: number; similarity: number }[]
  >([]);
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>([]);

  const { getStudent } = useStudentStore();
  const { aiSettings, currentYear, currentSemester } = useSettingsStore();
  const { isGenerating, generateAutonomous, generateBehavior, generateClub, generateVolunteer, generateCareer } = useGemini();
  const { checkWithPrevious } = useSimilarityCheck();

  const student = getStudent(studentId);

  const { register, watch, setValue, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      recordType: 'behavior',
      tone: aiSettings.defaultTone,
      targetLength: aiSettings.defaultLength,
      focusAreas: [],
      includeGrowth: true,
    },
  });

  const recordType = watch('recordType') as RecordType;
  const charLimit = NEIS_CHAR_LIMITS[recordType as keyof typeof NEIS_CHAR_LIMITS] || 500;

  const handleFocusAreaToggle = (area: string) => {
    setSelectedFocusAreas((prev) =>
      prev.includes(area)
        ? prev.filter((a) => a !== area)
        : [...prev, area]
    );
  };

  const onGenerate = async (data: FormData) => {
    if (!student) {
      toast.error('학생 정보를 찾을 수 없습니다.');
      return;
    }

    try {
      const request = {
        studentId,
        recordType: data.recordType,
        options: {
          tone: data.tone,
          focusAreas: selectedFocusAreas,
          targetLength: data.targetLength,
          includeGrowth: data.includeGrowth,
        },
        referenceData: {
          activityLogs: student.activityLogs || [],
          characteristics: student.characteristics,
        },
      };

      let result;
      switch (data.recordType) {
        case 'autonomous':
          result = await generateAutonomous(request, student.grade);
          break;
        case 'club':
          result = await generateClub(request, student.grade, student.clubName || '');
          break;
        case 'volunteer':
          result = await generateVolunteer(
            request,
            student.grade,
            student.volunteerHours?.school || 0,
            student.volunteerHours?.outside || 0
          );
          break;
        case 'career':
          result = await generateCareer(request, student.grade, student.careerHope);
          break;
        case 'behavior':
          result = await generateBehavior(request, student.grade, currentSemester, []);
          break;
        default:
          toast.error('지원하지 않는 기록 유형입니다.');
          return;
      }

      if (result) {
        setGeneratedContent(result.content);
        setEditedContent(result.content);

        // 유사도 검사 (실제 구현시 이전 기록 불러와서 비교)
        const warnings = checkWithPrevious(result.content, []);
        setSimilarityWarnings(warnings);

        toast.success('AI 생성이 완료되었습니다.');
      }
    } catch (error) {
      toast.error('생성에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleSave = () => {
    if (!editedContent) {
      toast.error('저장할 내용이 없습니다.');
      return;
    }

    onSave?.(editedContent, recordType);
    toast.success('저장되었습니다.');
  };

  if (!student) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">학생을 선택해주세요.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 설정 패널 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI 기록 생성
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onGenerate)} className="space-y-4">
            {/* 학생 정보 */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium">{student.name}</p>
              <p className="text-sm text-gray-500">
                {student.grade}학년 {student.classNumber}반 {student.studentNumber}번
              </p>
            </div>

            {/* 기록 유형 */}
            <div className="space-y-2">
              <Label>기록 유형</Label>
              <Select
                value={recordType}
                onValueChange={(value) => setValue('recordType', value as RecordType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(recordTypeLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 어조 */}
            <div className="space-y-2">
              <Label>어조</Label>
              <Select
                value={watch('tone')}
                onValueChange={(value) => setValue('tone', value as 'formal' | 'warm' | 'objective')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="formal">공식적</SelectItem>
                  <SelectItem value="warm">따뜻한</SelectItem>
                  <SelectItem value="objective">객관적</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 분량 */}
            <div className="space-y-2">
              <Label>분량</Label>
              <Select
                value={watch('targetLength')}
                onValueChange={(value) => setValue('targetLength', value as 'short' | 'medium' | 'full')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">짧게 (60-70%)</SelectItem>
                  <SelectItem value="medium">보통 (80-90%)</SelectItem>
                  <SelectItem value="full">최대 (95-100%)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 중점 영역 */}
            <div className="space-y-2">
              <Label>중점 영역 (선택)</Label>
              <div className="flex flex-wrap gap-2">
                {focusAreaOptions[recordType]?.map((area) => (
                  <label
                    key={area}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer border transition-colors ${
                      selectedFocusAreas.includes(area)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-gray-100 hover:bg-gray-200 border-transparent'
                    }`}
                  >
                    <Checkbox
                      checked={selectedFocusAreas.includes(area)}
                      onCheckedChange={() => handleFocusAreaToggle(area)}
                      className="hidden"
                    />
                    <span className="text-sm">{area}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* 성장 과정 포함 */}
            <label className="flex items-center gap-2">
              <Checkbox {...register('includeGrowth')} defaultChecked />
              <span className="text-sm">성장 과정 및 변화 포함</span>
            </label>

            <Button type="submit" className="w-full" disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  AI가 작성 중입니다...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI 생성하기
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 결과 패널 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>생성 결과</CardTitle>
          <div className="flex gap-2">
            {editedContent && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSubmit(onGenerate)()}
                  disabled={isGenerating}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  다시 생성
                </Button>
                <CopyButton text={editedContent} />
                <Button size="sm" onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  저장
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 유사도 경고 */}
          {similarityWarnings.length > 0 && (
            <SimilarityWarning
              similarity={Math.max(...similarityWarnings.map((w) => w.similarity))}
              message="이전 기록과 유사도가 높습니다. 수정을 권장합니다."
            />
          )}

          {/* 에디터 */}
          <Textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            placeholder="AI가 생성한 내용이 여기에 표시됩니다..."
            className="min-h-[300px] resize-none"
          />

          {/* 글자수 카운터 */}
          <CharacterCounter current={editedContent.length} max={charLimit} />

          {/* 수정 여부 표시 */}
          {generatedContent && editedContent !== generatedContent && (
            <p className="text-sm text-blue-600">원본에서 수정됨</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
