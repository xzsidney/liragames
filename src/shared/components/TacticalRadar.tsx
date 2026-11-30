import { cn } from '@/shared/lib/cn';

export interface TacticalRadarBlip {
  id: string;
  label: string;
  shortLabel?: string;
  x: number;
  y: number;
  color: string;
  status: 'DISCOVERED' | 'RUMOR';
  isCurrentLocation?: boolean;
  isHaven?: boolean;
}

export interface TacticalRadarProps {
  blips: TacticalRadarBlip[];
  selectedBlipId?: string | null;
  onSelectBlip?: (blip: TacticalRadarBlip) => void;
  size?: 'sm' | 'md';
  showLabels?: boolean;
  quadrantLabels?: [string, string, string, string] | null;
  className?: string;
}

const DEFAULT_QUADRANTS: [string, string, string, string] = [
  '01 • ZN',
  '02 • ZL',
  '03 • ZS',
  '04 • ZO',
];

export function TacticalRadar({
  blips,
  selectedBlipId,
  onSelectBlip,
  size = 'md',
  showLabels = true,
  quadrantLabels,
  className,
}: TacticalRadarProps) {
  const resolvedQuadrants =
    quadrantLabels === null
      ? null
      : (quadrantLabels ?? (size === 'md' ? DEFAULT_QUADRANTS : null));

  const isCompact = size === 'sm';

  return (
    <div
      className={cn(
        'relative aspect-square w-full rounded-full border-2 border-cyan-500/40 bg-[radial-gradient(circle_at_center,rgba(8,60,90,0.22)_0%,rgba(6,10,18,0.96)_100%)] shadow-[0_0_40px_rgba(34,211,238,0.12),inset_0_0_60px_rgba(34,211,238,0.12)] overflow-hidden',
        isCompact ? 'max-w-[188px]' : 'max-w-[360px]',
        className,
      )}
    >
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="12"
          fill="none"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="0.35"
        />
        <circle
          cx="50"
          cy="50"
          r="24"
          fill="none"
          stroke="rgba(34,211,238,0.24)"
          strokeWidth="0.35"
        />
        <circle
          cx="50"
          cy="50"
          r="36"
          fill="none"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="0.35"
        />
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="rgba(34,211,238,0.18)"
          strokeWidth="0.35"
        />
        <line
          x1="50"
          y1="3"
          x2="50"
          y2="97"
          stroke="rgba(34,211,238,0.24)"
          strokeWidth="0.35"
        />
        <line
          x1="3"
          y1="50"
          x2="97"
          y2="50"
          stroke="rgba(34,211,238,0.24)"
          strokeWidth="0.35"
        />
        <line
          x1="16"
          y1="16"
          x2="84"
          y2="84"
          stroke="rgba(34,211,238,0.1)"
          strokeWidth="0.3"
        />
        <line
          x1="84"
          y1="16"
          x2="16"
          y2="84"
          stroke="rgba(34,211,238,0.1)"
          strokeWidth="0.3"
        />
      </svg>

      {/* Feixe de varredura */}
      <div
        className="animate-radar-sweep pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 74%, rgba(34, 211, 238, 0.12) 92%, rgba(34, 211, 238, 0.48) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Quadrantes */}
      {resolvedQuadrants && (
        <>
          <span className="pointer-events-none absolute top-4 left-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
            {resolvedQuadrants[0]}
          </span>
          <span className="pointer-events-none absolute top-4 right-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
            {resolvedQuadrants[1]}
          </span>
          <span className="pointer-events-none absolute bottom-4 right-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
            {resolvedQuadrants[2]}
          </span>
          <span className="pointer-events-none absolute bottom-4 left-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
            {resolvedQuadrants[3]}
          </span>
        </>
      )}

      {/* Centro */}
      <span
        className={cn(
          'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]',
          isCompact ? 'h-2 w-2' : 'h-2.5 w-2.5',
        )}
        aria-hidden="true"
      />

      {/* Blips clicáveis */}
      {blips.map((blip) => {
        const isSelected = blip.id === selectedBlipId;
        const isRumor = blip.status === 'RUMOR';
        const displayLabel = blip.shortLabel ?? blip.label;

        return (
          <button
            key={blip.id}
            type="button"
            onClick={() => onSelectBlip?.(blip)}
            aria-label={`Inspecionar distrito ${blip.label}`}
            style={{ left: `${blip.x}%`, top: `${blip.y}%` }}
            className={cn(
              'group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none',
              isCompact ? 'p-1' : 'p-1.5',
              isSelected && 'z-20',
            )}
          >
            {blip.isCurrentLocation && (
              <span
                className={cn(
                  'pointer-events-none absolute inset-0 m-auto rounded-full border border-emerald-400/80 animate-ping',
                  isCompact ? 'h-4 w-4' : 'h-5 w-5',
                )}
                aria-hidden="true"
              />
            )}

            <span
              className={cn(
                'relative flex items-center justify-center rounded-full transition-all duration-200',
                isRumor
                  ? isCompact
                    ? 'h-3.5 w-3.5 border border-dashed border-parchment-muted bg-charcoal/90 text-[8px] font-bold text-parchment'
                    : 'h-4 w-4 border border-dashed border-parchment-muted bg-charcoal/90 text-[9px] font-bold text-parchment'
                  : isCompact
                    ? 'h-2.5 w-2.5'
                    : 'h-3.5 w-3.5',
                blip.isHaven && 'ring-1 ring-gold-bright/90 ring-offset-1 ring-offset-obsidian',
                blip.isCurrentLocation && 'ring-2 ring-emerald-400 ring-offset-1 ring-offset-obsidian',
                isSelected && 'scale-125 ring-2 ring-white/85 ring-offset-2 ring-offset-obsidian',
              )}
              style={{
                backgroundColor: isRumor ? undefined : blip.color,
                boxShadow: isRumor
                  ? '0 0 10px rgba(148,148,158,0.4)'
                  : `0 0 14px ${blip.color}`,
              }}
            >
              {isRumor && '?'}
            </span>

            <span
              className={cn(
                'pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-obsidian/90 px-1.5 py-0.5 font-mono text-[9px] text-parchment transition-opacity',
                showLabels
                  ? 'opacity-85 group-hover:opacity-100'
                  : isSelected
                    ? 'opacity-95'
                    : 'opacity-0 group-hover:opacity-100',
              )}
            >
              {displayLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
