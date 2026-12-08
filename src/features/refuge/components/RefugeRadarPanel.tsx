import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  findLocationContext,
  mapDistrictsToRadarBlips,
  slugifyZoneName,
  sortRadarZones,
} from '@/features/character/model/radarMapping';
import type { RadarLocationNode } from '@/features/character/types/characterDetail';
import { TacticalRadar, type TacticalRadarBlip } from '@/shared/components/TacticalRadar';

export interface RefugeRadarPanelProps {
  characterId: string;
  zones: RadarLocationNode[];
  currentLocationId?: string | null;
  havenLocationId?: string | null;
}

export function RefugeRadarPanel({
  characterId,
  zones,
  currentLocationId,
  havenLocationId,
}: RefugeRadarPanelProps) {
  const navigate = useNavigate();
  const orderedZones = useMemo(() => sortRadarZones(zones), [zones]);

  const activeZone = useMemo(() => {
    const currentCtx = findLocationContext(orderedZones, currentLocationId);
    if (currentCtx) return currentCtx.zone;
    const havenCtx = findLocationContext(orderedZones, havenLocationId);
    if (havenCtx) return havenCtx.zone;
    return orderedZones[0] ?? null;
  }, [orderedZones, currentLocationId, havenLocationId]);

  const districts = useMemo(() => activeZone?.children ?? [], [activeZone]);
  const activeZoneSlug = activeZone ? slugifyZoneName(activeZone.name) : '';

  const blips = useMemo(
    () =>
      mapDistrictsToRadarBlips(districts, {
        currentLocationId,
        havenLocationId,
      }),
    [districts, currentLocationId, havenLocationId],
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    havenLocationId ?? currentLocationId ?? null,
  );

  const handleSelectBlip = (blip: TacticalRadarBlip) => {
    setSelectedId(blip.id);
    if (activeZoneSlug) {
      navigate(`/personagem/${characterId}/mapa/${activeZoneSlug}?d=${encodeURIComponent(blip.id)}`);
    }
  };

  const handleOpenZoneMap = () => {
    const target = activeZoneSlug
      ? `/personagem/${characterId}/mapa/${activeZoneSlug}`
      : `/personagem/${characterId}/mapa`;
    navigate(target);
  };

  return (
    <div className="flex items-center justify-center">
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenZoneMap}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpenZoneMap();
        }}
        title="Clique no Radar para abrir o Mapa da Zona"
        className="rounded-full p-2 transition hover:scale-[1.02] cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
      >
        <TacticalRadar
          blips={blips}
          selectedBlipId={selectedId}
          onSelectBlip={handleSelectBlip}
          size="md"
          showLabels={false}
          quadrantLabels={null}
          className="w-72 sm:w-80"
        />
      </div>
    </div>
  );
}
