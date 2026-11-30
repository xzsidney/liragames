import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export type AlertBannerVariant = 'error' | 'success' | 'info';

const variantStyles: Record<
  AlertBannerVariant,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  error: {
    container: 'border-red-500/60 bg-blood-deep/65 text-red-100',
    iconColor: 'text-red-400',
    Icon: AlertCircle,
  },
  success: {
    container: 'border-emerald-500/50 bg-emerald-950/55 text-emerald-100',
    iconColor: 'text-emerald-400',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-gold-antique/50 bg-gold-antique/10 text-parchment-warm',
    iconColor: 'text-gold-bright',
    Icon: Info,
  },
};

export interface AlertBannerProps {
  variant?: AlertBannerVariant;
  title?: string;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function AlertBanner({
  variant = 'info',
  title,
  children,
  onDismiss,
  className,
}: AlertBannerProps) {
  const { container, iconColor, Icon } = variantStyles[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 font-sans text-xs sm:text-sm leading-relaxed',
        container,
        className,
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-serif text-xs font-bold uppercase tracking-wider mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar aviso"
          className="shrink-0 rounded-md p-1 text-current/70 hover:text-current transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
