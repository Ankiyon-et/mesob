import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { ChevronLeft } from '../icons';
import { Button } from './button';

export type PageHeaderProps = Readonly<{
  title: string;
  description?: string;
  backLabel?: string;
  onBack?: () => void;
  actions?: ReactNode;
  className?: string;
}>;

export function PageHeader({
  title,
  description,
  backLabel = 'Back',
  onBack,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}
    >
      <div className="min-w-0 flex-1">
        {onBack ? (
          <Button variant="ghost" size="md" onClick={onBack} className="mb-2 -ml-3">
            <ChevronLeft aria-hidden="true" />
            {backLabel}
          </Button>
        ) : null}
        <h1 className="text-foreground text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="text-muted-foreground mt-1 text-sm">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
