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
      className={cn('tap h-auto min-h-20 flex-col gap-2 px-4 py-3 text-center', className)}
    >
      <span className="text-primary [&_svg]:size-6" aria-hidden="true">
        {icon}
      </span>
      <span className="font-medium">{label}</span>
      {description ? (
        <span className="text-muted-foreground text-sm whitespace-normal">{description}</span>
      ) : null}
    </Button>
  );
}
