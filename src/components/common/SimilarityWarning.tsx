import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SimilarityWarningProps {
  similarity: number;
  message?: string;
  className?: string;
}

export const SimilarityWarning: React.FC<SimilarityWarningProps> = ({
  similarity,
  message,
  className,
}) => {
  const level = similarity >= 80 ? 'high' : similarity >= 60 ? 'medium' : 'low';

  const styles = {
    high: {
      container: 'bg-red-50 border-red-200 text-red-700',
      icon: 'text-red-500',
    },
    medium: {
      container: 'bg-yellow-50 border-yellow-200 text-yellow-700',
      icon: 'text-yellow-500',
    },
    low: {
      container: 'bg-blue-50 border-blue-200 text-blue-700',
      icon: 'text-blue-500',
    },
  };

  const defaultMessage = {
    high: '내용이 매우 유사합니다. 수정이 필요합니다.',
    medium: '일부 내용이 유사합니다. 검토를 권장합니다.',
    low: '적절한 수준입니다.',
  };

  const Icon = level === 'low' ? Info : AlertTriangle;

  return (
    <div
      className={cn(
        'flex items-start gap-2 p-3 rounded-lg border',
        styles[level].container,
        className
      )}
    >
      <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', styles[level].icon)} />
      <div className="flex-1 text-sm">
        <span className="font-medium">유사도 {similarity}%</span>
        <span className="mx-1">·</span>
        <span>{message || defaultMessage[level]}</span>
      </div>
    </div>
  );
};
