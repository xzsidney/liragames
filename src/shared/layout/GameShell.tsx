import type { ReactNode } from 'react';
import {
  useActiveMissionQuery,
  useCharacterDetailQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import { findLocationContext } from '@/features/character/model/radarMapping';
import { GameBottomNav, type GameShellTab } from '@/shared/layout/GameBottomNav';
import { GameTopHud } from '@/shared/layout/GameTopHud';

export interface GameShellProps {
  characterId: string;
  activeTab: GameShellTab;
  currentZoneSlug?: string | null;
  hideBottomNav?: boolean;
  compactDesktopNav?: boolean;
  children: ReactNode;
}

export function GameShell({
  characterId,
  activeTab,
  currentZoneSlug,
  hideBottomNav = false,
  compactDesktopNav = false,
  children,
}: GameShellProps) {
  const { data: character, isLoading: loadingChar } = useCharacterDetailQuery(characterId);
  const { data: nightStatus, isLoading: loadingNight } = useNightStatusQuery(characterId);
  const { data: zones = [] } = useRadarLocationsQuery(characterId);
  const { data: activeMission = null } = useActiveMissionQuery(characterId);

  const currentLocId = nightStatus?.currentLocation?.id ?? character?.currentLocationId ?? null;
  const havenLocId =
    nightStatus?.havenLocation?.id ?? character?.Haven?.locationId ?? null;

  const currentContext = findLocationContext(zones, currentLocId);
  const havenContext = findLocationContext(zones, havenLocId);

  const resolvedLocationName =
    nightStatus?.currentLocation?.name ?? currentContext?.district.name ?? null;
  const resolvedZoneName =
    nightStatus?.currentLocation?.zoneName ?? currentContext?.zone.name ?? null;
  const resolvedZoneSlug = currentContext?.zoneSlug ?? havenContext?.zoneSlug ?? null;

  const isAwayFromHaven = Boolean(
    currentLocId && havenLocId && currentLocId !== havenLocId,
  );

  return (
    <div className="relative min-h-[100dvh] bg-obsidian text-parchment">
      <GameTopHud
        characterId={characterId}
        currentHourFormatted={nightStatus?.currentHourFormatted ?? '20:00'}
        isDaytime={Boolean(nightStatus?.isDaytime)}
        isSunHazardActive={Boolean(nightStatus?.isSunHazardActive)}
        money={character?.money ?? 0}
        locationName={resolvedLocationName}
        zoneName={resolvedZoneName}
        zoneSlug={resolvedZoneSlug}
        activeMission={activeMission}
        isLoading={loadingChar || loadingNight}
      />

      {children}

      {!hideBottomNav && (
        <GameBottomNav
          characterId={characterId}
          activeTab={activeTab}
          zones={zones}
          currentZoneId={currentContext?.zone.id ?? null}
          havenZoneId={havenContext?.zone.id ?? null}
          havenZoneSlug={havenContext?.zoneSlug ?? null}
          currentZoneSlug={currentZoneSlug}
          isAwayFromHaven={isAwayFromHaven}
          compactDesktop={compactDesktopNav}
        />
      )}
    </div>
  );
}
