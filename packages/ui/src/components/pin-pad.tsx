'use client';

import { cn } from '../lib/utils';
import { Delete } from '../icons';
import { Button } from './button';

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export type PinPadProps = Readonly<{
  onDigit?: (digit: string) => void;
  onBackspace?: () => void;
  onClear?: () => void;
  disabled?: boolean;
  haptic?: boolean;
  clearLabel?: string;
  backspaceLabel?: string;
  className?: string;
}>;

export function PinPad({
  onDigit,
  onBackspace,
  onClear,
  disabled = false,
  haptic = false,
  clearLabel = 'Clear',
  backspaceLabel = 'Backspace',
  className,
}: PinPadProps) {
  function feedback() {
    if (haptic && typeof navigator !== 'undefined') {
      navigator.vibrate?.(10);
    }
  }

  function pressDigit(digit: string) {
    feedback();
    onDigit?.(digit);
  }

  return (
    <div className={cn('grid w-full max-w-xs grid-cols-3 gap-3', className)}>
      {digits.map((digit) => (
        <Button
          key={digit}
          variant="secondary"
          size="icon"
          className="tap aspect-square text-2xl"
          disabled={disabled}
          onClick={() => pressDigit(digit)}
        >
          {digit}
        </Button>
      ))}
      <Button
        variant="ghost"
        size="icon"
        className="tap aspect-square text-xl"
        disabled={disabled}
        aria-label={clearLabel}
        onClick={() => {
          feedback();
          onClear?.();
        }}
      >
        C
      </Button>
      <Button
        variant="secondary"
        size="icon"
        className="tap aspect-square text-2xl"
        disabled={disabled}
        onClick={() => pressDigit('0')}
      >
        0
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="tap aspect-square"
        disabled={disabled}
        aria-label={backspaceLabel}
        onClick={() => {
          feedback();
          onBackspace?.();
        }}
      >
        <Delete aria-hidden="true" />
      </Button>
    </div>
  );
}
