import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type BadgeVariant = 'active' | 'blood' | 'gold' | 'muted' | 'emerald';

const badgeVariantClasses: Record<BadgeVariant, string> = {
  active: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/45',
  blood: 'bg-blood-deep/90 text-red-200 border-blood/80',
  gold: 'bg-gold-antique/15 text-gold-bright border-gold-antique/45',
  muted: 'bg-obsidian/90 text-parchment-muted border-lead',
  emerald: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
};

const dotColorClasses: Record<BadgeVariant, string> = {
  active: 'bg-emerald-400',
  blood: 'bg-red-500',
  gold: 'bg-gold-bright',
  muted: 'bg-parchment-muted',
  emerald: 'bg-emerald-400',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  pulseDot?: boolean;
  children: ReactNode;
}

export function Badge({
  variant = 'gold',
  pulseDot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider',
        badgeVariantClasses[variant],
        className,
      )}
      {...props}
    >
      {pulseDot && (
        <span className="relative flex h-2 w-2 shrink-0">
          <span
            className={cn(
              'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
              dotColorClasses[variant],
            )}
          />
          <span
            className={cn(
              'relative inline-flex h-2 w-2 rounded-full',
              dotColorClasses[variant],
            )}
          />
        </span>
      )}
      {children}
    </span>
  );
}
