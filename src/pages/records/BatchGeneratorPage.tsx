import React from 'react';
import { BatchGenerator } from '@/components/records';
import { toast } from 'sonner';

export const BatchGeneratorPage: React.FC = () => {
  const handleComplete = () => {
    toast.success('일괄 생성이 완료되었습니다!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI 일괄 생성</h1>
        <p className="text-gray-500">
          여러 학생의 생활기록부 기록을 한 번에 AI로 생성합니다.
        </p>
      </div>

      <BatchGenerator onComplete={handleComplete} />
    </div>
  );
};
