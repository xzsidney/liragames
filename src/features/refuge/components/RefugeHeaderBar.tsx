import { Clock, ShieldCheck, Warehouse } from 'lucide-react';
import type { RefugeVisualTier } from '@/features/character/model/refugeVisuals';
import { cn } from '@/shared/lib/cn';

export interface RefugeHeaderBarProps {
  visualTier: RefugeVisualTier;
  havenDistrictName: string;
  currentHourFormatted: string;
  isDaytime: boolean;
  isSunHazardActive: boolean;
  isAwayFromHaven: boolean;
}

export function RefugeHeaderBar({
  visualTier,
  havenDistrictName,
  currentHourFormatted,
  isDaytime,
  isSunHazardActive,
  isAwayFromHaven,
}: RefugeHeaderBarProps) {
  return (
    <div className="space-y-3 shrink-0">
      {/* Linha Superior: Nome do Refúgio (Esquerda) + Relógio (Direita) */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d6b267]/35 bg-[#d6b267]/10 text-[#e6c273]">
            <Warehouse className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="font-sans text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-white leading-tight truncate">
              {visualTier.name}
            </h1>
            <span className="block font-sans text-xs text-zinc-400 truncate">
              Refúgio • {visualTier.levelRangeLabel}
            </span>
          </div>
        </div>

        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-bold',
            isSunHazardActive
              ? 'border-red-400/70 bg-red-950/80 text-red-200 animate-pulse'
              : 'border-amber-400/35 bg-black/55 text-[#f5deb3]',
          )}
        >
          <Clock className="h-3.5 w-3.5 text-[#e4bf70]" aria-hidden="true" />
          <span>
            {currentHourFormatted} • {isDaytime ? 'DIURNO' : 'NOTURNO'}
          </span>
        </span>
      </div>

      {/* Tags logo abaixo da linha superior */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-bold',
            isAwayFromHaven
              ? 'border-amber-500/45 bg-amber-950/70 text-amber-200'
              : 'border-emerald-500/40 bg-[#0d2722]/90 text-emerald-300',
          )}
        >
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          {isAwayFromHaven ? 'EM TRÂNSITO' : 'PROTEGIDO'}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-[#0d2722]/75 px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase text-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {havenDistrictName}
        </span>
      </div>
    </div>
  );
}
