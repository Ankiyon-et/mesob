'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { cn } from '../lib/utils';
import { Monitor, Moon, Sun } from '../icons';
import { Button } from './button';
import { Skeleton } from './skeleton';

type ThemeValue = 'light' | 'dark' | 'system';

export type ThemeToggleLabels = Readonly<{
  light: string;
  dark: string;
  system: string;
}>;

const defaultLabels: ThemeToggleLabels = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export type ThemeToggleProps = Readonly<{
  labels?: ThemeToggleLabels;
  className?: string;
}>;

export function ThemeToggle({ labels = defaultLabels, className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Skeleton className={cn('h-12 w-full max-w-64 rounded-lg', className)} aria-hidden="true" />
    );
  }

  const options: ReadonlyArray<{ value: ThemeValue; label: string; icon: typeof Sun }> = [
    { value: 'light', label: labels.light, icon: Sun },
    { value: 'dark', label: labels.dark, icon: Moon },
    { value: 'system', label: labels.system, icon: Monitor },
  ];

  return (
    <div
      className={cn(
        'border-border bg-card inline-flex max-w-full flex-wrap gap-1 rounded-lg border p-1',
        className,
      )}
      role="group"
      aria-label="Theme"
    >
      {options.map((option) => {
        const Icon = option.icon;
        const selected = theme === option.value;
        return (
          <Button
            key={option.value}
            variant={selected ? 'secondary' : 'ghost'}
            size="md"
            aria-pressed={selected}
            onClick={() => setTheme(option.value)}
            className="tap"
          >
            <Icon aria-hidden="true" />
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
