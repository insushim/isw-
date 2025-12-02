import { useState, useEffect, useCallback } from 'react';
import { NEIS_CHAR_LIMITS, NEISCharLimitKey } from '@/types/records';

interface CharacterCountResult {
  count: number;
  max: number;
  percentage: number;
  isOver: boolean;
  isNearLimit: boolean;
  remaining: number;
  status: 'safe' | 'warning' | 'danger';
}

export function useCharacterCount(
  text: string,
  limitKey: NEISCharLimitKey
): CharacterCountResult {
  const max = NEIS_CHAR_LIMITS[limitKey];
  const count = text.length;
  const percentage = (count / max) * 100;
  const isOver = count > max;
  const isNearLimit = percentage >= 90 && !isOver;
  const remaining = max - count;

  const status = isOver ? 'danger' : isNearLimit ? 'warning' : 'safe';

  return {
    count,
    max,
    percentage,
    isOver,
    isNearLimit,
    remaining,
    status,
  };
}

interface UseTextEditorOptions {
  limitKey: NEISCharLimitKey;
  initialValue?: string;
  onValidChange?: (isValid: boolean) => void;
}

interface UseTextEditorReturn {
  value: string;
  setValue: (value: string) => void;
  charCount: CharacterCountResult;
  isValid: boolean;
  clear: () => void;
  reset: () => void;
}

export function useTextEditor({
  limitKey,
  initialValue = '',
  onValidChange,
}: UseTextEditorOptions): UseTextEditorReturn {
  const [value, setValue] = useState(initialValue);
  const charCount = useCharacterCount(value, limitKey);
  const isValid = !charCount.isOver && value.length > 0;

  useEffect(() => {
    onValidChange?.(isValid);
  }, [isValid, onValidChange]);

  const clear = useCallback(() => setValue(''), []);
  const reset = useCallback(() => setValue(initialValue), [initialValue]);

  return {
    value,
    setValue,
    charCount,
    isValid,
    clear,
    reset,
  };
}
