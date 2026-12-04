'use client';

import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/utils';
import { LogOut } from '../icons';
import { Button } from './button';

export type QuickExitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  Readonly<{
    label?: string;
    position?: 'fixed' | 'inline';
  }>;

export function QuickExitButton({
  label = 'Exit',
  position = 'fixed',
  className,
  ...props
}: QuickExitButtonProps) {
  return (
    <Button
      variant="exit"
      size="lg"
      aria-label={props['aria-label'] ?? label}
      className={cn(
        'tap shadow-lg',
        position === 'fixed' && 'fixed right-4 bottom-4 z-50',
        className,
      )}
      {...props}
    >
      <LogOut aria-hidden="true" />
      {label}
    </Button>
  );
}
