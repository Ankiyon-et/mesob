import { forwardRef, type HTMLAttributes, type InputHTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type RadioGroupProps = HTMLAttributes<HTMLDivElement>;

export function RadioGroup({ className, ...props }: RadioGroupProps) {
  return <div role="radiogroup" className={cn('flex flex-col gap-3', className)} {...props} />;
}

export type RadioGroupItemProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  function RadioGroupItem({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        type="radio"
        className={cn(
          'border-input accent-primary focus-visible:ring-ring focus-visible:ring-offset-background h-5 w-5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
    );
  },
);
