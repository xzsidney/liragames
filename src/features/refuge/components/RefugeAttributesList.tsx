import {
  BedDouble,
  Box,
  DoorOpen,
  EyeOff,
  Lock,
  MapPin,
  Zap,
} from 'lucide-react';
import type { CharacterHaven, HavenUpgradeType } from '@/features/character/types/characterDetail';
import {
  getHavenAttributeValue,
  REFUGE_ATTRIBUTES_CATALOG,
} from '@/features/refuge/model/refugeAttributes';
import { cn } from '@/shared/lib/cn';

const ATTRIBUTE_ICONS: Record<HavenUpgradeType, typeof Lock> = {
  security: Lock,
  luxury: BedDouble,
  obscurity: EyeOff,
  size: Box,
  escape_routes: DoorOpen,
  network: Zap,
  domain: MapPin,
};

export interface RefugeAttributesListProps {
  haven: CharacterHaven | null | undefined;
}

export function RefugeAttributesList({ haven }: RefugeAttributesListProps) {
  return (
    <div className="space-y-2.5 md:border-r md:border-white/10 md:pr-8">
      <div className="text-center font-mono text-[11px] font-bold uppercase tracking-widest text-[#d6b267]">
        Atributos do Refúgio
      </div>

      {REFUGE_ATTRIBUTES_CATALOG.map((attr) => {
        const value = getHavenAttributeValue(haven, attr.field);
        const Icon = ATTRIBUTE_ICONS[attr.key];

        return (
          <div key={attr.key} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-100">
              <span className="inline-flex items-center gap-2">
                <Icon className={cn('h-3.5 w-3.5', attr.iconColorClass)} aria-hidden="true" />
                <span>{attr.label}</span>
              </span>
              <strong className="font-mono text-white">{value}/5</strong>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }, (_, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'h-1.5 rounded-sm transition-colors',
                    idx < value ? attr.barColorClass : 'bg-white/15',
                  )}
                />
              ))}
            </div>

            <p className="font-sans text-[10.5px] leading-tight text-zinc-400">
              {attr.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
