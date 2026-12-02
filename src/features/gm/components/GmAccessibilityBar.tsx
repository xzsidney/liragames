import { Eye, Type } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export type GmFontScale = 'normal' | 'large' | 'xlarge';

export interface GmAccessibilityBarProps {
  fontScale: GmFontScale;
  highContrast: boolean;
  onFontScaleChange: (scale: GmFontScale) => void;
  onToggleHighContrast: () => void;
}

const FONT_OPTIONS: Array<{ value: GmFontScale; label: string }> = [
  { value: 'normal', label: 'A Normal (16px)' },
  { value: 'large', label: 'A+ Grande (19px)' },
  { value: 'xlarge', label: 'A++ Muito Grande (22px)' },
];

export function GmAccessibilityBar({
  fontScale,
  highContrast,
  onFontScaleChange,
  onToggleHighContrast,
}: GmAccessibilityBarProps) {
  return (
    <div
      role="region"
      aria-label="Acessibilidade Visual"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-antique/40 bg-charcoal px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright mr-1">
          <Type className="h-4 w-4" aria-hidden="true" />
          Tamanho do Texto:
        </span>
        {FONT_OPTIONS.map((opt) => {
          const active = fontScale === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFontScaleChange(opt.value)}
              aria-pressed={active}
              className={cn(
                'rounded-lg border px-3 py-1.5 font-sans text-xs font-semibold transition-colors cursor-pointer',
                active
                  ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                  : 'border-lead bg-obsidian text-parchment hover:border-gold-antique/60',
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleHighContrast}
        aria-pressed={highContrast}
        className={cn(
          'inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-sans text-xs font-semibold transition-colors cursor-pointer',
          highContrast
            ? 'border-amber-300 bg-amber-400 text-black'
            : 'border-lead bg-obsidian text-parchment hover:border-gold-antique/70 hover:text-gold-bright',
        )}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        {highContrast ? 'Alto Contraste: ATIVO' : 'Ativar Alto Contraste'}
      </button>
    </div>
  );
}
