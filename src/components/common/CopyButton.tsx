import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface CopyButtonProps {
  text: string;
  label?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  text,
  label = 'NEIS에 붙여넣기',
  variant = 'outline',
  size = 'sm',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('클립보드에 복사되었습니다. NEIS에 붙여넣기 하세요.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('복사에 실패했습니다.');
    }
  };

  return (
    <Button
      variant={copied ? 'default' : variant}
      size={size}
      onClick={handleCopy}
      className="gap-2"
      disabled={!text}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          복사됨!
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
};
