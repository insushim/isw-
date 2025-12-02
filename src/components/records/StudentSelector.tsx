import React from 'react';
import { User, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Student } from '@/types/student';

interface StudentSelectorProps {
  students: Student[];
  selectedId: string | null;
  onSelect: (student: Student) => void;
  showStatus?: boolean;
  completedIds?: string[];
}

export const StudentSelector: React.FC<StudentSelectorProps> = ({
  students,
  selectedId,
  onSelect,
  showStatus = false,
  completedIds = [],
}) => {
  return (
    <div className="grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2">
      {students.map((student) => {
        const isSelected = student.id === selectedId;
        const isCompleted = completedIds.includes(student.id);

        return (
          <button
            key={student.id}
            onClick={() => onSelect(student)}
            className={cn(
              'relative flex flex-col items-center p-2 rounded-lg border transition-all',
              isSelected
                ? 'bg-primary text-primary-foreground border-primary'
                : isCompleted
                ? 'bg-green-50 border-green-200 hover:bg-green-100'
                : 'bg-white border-gray-200 hover:bg-gray-50'
            )}
          >
            {showStatus && isCompleted && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                <Check className="h-3 w-3 text-white" />
              </span>
            )}
            <span
              className={cn(
                'text-lg font-bold',
                isSelected ? 'text-primary-foreground' : 'text-gray-700'
              )}
            >
              {student.studentNumber}
            </span>
            <span
              className={cn(
                'text-xs truncate w-full text-center',
                isSelected ? 'text-primary-foreground' : 'text-gray-500'
              )}
            >
              {student.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// 상세 버전 (프로필 포함)
interface StudentSelectorDetailedProps {
  students: Student[];
  selectedId: string | null;
  onSelect: (student: Student) => void;
}

export const StudentSelectorDetailed: React.FC<StudentSelectorDetailedProps> = ({
  students,
  selectedId,
  onSelect,
}) => {
  return (
    <div className="space-y-2">
      {students.map((student) => {
        const isSelected = student.id === selectedId;

        return (
          <button
            key={student.id}
            onClick={() => onSelect(student)}
            className={cn(
              'w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left',
              isSelected
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-white border-gray-200 hover:bg-gray-50'
            )}
          >
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                isSelected ? 'bg-primary-foreground/20' : 'bg-gray-100'
              )}
            >
              <User
                className={cn(
                  'h-5 w-5',
                  isSelected ? 'text-primary-foreground' : 'text-gray-500'
                )}
              />
            </div>
            <div className="flex-1">
              <p
                className={cn(
                  'font-medium',
                  isSelected ? 'text-primary-foreground' : 'text-gray-900'
                )}
              >
                {student.studentNumber}번 {student.name}
              </p>
              <p
                className={cn(
                  'text-sm',
                  isSelected ? 'text-primary-foreground/80' : 'text-gray-500'
                )}
              >
                {student.characteristics.strengths.slice(0, 2).join(', ') || '특성 미입력'}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
