import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  Users,
  FileText,
  Calendar,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useStudentStore } from '@/stores/studentStore';
import { useRecordStore } from '@/stores/recordStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';

interface QuickActionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  color: 'purple' | 'blue' | 'green' | 'orange';
}

const QuickActionCard: React.FC<QuickActionCardProps> = ({
  icon,
  title,
  description,
  href,
  color,
}) => {
  const colorClasses = {
    purple: 'hover:bg-purple-50 hover:border-purple-200',
    blue: 'hover:bg-blue-50 hover:border-blue-200',
    green: 'hover:bg-green-50 hover:border-green-200',
    orange: 'hover:bg-orange-50 hover:border-orange-200',
  };

  return (
    <Link to={href}>
      <Card className={`cursor-pointer transition-colors ${colorClasses[color]}`}>
        <CardContent className="p-4 flex flex-col items-center text-center">
          <div className="mb-2">{icon}</div>
          <p className="font-medium">{title}</p>
          <p className="text-xs text-gray-500">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
};

interface RecordProgressItemProps {
  label: string;
  completed: number;
  total: number;
}

const RecordProgressItem: React.FC<RecordProgressItemProps> = ({
  label,
  completed,
  total,
}) => {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-gray-500">
          {completed}/{total}
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { profile } = useAuthStore();
  const { students } = useStudentStore();
  const { getRecordStats } = useRecordStore();
  const { currentYear, currentSemester, schoolName, grade, classNumber } = useSettingsStore();

  const recordStats = getRecordStats(students.length);

  // 현재 주차 계산 (간단한 구현)
  const currentWeek = Math.ceil(
    (new Date().getTime() - new Date(currentYear, 2, 1).getTime()) /
      (7 * 24 * 60 * 60 * 1000)
  );

  return (
    <div className="space-y-6">
      {/* 환영 메시지 */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          안녕하세요, {profile?.displayName || '선생님'}!
        </h1>
        <p className="opacity-90">
          오늘도 아이들과 함께 행복한 하루 되세요. EduRecord Pro가 업무를 도와드립니다.
        </p>
        {schoolName && (
          <p className="mt-2 text-sm opacity-80">
            {schoolName} {grade}학년 {classNumber}반 | {currentYear}학년도 {currentSemester}학기
          </p>
        )}
      </div>

      {/* 퀵 액션 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <QuickActionCard
          icon={<Sparkles className="h-6 w-6 text-purple-500" />}
          title="AI 기록 생성"
          description="생활기록부 문구 작성"
          href="/records/creative"
          color="purple"
        />
        <QuickActionCard
          icon={<Users className="h-6 w-6 text-blue-500" />}
          title="일괄 생성"
          description="반 전체 기록 생성"
          href="/records/batch"
          color="blue"
        />
        <QuickActionCard
          icon={<ClipboardList className="h-6 w-6 text-green-500" />}
          title="평가 입력"
          description="수행평가 결과 입력"
          href="/assessment/input"
          color="green"
        />
        <QuickActionCard
          icon={<Calendar className="h-6 w-6 text-orange-500" />}
          title="주간계획"
          description={`${Math.max(1, currentWeek)}주차 계획`}
          href="/curriculum/weekly"
          color="orange"
        />
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 기록 현황 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5" />
              생활기록부 현황
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <RecordProgressItem
              label="행동특성"
              completed={recordStats.behavior.completed}
              total={recordStats.behavior.total}
            />
            <RecordProgressItem
              label="자율활동"
              completed={recordStats.autonomous.completed}
              total={recordStats.autonomous.total}
            />
            <RecordProgressItem
              label="동아리활동"
              completed={recordStats.club.completed}
              total={recordStats.club.total}
            />
            <RecordProgressItem
              label="교과 세특"
              completed={recordStats.subject.completed}
              total={recordStats.subject.total}
            />
          </CardContent>
        </Card>

        {/* 빠른 시작 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5" />
              빠른 시작
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/students">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Users className="h-4 w-4" />
                학생 관리
              </Button>
            </Link>
            <Link to="/records/creative">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Sparkles className="h-4 w-4" />
                창의적 체험활동
              </Button>
            </Link>
            <Link to="/records/behavior">
              <Button variant="outline" className="w-full justify-start gap-2">
                <FileText className="h-4 w-4" />
                행동특성
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* 알림/안내 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5" />
              안내사항
            </CardTitle>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-500 mb-3">
                  아직 등록된 학생이 없습니다.
                </p>
                <Link to="/students">
                  <Button size="sm">학생 등록하기</Button>
                </Link>
              </div>
            ) : (
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full" />
                  등록된 학생: {students.length}명
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  행동특성 완료: {recordStats.behavior.completed}명
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                  AI 생성으로 업무 시간을 절약하세요
                </li>
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 학생 목록 요약 */}
      {students.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              우리 반 학생
            </CardTitle>
            <Link to="/students">
              <Button variant="outline" size="sm">
                전체 보기
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
              {students.slice(0, 30).map((student) => {
                const isComplete =
                  recordStats.behavior.completed > 0 &&
                  student.activityLogs.length > 0;

                return (
                  <Link
                    key={student.id}
                    to={`/students/${student.id}`}
                    className={`
                      p-2 rounded-lg text-center transition-colors
                      ${
                        isComplete
                          ? 'bg-green-100 hover:bg-green-200'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }
                    `}
                  >
                    <p className="text-sm font-medium">{student.studentNumber}</p>
                    <p className="text-xs text-gray-600 truncate">{student.name}</p>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
