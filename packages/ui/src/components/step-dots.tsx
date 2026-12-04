import { cn } from '../lib/utils';

export type StepDotsProps = Readonly<{
  total: number;
  current: number;
  label?: string;
  className?: string;
}>;

export function StepDots({ total, current, label = 'Progress', className }: StepDotsProps) {
  return (
    <div className={cn('flex items-center gap-2', className)} role="list" aria-label={label}>
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1;
        const active = step === current;
        const complete = step < current;
        return (
          <span
            key={step}
            role="listitem"
            aria-current={active ? 'step' : undefined}
            className={cn(
              'h-2.5 rounded-full transition-colors',
              active ? 'bg-primary w-8' : 'w-2.5',
              complete ? 'bg-success' : !active && 'bg-muted',
            )}
          >
            <span className="sr-only">{step}</span>
          </span>
        );
      })}
    </div>
  );
}
