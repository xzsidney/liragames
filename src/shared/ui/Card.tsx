import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type CardVariant = 'default' | 'obsidian' | 'gold' | 'accent' | 'blood';

const cardVariantClasses: Record<CardVariant, string> = {
  default: 'bg-charcoal border border-lead',
  obsidian: 'bg-obsidian/95 border border-lead',
  gold: 'bg-charcoal gold-border',
  accent: 'bg-charcoal gold-border-accent',
  blood: 'bg-charcoal border border-blood/55 shadow-[0_12px_36px_-14px_rgba(138,3,3,0.45)]',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

export function Card({
  variant = 'default',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn('rounded-2xl transition-colors duration-200', cardVariantClasses[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
}
