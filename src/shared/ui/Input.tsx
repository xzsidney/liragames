import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    error,
    hint,
    leftIcon,
    rightSlot,
    className,
    containerClassName,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 flex items-center text-parchment-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            'w-full rounded-xl border bg-obsidian px-4 py-3 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 transition-colors focus:outline-none focus:ring-2',
            error
              ? 'border-red-500/80 focus:border-red-400 focus:ring-red-500/25'
              : 'border-lead focus:border-gold-antique focus:ring-gold-antique/25',
            Boolean(leftIcon) && 'pl-10',
            Boolean(rightSlot) && 'pr-11',
            className,
          )}
          {...props}
        />

        {rightSlot && (
          <div className="absolute right-2.5 flex items-center">{rightSlot}</div>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} role="alert" className="font-sans text-xs text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="font-sans text-xs text-parchment-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
