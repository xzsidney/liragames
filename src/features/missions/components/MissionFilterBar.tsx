import type {
  MissionCategoryCounts,
  MissionCategoryFilter,
  MissionPillarFilter,
} from '@/features/missions/hooks/useMissionFilters';
import { cn } from '@/shared/lib/cn';

export interface MissionFilterBarProps {
  categoryFilter: MissionCategoryFilter;
  onCategoryChange: (value: MissionCategoryFilter) => void;
  pillarFilter: MissionPillarFilter;
  onPillarChange: (value: MissionPillarFilter) => void;
  counts?: MissionCategoryCounts;
  showReconTab?: boolean;
  rightSlot?: React.ReactNode;
}

export function MissionFilterBar({
  categoryFilter,
  onCategoryChange,
  pillarFilter,
  onPillarChange,
  counts,
  showReconTab = false,
  rightSlot,
}: MissionFilterBarProps) {
  const categoryItems: Array<{
    id: MissionCategoryFilter;
    label: string;
    icon: string;
    count?: number;
  }> = [
    { id: 'ALL', label: 'Todas', icon: '⚔️', count: counts?.ALL },
    { id: 'HUNT', label: 'Caçadas', icon: '🩸', count: counts?.HUNT },
    { id: 'OPERATION', label: 'Operações', icon: '🗡️', count: counts?.OPERATION },
  ];

  if (showReconTab || (counts && counts.RECON > 0)) {
    categoryItems.push({
      id: 'RECON',
      label: 'Reconhecer',
      icon: '📡',
      count: counts?.RECON,
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Categoria com contadores */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onCategoryChange(item.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-serif text-[10.5px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                categoryFilter === item.id
                  ? 'border-red-400/50 bg-blood text-white shadow-[0_0_16px_rgba(138,3,3,0.45)]'
                  : 'border-lead bg-charcoal/85 text-parchment-muted hover:border-gold-antique/50 hover:text-gold-bright',
              )}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="opacity-80">({item.count})</span>
              )}
            </button>
          ))}
        </div>

        {/* Mini-HUD ou slot direito */}
        {rightSlot}
      </div>

      {/* Pilar */}
      <div className="flex flex-wrap items-center gap-1">
        <span className="font-mono text-[10px] uppercase tracking-wider text-parchment-muted mr-1">
          Pilar:
        </span>
        {(
          [
            { id: 'ALL', label: 'Todos' },
            { id: 'FISICO', label: '💪 Físico' },
            { id: 'SOCIAL', label: '🎭 Social' },
            { id: 'MENTAL', label: '🧠 Mental' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onPillarChange(item.id)}
            className={cn(
              'rounded-md border px-2 py-0.5 font-sans text-[10.5px] font-semibold transition-colors cursor-pointer',
              pillarFilter === item.id
                ? 'border-gold-antique/55 bg-gold-antique/20 text-gold-bright'
                : 'border-transparent bg-charcoal/60 text-parchment-muted hover:text-parchment',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
