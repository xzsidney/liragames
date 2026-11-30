import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Compass,
  Home,
  Loader2,
  MapPin,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useAvailableMissionsQuery,
  useCharacterDetailQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import {
  findLocationContext,
  slugifyZoneName,
} from '@/features/character/model/radarMapping';
import type { ResolveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { MapActiveMissionPill } from '@/features/map/components/MapActiveMissionPill';
import { TemporaryShelterModal } from '@/features/map/components/TemporaryShelterModal';
import {
  NOCTURNA_MACRO_ART,
  NOCTURNA_ZONES,
} from '@/features/map/data/nocturnaMapConfig';
import { useIsPortrait } from '@/features/map/hooks/useIsPortrait';
import {
  useActiveMissionQuery,
  useCancelIdleMissionMutation,
  useResolveIdleMissionMutation,
  useStartIdleMissionMutation,
} from '@/features/map/hooks/useMapActions';
import { computeZoneDiscoveryStats } from '@/features/map/model/mapHelpers';
import { RefugeOperationsModal } from '@/features/refuge/components/RefugeOperationsModal';
import { GameShell } from '@/shared/layout/GameShell';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

type MacroModal = 'operations' | 'shelter' | null;

export default function MacroMapPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();
  const isPortrait = useIsPortrait();

  const [activeModal, setActiveModal] = useState<MacroModal>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [startingMissionId, setStartingMissionId] = useState<string | null>(null);
  const [lastResolvedMission, setLastResolvedMission] =
    useState<ResolveIdleMissionResponse | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const activeMissionQuery = useActiveMissionQuery(characterId);
  const availableMissionsQuery = useAvailableMissionsQuery();

  const startMissionMutation = useStartIdleMissionMutation(characterId);
  const resolveMissionMutation = useResolveIdleMissionMutation(characterId);
  const cancelMissionMutation = useCancelIdleMissionMutation(characterId);

  const zones = radarQuery.data ?? [];
  const nightStatus = nightQuery.data ?? null;
  const activeMission = activeMissionQuery.data ?? null;
  const availableMissions = availableMissionsQuery.data ?? [];
  const character = characterQuery.data ?? null;

  const currentLocId =
    nightStatus?.currentLocation?.id ?? character?.currentLocationId ?? null;
  const havenLocId =
    nightStatus?.havenLocation?.id ?? character?.Haven?.locationId ?? null;

  const currentCtx = useMemo(
    () => findLocationContext(zones, currentLocId),
    [zones, currentLocId],
  );
  const havenCtx = useMemo(
    () => findLocationContext(zones, havenLocId),
    [zones, havenLocId],
  );

  const zoneNodesBySlug = useMemo(() => {
    const map = new Map<string, (typeof zones)[number]>();
    for (const z of zones) {
      map.set(slugifyZoneName(z.name), z);
    }
    return map;
  }, [zones]);

  const totalCityStats = useMemo(() => {
    let total = 0;
    let discovered = 0;
    for (const z of zones) {
      const s = computeZoneDiscoveryStats(z);
      total += s.total;
      discovered += s.discovered;
    }
    return { total, discovered };
  }, [zones]);

  const handleStartMission = (missionId: string) => {
    setModalError(null);
    setLastResolvedMission(null);
    setStartingMissionId(missionId);
    startMissionMutation.mutate(missionId, {
      onSuccess: () => {
        setBanner({
          variant: 'info',
          message: 'Operação despachada nas sombras de Nocturna!',
        });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao iniciar operação.'));
      },
      onSettled: () => {
        setStartingMissionId(null);
      },
    });
  };

  const handleResolveMission = (activeMissionId: string) => {
    setModalError(null);
    resolveMissionMutation.mutate(activeMissionId, {
      onSuccess: (res) => {
        setLastResolvedMission(res);
        setBanner({
          variant: res.success ? 'success' : 'error',
          message: res.success
            ? `Operação "${res.report.title}" concluída!`
            : `Operação "${res.report.title}" falhou.`,
        });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao coletar operação.'));
      },
    });
  };

  const handleCancelMission = (activeMissionId: string) => {
    setModalError(null);
    cancelMissionMutation.mutate(activeMissionId, {
      onSuccess: () => {
        setBanner({ variant: 'info', message: 'Operação cancelada.' });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao cancelar operação.'));
      },
    });
  };

  if (!characterId || characterQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Abrindo Carta Estratégica de Nocturna...
        </p>
      </div>
    );
  }

  if (characterQuery.isError || !character) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center px-4">
        <Card variant="blood" className="w-full max-w-md p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
          <h1 className="font-decorative text-xl font-bold text-gold-bright">
            Mapa Indisponível
          </h1>
          <p className="font-lore text-sm text-parchment-warm">
            {extractApiError(
              characterQuery.error,
              'Não foi possível carregar os dados deste Membro.',
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Button variant="gold" size="md" onClick={() => void characterQuery.refetch()}>
              Tentar Novamente
            </Button>
            <Link
              to="/vampire"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar à Cripta
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const isAwayFromHaven = Boolean(
    currentLocId &&
      havenLocId &&
      currentLocId !== havenLocId &&
      !nightStatus?.isRestingInHaven,
  );

  return (
    <GameShell characterId={characterId} activeTab="map">
      {/* Palco Fullscreen com arte desktop/portrait */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-obsidian">
        <picture className="block h-full w-full">
          <source media="(orientation: portrait)" srcSet={NOCTURNA_MACRO_ART.mobile} />
          <img
            src={NOCTURNA_MACRO_ART.desktop}
            alt="Mapa macro de Nocturna com as cinco zonas"
            draggable={false}
            className="h-full w-full object-cover object-center brightness-[0.9] contrast-[1.04] select-none"
          />
        </picture>

        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 52%, rgba(4,6,12,0.58) 100%), linear-gradient(180deg, rgba(5,7,13,0.42) 0%, transparent 18%, transparent 74%, rgba(5,7,13,0.82) 100%)',
          }}
        />
      </div>

      {/* Chip discreto no topo esquerdo */}
      <div className="fixed top-16 left-3 sm:left-5 z-20 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-antique/35 bg-obsidian/88 px-3 py-1.5 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.78)]">
          <Compass className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
          <span className="font-serif text-[10.5px] sm:text-xs font-bold uppercase tracking-wider text-parchment">
            Nocturna • 5 Zonas
          </span>
          {totalCityStats.total > 0 && (
            <span className="hidden sm:inline font-mono text-[10.5px] text-cyan-300">
              {totalCityStats.discovered}/{totalCityStats.total} mapeados
            </span>
          )}
        </div>

        {nightStatus?.isSunHazardActive && (
          <button
            type="button"
            onClick={() => setActiveModal('shelter')}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-500/75 bg-blood-deep/90 px-3 py-1.5 font-serif text-[10.5px] font-bold uppercase tracking-wider text-red-100 animate-pulse shadow-[0_10px_26px_rgba(0,0,0,0.8)] cursor-pointer hover:bg-blood"
          >
            <Sun className="h-3.5 w-3.5 text-red-300" aria-hidden="true" />
            Abrigo Solar
          </button>
        )}
      </div>

      {/* Mini-badge de Operação Ativa no topo direito */}
      {activeMission && (
        <div className="fixed top-16 right-3 sm:right-5 z-20">
          <MapActiveMissionPill
            characterId={characterId}
            mission={activeMission}
            onOpenOperations={() => {
              setModalError(null);
              setActiveModal('operations');
            }}
            onCountdownZero={() => void activeMissionQuery.refetch()}
          />
        </div>
      )}

      {/* Feedback Banner */}
      {banner && (
        <div className="fixed top-28 left-1/2 z-40 w-[min(480px,calc(100vw-24px))] -translate-x-1/2">
          <AlertBanner
            variant={banner.variant}
            onDismiss={() => setBanner(null)}
            className="shadow-[0_14px_34px_rgba(0,0,0,0.88)] backdrop-blur-md"
          >
            {banner.message}
          </AlertBanner>
        </div>
      )}

      {/* Erro discreto de radar se falhar */}
      {radarQuery.isError && (
        <div className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2 w-[min(420px,calc(100vw-24px))]">
          <AlertBanner variant="error">
            Falha ao sincronizar territórios do radar.{' '}
            <button
              type="button"
              onClick={() => void radarQuery.refetch()}
              className="underline font-semibold cursor-pointer"
            >
              Recarregar
            </button>
          </AlertBanner>
        </div>
      )}

      {/* Camada dos 5 Beacons das Zonas */}
      <main
        aria-label="Mapa Macro de Nocturna — 5 Zonas"
        className="fixed inset-0 z-10 pointer-events-none"
      >
        {NOCTURNA_ZONES.map((zoneConfig) => {
          const pos = isPortrait ? zoneConfig.macro.mobile : zoneConfig.macro.desktop;
          const radarNode = zoneNodesBySlug.get(zoneConfig.id) ?? null;
          const stats = computeZoneDiscoveryStats(radarNode);

          const isHereZone = currentCtx?.zoneSlug === zoneConfig.id;
          const isHavenZone = havenCtx?.zoneSlug === zoneConfig.id;
          const isHighlighted = isHereZone || isHavenZone;

          return (
            <Link
              key={zoneConfig.id}
              to={`/personagem/${characterId}/mapa/${zoneConfig.id}`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                borderColor: isHighlighted ? '#f0d080' : zoneConfig.color,
                boxShadow: `0 10px 28px rgba(0,0,0,0.82), 0 0 20px ${zoneConfig.glow}`,
              }}
              className={cn(
                'group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-2 sm:gap-2.5 rounded-xl border bg-obsidian/90 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-left backdrop-blur-md transition-all duration-150 hover:-translate-y-[54%] hover:scale-105 hover:bg-charcoal/95 hover:z-20 whitespace-nowrap',
                isHighlighted && 'z-10 ring-1 ring-gold-bright/45',
              )}
            >
              {/* Pills dinâmicas no topo do beacon */}
              {(isHereZone || isHavenZone) && (
                <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 whitespace-nowrap">
                  {isHereZone && (
                    <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-400/75 bg-emerald-950/95 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase text-emerald-200 shadow-md">
                      <MapPin className="h-2.5 w-2.5" aria-hidden="true" />
                      VOCÊ
                    </span>
                  )}
                  {isHavenZone && (
                    <span className="inline-flex items-center gap-0.5 rounded-full border border-sky-400/75 bg-sky-950/95 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase text-sky-200 shadow-md">
                      <Home className="h-2.5 w-2.5" aria-hidden="true" />
                      SEU REFÚGIO
                    </span>
                  )}
                </span>
              )}

              {/* Ponto pulsante */}
              <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: zoneConfig.color }}
                />
                <span
                  className="relative inline-flex h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: zoneConfig.color,
                    boxShadow: `0 0 10px ${zoneConfig.color}`,
                  }}
                />
              </span>

              {/* Metadados da Zona */}
              <span className="flex flex-col leading-tight">
                <span className="font-serif text-xs sm:text-sm font-bold uppercase tracking-wider text-parchment group-hover:text-gold-bright transition-colors">
                  {zoneConfig.name}
                </span>
                <span className="font-mono text-[9.5px] sm:text-[10.5px] text-parchment-muted">
                  {radarQuery.isLoading
                    ? 'Sincronizando...'
                    : `${stats.discovered}/${stats.total} mapeados • ${stats.total} bairros`}
                </span>
              </span>
            </Link>
          );
        })}
      </main>

      {/* Modais sob demanda */}
      <RefugeOperationsModal
        open={activeModal === 'operations'}
        onClose={() => setActiveModal(null)}
        activeMission={activeMission}
        availableMissions={availableMissions}
        isLoadingMissions={availableMissionsQuery.isLoading}
        isDaytime={Boolean(nightStatus?.isDaytime)}
        startingMissionId={startingMissionId}
        isResolving={resolveMissionMutation.isPending}
        isCancelling={cancelMissionMutation.isPending}
        lastResolved={lastResolvedMission}
        errorMessage={modalError}
        onStartMission={handleStartMission}
        onResolveMission={handleResolveMission}
        onCancelMission={handleCancelMission}
        onCountdownZero={() => void activeMissionQuery.refetch()}
      />

      <TemporaryShelterModal
        open={activeModal === 'shelter'}
        onClose={() => setActiveModal(null)}
        characterId={characterId}
        character={character}
        nightStatus={nightStatus}
        currentDistrictName={nightStatus?.currentLocation?.name ?? currentCtx?.district.name}
        havenDistrictName={nightStatus?.havenLocation?.name ?? havenCtx?.district.name}
        isAwayFromHaven={isAwayFromHaven}
        onFeedback={setBanner}
      />
    </GameShell>
  );
}
