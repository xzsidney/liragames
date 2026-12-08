import type { ReactNode } from 'react';
import {
  useActiveMissionQuery,
  useCharacterDetailQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import { findLocationContext } from '@/features/character/model/radarMapping';
import {
  extractHavenRefugeTypeId,
  resolveActiveRefugeVisualTier,
} from '@/features/character/model/refugeVisuals';
import type { GameShellTab } from '@/shared/layout/GameBottomNav';
import { GameCentralFrame } from '@/shared/layout/GameCentralFrame';
import {
  GameTopNav,
  type RefugeModalAction,
  type TopNavActionItem,
} from '@/shared/layout/GameTopNav';
import { useUiPreferencesStore } from '@/stores/uiPreferencesStore';

export interface GameShellProps {
  characterId: string;
  activeTab: GameShellTab;
  currentZoneSlug?: string | null;
  hideBottomNav?: boolean;
  compactDesktopNav?: boolean;
  useCentralFrame?: boolean;
  centralFrameScrollable?: boolean;
  centralFrameMaxWidth?: string;
  onRefugeAction?: (action: RefugeModalAction) => void;
  topActions?: TopNavActionItem[];
  children: ReactNode;
}

export function GameShell({
  characterId,
  activeTab,
  currentZoneSlug,
  hideBottomNav = false,
  useCentralFrame = true,
  centralFrameScrollable = true,
  centralFrameMaxWidth = 'max-w-[1160px]',
  onRefugeAction,
  topActions,
  children,
}: GameShellProps) {
  const { data: character } = useCharacterDetailQuery(characterId);
  const { data: nightStatus } = useNightStatusQuery(characterId);
  const { data: zones = [] } = useRadarLocationsQuery(characterId);
  const { data: activeMission } = useActiveMissionQuery(characterId);

  const sceneOverrideId = useUiPreferencesStore(
    (s) => s.refugeSceneOverrides[characterId] ?? null,
  );

  const currentLocId = nightStatus?.currentLocation?.id ?? character?.currentLocationId ?? null;
  const havenLocId =
    nightStatus?.havenLocation?.id ?? character?.Haven?.locationId ?? null;

  const currentContext = findLocationContext(zones, currentLocId);
  const havenContext = findLocationContext(zones, havenLocId);

  const isAwayFromHaven = Boolean(
    currentLocId && havenLocId && currentLocId !== havenLocId,
  );

  const activeVisualTier = resolveActiveRefugeVisualTier(
    character?.Haven?.securityLevel ?? 1,
    character?.Haven?.luxuryLevel ?? 1,
    sceneOverrideId,
    extractHavenRefugeTypeId(character?.Haven),
  );

  return (
    <div className="relative h-[100dvh] overflow-hidden flex flex-col bg-obsidian text-parchment">
      {/* Cenário de Fundo Global do Personagem */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={activeVisualTier.image}
          alt={activeVisualTier.name}
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,11,16,0.45) 0%, rgba(8,11,16,0.22) 45%, rgba(8,11,16,0.85) 100%)',
          }}
        />
      </div>

      {!hideBottomNav && (
        <GameTopNav
          characterId={characterId}
          characterName={character?.name}
          clanName={character?.DefinitionClan?.name}
          avatarUrl={character?.avatarUrl}
          activeTab={activeTab}
          zones={zones}
          currentZoneId={currentContext?.zone.id ?? null}
          havenZoneId={havenContext?.zone.id ?? null}
          havenZoneSlug={havenContext?.zoneSlug ?? null}
          currentZoneSlug={currentZoneSlug}
          isAwayFromHaven={isAwayFromHaven}
          hasActiveMission={Boolean(activeMission)}
          onRefugeAction={onRefugeAction}
          actions={topActions}
        />
      )}

      {useCentralFrame ? (
        <GameCentralFrame
          scrollable={centralFrameScrollable}
          maxWidthClass={centralFrameMaxWidth}
        >
          {children}
        </GameCentralFrame>
      ) : (
        <main className="relative z-10 flex-1 min-h-0 overflow-y-auto">{children}</main>
      )}
    </div>
  );
}
