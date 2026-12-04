'use client';

import { useState } from 'react';
import { cn } from '../lib/utils';

export type SwitchProps = Readonly<{
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
  className?: string;
}>;

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  label,
  className,
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isChecked = checked ?? internalChecked;

  function toggle() {
    const next = !isChecked;
    setInternalChecked(next);
    onCheckedChange?.(next);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      className={cn(
        'tap focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-8 w-14 items-center rounded-full border border-transparent p-1 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        isChecked ? 'bg-primary' : 'bg-input',
        className,
      )}
    >
      <span
        className={cn(
          'bg-card block h-6 w-6 rounded-full shadow-sm transition-transform',
          isChecked && 'translate-x-6',
        )}
      />
    </button>
  );
}
