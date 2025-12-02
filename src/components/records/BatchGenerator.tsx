import React, { useState } from 'react';
import { Users, Play, Download, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CopyButton, SimilarityWarning } from '@/components/common';
import { useStudentStore } from '@/stores/studentStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useGemini } from '@/hooks/useGemini';
import { useSimilarityCheck } from '@/hooks/useSimilarityCheck';
import { exportService } from '@/services/export';
import { RecordGenerationResult, NEIS_CHAR_LIMITS } from '@/types/records';
import { RecordType } from '@/types/common';
import { toast } from 'sonner';

interface BatchGeneratorProps {
  onComplete?: () => void;
}

const recordTypeLabels: Record<RecordType, string> = {
  autonomous: '자율활동',
  club: '동아리활동',
  volunteer: '봉사활동',
  career: '진로활동',
  behavior: '행동특성 및 종합의견',
  subject: '교과별 세부능력',
};

export const BatchGenerator: React.FC<BatchGeneratorProps> = ({ onComplete }) => {
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [recordType, setRecordType] = useState<RecordType>('behavior');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<Map<string, RecordGenerationResult>>(new Map());
  const [similarities, setSimilarities] = useState<
    { studentId1: string; studentId2: string; similarity: number }[]
  >([]);

  const { students } = useStudentStore();
  const { currentSemester, aiSettings } = useSettingsStore();
  const { generateAutonomous, generateBehavior, generateClub, generateVolunteer, generateCareer } = useGemini();
  const { checkBatchSimilarity } = useSimilarityCheck();

  const handleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((s) => s.id));
    }
  };

  const handleToggleStudent = (studentId: string) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleGenerate = async () => {
    if (selectedStudents.length === 0) {
      toast.error('학생을 선택해주세요.');
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setResults(new Map());
    setSimilarities([]);

    const newResults = new Map<string, RecordGenerationResult>();

    try {
      for (let i = 0; i < selectedStudents.length; i++) {
        const studentId = selectedStudents[i];
        const student = students.find((s) => s.id === studentId);

        if (!student) continue;

        const request = {
          studentId,
          recordType,
          options: {
            tone: aiSettings.defaultTone,
            focusAreas: [],
            targetLength: aiSettings.defaultLength,
            includeGrowth: true,
          },
          referenceData: {
            activityLogs: student.activityLogs || [],
            characteristics: student.characteristics,
          },
        };

        try {
          let result: RecordGenerationResult;

          switch (recordType) {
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
              continue;
          }

          newResults.set(studentId, result);
        } catch (error) {
          console.error(`Failed to generate for ${studentId}:`, error);
          newResults.set(studentId, {
            content: '',
            characterCount: 0,
            keywords: [],
            suggestions: ['생성 실패'],
          });
        }

        setProgress(((i + 1) / selectedStudents.length) * 100);
        setResults(new Map(newResults));

        // API 속도 제한 대응
        if (i < selectedStudents.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      // 유사도 검사
      const records = Array.from(newResults.entries())
        .filter(([, result]) => result.content)
        .map(([id, result]) => ({
          studentId: id,
          content: result.content,
        }));

      const warnings = checkBatchSimilarity(records);
      setSimilarities(warnings);

      toast.success(`${newResults.size}명의 기록 생성이 완료되었습니다.`);
      onComplete?.();
    } catch (error) {
      toast.error('일괄 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    const data = Array.from(results.entries()).map(([studentId, result]) => {
      const student = students.find((s) => s.id === studentId);
      return {
        번호: student?.studentNumber || 0,
        이름: student?.name || '',
        내용: result.content,
        글자수: result.characterCount,
      };
    });

    await exportService.exportToExcel(
      data,
      `${recordTypeLabels[recordType]}_일괄생성_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    toast.success('Excel 파일로 내보내기 완료');
  };

  return (
    <div className="space-y-6">
      {/* 설정 및 학생 선택 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            일괄 생성 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 기록 유형 선택 */}
          <div className="space-y-2">
            <Label>기록 유형</Label>
            <Select
              value={recordType}
              onValueChange={(value) => setRecordType(value as RecordType)}
            >
              <SelectTrigger className="w-full md:w-64">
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

          {/* 학생 선택 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>학생 선택</Label>
              <Button variant="outline" size="sm" onClick={handleSelectAll}>
                {selectedStudents.length === students.length ? '전체 해제' : '전체 선택'}
              </Button>
            </div>
            <div className="grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2">
              {students.map((student) => {
                const isSelected = selectedStudents.includes(student.id);
                const hasResult = results.has(student.id);
                const resultSuccess = hasResult && results.get(student.id)?.content;

                return (
                  <label
                    key={student.id}
                    className={`
                      relative flex flex-col items-center p-2 rounded-lg cursor-pointer border transition-colors
                      ${isSelected ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200 hover:bg-gray-50'}
                      ${resultSuccess ? 'ring-2 ring-green-400' : ''}
                    `}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handleToggleStudent(student.id)}
                      className="hidden"
                    />
                    {hasResult && (
                      <span
                        className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center ${
                          resultSuccess ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      >
                        {resultSuccess ? (
                          <CheckCircle className="h-3 w-3 text-white" />
                        ) : (
                          <AlertTriangle className="h-3 w-3 text-white" />
                        )}
                      </span>
                    )}
                    <span className="text-sm font-medium">{student.studentNumber}</span>
                    <span className="text-xs text-gray-500 truncate w-full text-center">
                      {student.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 생성 버튼 */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{selectedStudents.length}명 선택됨</p>
            <Button
              onClick={handleGenerate}
              disabled={selectedStudents.length === 0 || isGenerating}
            >
              <Play className="mr-2 h-4 w-4" />
              {isGenerating ? '생성 중...' : '일괄 생성 시작'}
            </Button>
          </div>

          {/* 진행률 */}
          {isGenerating && (
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-gray-500">{Math.round(progress)}% 완료</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 유사도 경고 */}
      {similarities.length > 0 && (
        <Card className="border-yellow-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-700">
              <AlertTriangle className="h-5 w-5" />
              유사도 경고
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {similarities.slice(0, 5).map((warning, idx) => {
                const student1 = students.find((s) => s.id === warning.studentId1);
                const student2 = students.find((s) => s.id === warning.studentId2);
                return (
                  <li key={idx} className="text-sm p-2 bg-yellow-50 rounded">
                    {student1?.name}와 {student2?.name}의 기록이 {warning.similarity}% 유사합니다.
                  </li>
                );
              })}
            </ul>
            {similarities.length > 5 && (
              <p className="text-sm text-yellow-600 mt-2">
                외 {similarities.length - 5}건의 유사도 경고가 있습니다.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* 결과 목록 */}
      {results.size > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>생성 결과 ({results.size}건)</CardTitle>
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Excel 다운로드
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {Array.from(results.entries()).map(([studentId, result]) => {
                const student = students.find((s) => s.id === studentId);
                const hasSimilarity = similarities.some(
                  (s) => s.studentId1 === studentId || s.studentId2 === studentId
                );

                return (
                  <div
                    key={studentId}
                    className={`p-4 border rounded-lg ${
                      hasSimilarity ? 'border-yellow-300 bg-yellow-50' : ''
                    } ${!result.content ? 'border-red-300 bg-red-50' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">
                        {student?.studentNumber}. {student?.name}
                      </p>
                      <div className="flex items-center gap-2">
                        {result.content ? (
                          <>
                            <span className="text-sm text-gray-500">
                              {result.characterCount}자
                            </span>
                            <CopyButton text={result.content} label="복사" />
                          </>
                        ) : (
                          <span className="text-sm text-red-500">생성 실패</span>
                        )}
                      </div>
                    </div>
                    {result.content && (
                      <p className="text-sm text-gray-700 whitespace-pre-wrap line-clamp-3">
                        {result.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
