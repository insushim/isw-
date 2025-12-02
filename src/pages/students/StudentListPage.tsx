import React, { useState } from 'react';
import { Plus, Upload, Search, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStudentStore } from '@/stores/studentStore';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Student, StudentCharacteristics } from '@/types/student';
import { Gender } from '@/types/common';
import { toast } from 'sonner';

const defaultCharacteristics: StudentCharacteristics = {
  personality: [],
  strengths: [],
  interests: [],
  learningStyle: '',
  socialSkills: [],
};

export const StudentListPage: React.FC = () => {
  const { user } = useAuthStore();
  const { currentYear, grade: defaultGrade, classNumber: defaultClass } = useSettingsStore();
  const { students, addStudent, updateStudent, deleteStudent, isLoading } = useStudentStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // 폼 상태
  const [formData, setFormData] = useState({
    name: '',
    studentNumber: 1,
    grade: defaultGrade || 3,
    classNumber: defaultClass || 1,
    gender: 'M' as Gender,
    characteristics: { ...defaultCharacteristics },
    characteristicsText: {
      personality: '',
      strengths: '',
      interests: '',
      socialSkills: '',
    },
  });

  const filteredStudents = students.filter(
    (s) =>
      s.name.includes(searchQuery) ||
      s.studentNumber.toString().includes(searchQuery)
  );

  const resetForm = () => {
    setFormData({
      name: '',
      studentNumber: students.length + 1,
      grade: defaultGrade || 3,
      classNumber: defaultClass || 1,
      gender: 'M',
      characteristics: { ...defaultCharacteristics },
      characteristicsText: {
        personality: '',
        strengths: '',
        interests: '',
        socialSkills: '',
      },
    });
    setEditingStudent(null);
  };

  const openDialog = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        name: student.name,
        studentNumber: student.studentNumber,
        grade: student.grade,
        classNumber: student.classNumber,
        gender: student.gender,
        characteristics: student.characteristics,
        characteristicsText: {
          personality: student.characteristics.personality.join(', '),
          strengths: student.characteristics.strengths.join(', '),
          interests: student.characteristics.interests.join(', '),
          socialSkills: student.characteristics.socialSkills.join(', '),
        },
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('이름을 입력해주세요.');
      return;
    }

    const characteristics: StudentCharacteristics = {
      personality: formData.characteristicsText.personality
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      strengths: formData.characteristicsText.strengths
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      interests: formData.characteristicsText.interests
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      learningStyle: formData.characteristics.learningStyle,
      socialSkills: formData.characteristicsText.socialSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, {
          name: formData.name,
          studentNumber: formData.studentNumber,
          grade: formData.grade,
          classNumber: formData.classNumber,
          gender: formData.gender,
          characteristics,
        });
        toast.success('학생 정보가 수정되었습니다.');
      } else {
        await addStudent({
          name: formData.name,
          studentNumber: formData.studentNumber,
          grade: formData.grade,
          classNumber: formData.classNumber,
          gender: formData.gender,
          characteristics,
          activityLogs: [],
          teacherId: user?.uid || '',
          schoolId: '',
          year: currentYear,
        });
        toast.success('학생이 추가되었습니다.');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('저장에 실패했습니다.');
    }
  };

  const handleDelete = async (student: Student) => {
    if (!confirm(`${student.name} 학생을 삭제하시겠습니까?`)) return;

    try {
      await deleteStudent(student.id);
      toast.success('학생이 삭제되었습니다.');
    } catch (error) {
      toast.error('삭제에 실패했습니다.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">학생 관리</h1>
          <p className="text-gray-500">우리 반 학생 목록을 관리합니다.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Excel 불러오기
          </Button>
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            학생 추가
          </Button>
        </div>
      </div>

      {/* 검색 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="이름 또는 번호로 검색..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* 학생 목록 */}
      <Card>
        <CardHeader>
          <CardTitle>학생 목록 ({filteredStudents.length}명)</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredStudents.length > 0 ? (
            <div className="space-y-2">
              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold">
                      {student.studentNumber}
                    </div>
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-sm text-gray-500">
                        {student.grade}학년 {student.classNumber}반 |{' '}
                        {student.characteristics.strengths.slice(0, 2).join(', ') || '특성 미입력'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDialog(student)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(student)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              {searchQuery ? '검색 결과가 없습니다.' : '등록된 학생이 없습니다.'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 학생 추가/수정 다이얼로그 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingStudent ? '학생 정보 수정' : '학생 추가'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>이름 *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="학생 이름"
                />
              </div>
              <div className="space-y-2">
                <Label>번호</Label>
                <Input
                  type="number"
                  value={formData.studentNumber}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      studentNumber: parseInt(e.target.value) || 1,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>학년</Label>
                <Select
                  value={formData.grade.toString()}
                  onValueChange={(v) =>
                    setFormData({ ...formData, grade: parseInt(v) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map((g) => (
                      <SelectItem key={g} value={g.toString()}>
                        {g}학년
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>반</Label>
                <Input
                  type="number"
                  value={formData.classNumber}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      classNumber: parseInt(e.target.value) || 1,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>성별</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(v) =>
                    setFormData({ ...formData, gender: v as Gender })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">남</SelectItem>
                    <SelectItem value="F">여</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>성격 특성 (쉼표로 구분)</Label>
              <Input
                value={formData.characteristicsText.personality}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    characteristicsText: {
                      ...formData.characteristicsText,
                      personality: e.target.value,
                    },
                  })
                }
                placeholder="예: 밝음, 적극적, 사교적"
              />
            </div>

            <div className="space-y-2">
              <Label>강점 (쉼표로 구분)</Label>
              <Input
                value={formData.characteristicsText.strengths}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    characteristicsText: {
                      ...formData.characteristicsText,
                      strengths: e.target.value,
                    },
                  })
                }
                placeholder="예: 리더십, 발표력, 창의성"
              />
            </div>

            <div className="space-y-2">
              <Label>관심사 (쉼표로 구분)</Label>
              <Input
                value={formData.characteristicsText.interests}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    characteristicsText: {
                      ...formData.characteristicsText,
                      interests: e.target.value,
                    },
                  })
                }
                placeholder="예: 독서, 과학, 음악"
              />
            </div>

            <div className="space-y-2">
              <Label>학습 스타일</Label>
              <Select
                value={formData.characteristics.learningStyle}
                onValueChange={(v) =>
                  setFormData({
                    ...formData,
                    characteristics: {
                      ...formData.characteristics,
                      learningStyle: v,
                    },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="선택..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="visual">시각형</SelectItem>
                  <SelectItem value="auditory">청각형</SelectItem>
                  <SelectItem value="kinesthetic">체험형</SelectItem>
                  <SelectItem value="reading">읽기형</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>사회성 (쉼표로 구분)</Label>
              <Input
                value={formData.characteristicsText.socialSkills}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    characteristicsText: {
                      ...formData.characteristicsText,
                      socialSkills: e.target.value,
                    },
                  })
                }
                placeholder="예: 협력적, 배려심, 친화력"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? '저장 중...' : '저장'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
