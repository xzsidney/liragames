import { cn } from '@/shared/lib/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  accent?: 'gold' | 'blood';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  accent = 'gold',
  className,
}: SectionHeadingProps) {
  const isCenter = align === 'center';

  return (
    <div
      className={cn(
        isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl text-left',
        'mb-12 sm:mb-14',
        className,
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            'mb-2.5 block font-sans text-xs font-semibold uppercase tracking-[0.26em]',
            accent === 'blood' ? 'text-red-400' : 'text-gold-antique',
          )}
        >
          {eyebrow}
        </span>
      )}
      <h2 className="font-decorative text-2xl sm:text-4xl font-bold tracking-wide text-gold-bright leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 font-lore text-base sm:text-lg text-parchment-warm leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
