import React from 'react';
import { cn } from '@/lib/utils';

interface CharacterCounterProps {
  current: number;
  max: number;
  showWarning?: boolean;
}

export const CharacterCounter: React.FC<CharacterCounterProps> = ({
  current,
  max,
  showWarning = true,
}) => {
  const percentage = (current / max) * 100;
  const isOver = current > max;
  const isNearLimit = percentage >= 90 && !isOver;

  return (
    <div className="flex items-center gap-2 text-sm">
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={cn(
            'h-full transition-all duration-300',
            isOver
              ? 'bg-red-500'
              : isNearLimit
              ? 'bg-yellow-500'
              : 'bg-blue-500'
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <span
        className={cn(
          'font-mono',
          isOver
            ? 'text-red-500 font-bold'
            : isNearLimit
            ? 'text-yellow-600'
            : 'text-gray-600'
        )}
      >
        {current.toLocaleString()} / {max.toLocaleString()}자
      </span>
      {showWarning && isOver && (
        <span className="text-red-500 text-xs">
          ({(current - max).toLocaleString()}자 초과)
        </span>
      )}
    </div>
  );
};
