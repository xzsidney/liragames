import { cn } from '@/shared/lib/cn';

export interface BrandLogoProps {
  showSubtitle?: boolean;
  compact?: boolean;
  className?: string;
}

export function AnkhIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn('h-5 w-5', className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a4.8 4.8 0 0 0-3.2 8.4L12 13.5l3.2-3.1A4.8 4.8 0 0 0 12 2Z" />
      <path d="M12 13.5V22" />
      <path d="M7.5 16.5h9" />
    </svg>
  );
}

export function BrandLogo({
  showSubtitle = true,
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-3 group', className)}>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-lg bg-charcoal border border-gold-antique/50 shadow-md transition-colors duration-200 group-hover:border-gold-bright group-hover:shadow-[0_0_18px_rgba(201,168,76,0.25)]',
          compact ? 'h-9 w-9' : 'h-10 w-10',
        )}
      >
        <AnkhIcon className="text-gold-antique transition-colors group-hover:text-gold-bright" />
      </span>
      <span className="block">
        <span className="font-decorative block text-base sm:text-lg font-bold tracking-wider text-gold-bright leading-none">
          LiraRPG{' '}
          <span className="font-serif text-xs sm:text-sm font-semibold text-gold-antique/85">
            • NOCTURNA
          </span>
        </span>
        {showSubtitle && (
          <span className="mt-1 block font-sans text-[10px] uppercase tracking-[0.22em] text-parchment-muted">
            Living World Engine
          </span>
        )}
      </span>
    </span>
  );
}
