import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
  message,
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center gap-2', className)}>
      <Loader2 className={cn('animate-spin text-primary', sizeClasses[size])} />
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
};

// 페이지 전체 로딩
export const PageLoading: React.FC<{ message?: string }> = ({ message = '로딩 중...' }) => (
  <div className="flex h-screen items-center justify-center">
    <LoadingSpinner size="lg" message={message} />
  </div>
);

// 컴포넌트 내 로딩
export const ContentLoading: React.FC<{ message?: string }> = ({ message = '로딩 중...' }) => (
  <div className="flex h-48 items-center justify-center">
    <LoadingSpinner size="md" message={message} />
  </div>
);
