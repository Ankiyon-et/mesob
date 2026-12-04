import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

export type EmptyStateProps = Readonly<{
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}>;

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'border-border bg-card flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="text-muted-foreground mb-3 [&_svg]:size-8" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h2 className="text-foreground text-lg font-semibold">{title}</h2>
      {description ? (
        <p className="text-muted-foreground mt-1 max-w-sm text-sm leading-6">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
