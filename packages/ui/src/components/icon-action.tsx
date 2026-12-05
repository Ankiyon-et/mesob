'use client';

import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Button } from './button';

export type IconActionProps = Readonly<{
  icon: ReactNode;
  label: string;
  description?: string;
  onClick?: () => void;
  className?: string;
}>;

export function IconAction({ icon, label, description, onClick, className }: IconActionProps) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      className={cn(
        'tap bg-card hover:border-primary/40 h-auto min-h-24 flex-col items-start justify-start gap-2 rounded-xl p-4 text-left whitespace-normal shadow-xs',
        className,
      )}
    >
      <span
        className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg [&_svg]:size-5"
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="text-foreground text-sm font-semibold">{label}</span>
      {description ? (
        <span className="text-muted-foreground text-xs leading-4 whitespace-normal">
          {description}
        </span>
      ) : null}
    </Button>
  );
}
