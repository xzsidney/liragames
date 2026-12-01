import type {
  MissionCategoryFilter,
  MissionPillarFilter,
} from '@/features/missions/hooks/useMissionFilters';
import { cn } from '@/shared/lib/cn';

export interface MissionFilterBarProps {
  categoryFilter: MissionCategoryFilter;
  onCategoryChange: (value: MissionCategoryFilter) => void;
  pillarFilter: MissionPillarFilter;
  onPillarChange: (value: MissionPillarFilter) => void;
}

export function MissionFilterBar({
  categoryFilter,
  onCategoryChange,
  pillarFilter,
  onPillarChange,
}: MissionFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {/* Categoria */}
      <div className="inline-flex rounded-lg border border-lead bg-charcoal p-0.5 gap-0.5">
        {(
          [
            { id: 'ALL', label: 'Todas' },
            { id: 'HUNT', label: 'Caçadas' },
            { id: 'OPERATION', label: 'Operações' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onCategoryChange(item.id)}
            className={cn(
              'rounded-md px-2.5 py-1 font-serif text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
              categoryFilter === item.id
                ? 'bg-blood text-white'
                : 'text-parchment-muted hover:text-gold-bright',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Pilar */}
      <div className="inline-flex rounded-lg border border-lead bg-charcoal p-0.5 gap-0.5">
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
              'rounded-md px-2 py-1 font-sans text-[10.5px] font-semibold transition-colors cursor-pointer',
              pillarFilter === item.id
                ? 'bg-gold-antique/25 text-gold-bright border border-gold-antique/45'
                : 'text-parchment-muted hover:text-parchment',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
