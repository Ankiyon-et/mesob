import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

export type ListItemProps = Readonly<{
  title: string;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}>;

export function ListItem({ title, description, leading, trailing, className }: ListItemProps) {
  return (
    <div
      className={cn(
        'border-border bg-card flex min-h-14 items-center gap-3 rounded-lg border px-4 py-3',
        className,
      )}
    >
      {leading ? (
        <div className="text-muted-foreground shrink-0 [&_svg]:size-5" aria-hidden="true">
          {leading}
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-foreground truncate text-sm font-medium">{title}</p>
        {description ? (
          <p className="text-muted-foreground mt-0.5 truncate text-sm">{description}</p>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}
