import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export type ButtonVariant = 'blood' | 'gold' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonVariantOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  blood:
    'bg-blood hover:bg-blood-hover text-white border border-red-400/30 shadow-[0_0_24px_rgba(138,3,3,0.42)] hover:shadow-[0_0_32px_rgba(184,15,10,0.6)]',
  gold:
    'bg-gold-antique/15 hover:bg-gold-antique/25 text-gold-bright border border-gold-antique/60 hover:border-gold-bright shadow-[0_0_20px_rgba(201,168,76,0.16)]',
  ghost:
    'bg-transparent hover:bg-surface/80 text-parchment-warm hover:text-gold-bright border border-transparent',
  outline:
    'bg-charcoal/80 hover:bg-surface text-parchment border border-lead hover:border-gold-antique/70 hover:text-gold-bright',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-[11px] rounded-lg',
  md: 'px-5 py-2.5 text-xs rounded-lg',
  lg: 'px-7 py-3.5 text-xs sm:text-sm rounded-xl',
};

export function buttonVariants({
  variant = 'blood',
  size = 'md',
  className,
}: ButtonVariantOptions = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 font-serif font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright/70 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian active:translate-y-px',
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'blood',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
