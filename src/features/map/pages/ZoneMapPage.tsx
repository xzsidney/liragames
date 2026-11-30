import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useAvailableMissionsQuery,
  useCharacterDetailQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import {
  findLocationContext,
  findZoneBySlug,
  slugifyZoneName,
} from '@/features/character/model/radarMapping';
import type { ResolveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { DistrictDetailModal } from '@/features/map/components/DistrictDetailModal';
import { MapActiveMissionPill } from '@/features/map/components/MapActiveMissionPill';
import { RouteTransitModal } from '@/features/map/components/RouteTransitModal';
import { TemporaryShelterModal } from '@/features/map/components/TemporaryShelterModal';
import { ZoneDistrictListModal } from '@/features/map/components/ZoneDistrictListModal';
import {
  ZoneMapStage,
  type ZoneDistrictFilter,
} from '@/features/map/components/ZoneMapStage';
import { getZoneConfig } from '@/features/map/data/nocturnaMapConfig';
import { useIsPortrait } from '@/features/map/hooks/useIsPortrait';
import {
  useActiveMissionQuery,
  useCancelIdleMissionMutation,
  useResolveIdleMissionMutation,
  useStartIdleMissionMutation,
  useStartReconMutation,
} from '@/features/map/hooks/useMapActions';
import type { ExecuteTravelResponse } from '@/features/map/types/mapTypes';
import { RefugeOperationsModal } from '@/features/refuge/components/RefugeOperationsModal';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

type ActiveZoneModal = 'route' | 'district' | 'shelter' | 'operations' | 'list' | null;

export default function ZoneMapPage() {
  const { id: characterId = '', zoneId = '' } = useParams<{
    id: string;
    zoneId: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isPortrait = useIsPortrait();

  const [filter, setFilter] = useState<ZoneDistrictFilter>('ALL');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveZoneModal>(null);
  const [routeIntent, setRouteIntent] = useState<'district' | 'return-refuge'>('district');
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [startingMissionId, setStartingMissionId] = useState<string | null>(null);
  const [justDispatchedTitle, setJustDispatchedTitle] = useState<string | null>(null);
  const [lastResolvedMission, setLastResolvedMission] =
    useState<ResolveIdleMissionResponse | null>(null);

  const handledDeepLinkRef = useRef<string | null>(null);
  const handledReturnRefugeRef = useRef<boolean>(false);

  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const activeMissionQuery = useActiveMissionQuery(characterId);
  const availableMissionsQuery = useAvailableMissionsQuery();

  const startMissionMutation = useStartIdleMissionMutation(characterId);
  const resolveMissionMutation = useResolveIdleMissionMutation(characterId);
  const cancelMissionMutation = useCancelIdleMissionMutation(characterId);
  const startReconMutation = useStartReconMutation(characterId);

  const zones = radarQuery.data ?? [];
  const character = characterQuery.data ?? null;
  const nightStatus = nightQuery.data ?? null;
  const activeMission = activeMissionQuery.data ?? null;
  const availableMissions = availableMissionsQuery.data ?? [];

  const radarZone = useMemo(
    () => findZoneBySlug(zones, zoneId),
    [zones, zoneId],
  );

  const zoneConfig = useMemo(
    () => getZoneConfig(radarZone?.name ?? zoneId),
    [radarZone?.name, zoneId],
  );

  const resolvedZoneSlug = zoneConfig?.id ?? slugifyZoneName(radarZone?.name ?? zoneId);
  const districts = useMemo(() => radarZone?.children ?? [], [radarZone]);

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

  // Reseta estado local ao trocar de zona via barra inferior
  useEffect(() => {
    setSelectedDistrictId(null);
    setActiveModal(null);
    setRouteIntent('district');
    setJustDispatchedTitle(null);
    setModalError(null);
    handledDeepLinkRef.current = null;
    handledReturnRefugeRef.current = false;
  }, [zoneId]);

  // Fluxo ?returnRefuge=1: abre automaticamente o RouteTransitModal rumo ao Refúgio
  const returnRefugeParam = searchParams.get('returnRefuge') === '1';
  useEffect(() => {
    if (!returnRefugeParam) {
      handledReturnRefugeRef.current = false;
      return;
    }
    if (characterQuery.isLoading || nightQuery.isLoading || !havenCtx) return;

    if (currentLocId && havenCtx.district.id === currentLocId) {
      navigate(`/personagem/${characterId}`, { replace: true });
      return;
    }

    if (handledReturnRefugeRef.current) return;
    handledReturnRefugeRef.current = true;
    setSelectedDistrictId(havenCtx.district.id);
    setRouteIntent('return-refuge');
    setJustDispatchedTitle(null);
    setModalError(null);
    setActiveModal('route');
  }, [
    returnRefugeParam,
    characterQuery.isLoading,
    nightQuery.isLoading,
    havenCtx,
    currentLocId,
    characterId,
    navigate,
  ]);

  // Deep-link ?d=<districtId>
  const deepLinkDistrictId = searchParams.get('d');
  useEffect(() => {
    if (returnRefugeParam) return;
    if (!deepLinkDistrictId || districts.length === 0) return;
    if (characterQuery.isLoading || nightQuery.isLoading) return;
    if (handledDeepLinkRef.current === deepLinkDistrictId) return;

    const match = districts.find((d) => d.id === deepLinkDistrictId);
    if (match) {
      handledDeepLinkRef.current = deepLinkDistrictId;
      setSelectedDistrictId(match.id);
      setRouteIntent('district');
      setJustDispatchedTitle(null);
      setModalError(null);
      const isAlreadyHere = Boolean(currentLocId && match.id === currentLocId);
      setActiveModal(isAlreadyHere ? 'district' : 'route');
    }
  }, [
    returnRefugeParam,
    deepLinkDistrictId,
    districts,
    characterQuery.isLoading,
    nightQuery.isLoading,
    currentLocId,
  ]);

  const selectedDistrict = useMemo(
    () =>
      districts.find((d) => d.id === selectedDistrictId) ??
      (routeIntent === 'return-refuge' && havenCtx?.district.id === selectedDistrictId
        ? havenCtx.district
        : null),
    [districts, selectedDistrictId, routeIntent, havenCtx],
  );

  const clearMapQueryParams = () => {
    if (!searchParams.has('d') && !searchParams.has('returnRefuge')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('d');
    next.delete('returnRefuge');
    setSearchParams(next, { replace: true });
  };

  const handleSelectDistrict = (districtId: string) => {
    const isAlreadyHere = Boolean(currentLocId && districtId === currentLocId);
    setSelectedDistrictId(districtId);
    setRouteIntent('district');
    setJustDispatchedTitle(null);
    setModalError(null);
    setActiveModal(isAlreadyHere ? 'district' : 'route');
  };

  const handleCloseRouteModal = () => {
    setActiveModal(null);
    setRouteIntent('district');
    setModalError(null);
    clearMapQueryParams();
  };

  const handleCloseDistrictModal = () => {
    setActiveModal(null);
    setModalError(null);
    clearMapQueryParams();
  };

  const handleConfirmTravelSuccess = (res: ExecuteTravelResponse) => {
    setBanner({
      variant: res.travel.isSunHazardTriggered ? 'error' : 'success',
      message: res.message,
    });

    if (routeIntent === 'return-refuge') {
      setActiveModal(null);
      setRouteIntent('district');
      navigate(`/personagem/${characterId}`);
      return;
    }

    setRouteIntent('district');
    setJustDispatchedTitle(null);
    setModalError(null);
    clearMapQueryParams();
    setActiveModal('district');
  };

  const handleStartMission = (missionId: string) => {
    setModalError(null);
    setLastResolvedMission(null);
    setStartingMissionId(missionId);
    const missionTitle =
      selectedDistrict?.missions?.find((m) => m.id === missionId)?.title ??
      availableMissions.find((m) => m.id === missionId)?.title ??
      'Operação nas Sombras';

    startMissionMutation.mutate(missionId, {
      onSuccess: () => {
        setJustDispatchedTitle(missionTitle);
        setBanner({
          variant: 'info',
          message: `Operação "${missionTitle}" despachada em ${selectedDistrict?.name ?? 'Nocturna'}!`,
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

  const handleStartRecon = (districtId: string) => {
    setModalError(null);
    const districtName =
      districts.find((d) => d.id === districtId)?.name ?? 'distrito';

    startReconMutation.mutate(districtId, {
      onSuccess: (res) => {
        setJustDispatchedTitle(`Reconhecimento Urbano: ${districtName}`);
        setBanner({
          variant: 'info',
          message: res.message || `Reconhecimento iniciado em ${districtName}!`,
        });
      },
      onError: (err) => {
        setModalError(
          extractApiError(err, 'Erro ao iniciar missão de reconhecimento.'),
        );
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
        setModalError(extractApiError(err, 'Erro ao coletar recompensas.'));
      },
    });
  };

  const handleCancelMission = (activeMissionId: string) => {
    setModalError(null);
    cancelMissionMutation.mutate(activeMissionId, {
      onSuccess: () => {
        setBanner({ variant: 'info', message: 'Operação abortada.' });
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
          Sintonizando Mapa da Zona...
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
            Zona Inacessível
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

  if (!zoneConfig) {
    return (
      <GameShell characterId={characterId} activeTab="map">
        <div className="min-h-[100dvh] flex items-center justify-center px-4 pt-20 pb-28">
          <Card variant="accent" className="w-full max-w-md p-7 text-center space-y-4">
            <ShieldAlert className="mx-auto h-8 w-8 text-gold-bright" />
            <h1 className="font-decorative text-xl font-bold text-gold-bright">
              Zona Não Encontrada
            </h1>
            <p className="font-lore text-sm text-parchment-warm">
              O setor <span className="font-mono text-gold-bright">{zoneId}</span> não
              corresponde a nenhuma das 5 zonas mapeadas de Nocturna.
            </p>
            <Link
              to={`/personagem/${characterId}/mapa`}
              className={buttonVariants({ variant: 'gold', size: 'md' })}
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar às 5 Zonas
            </Link>
          </Card>
        </div>
      </GameShell>
    );
  }

  const isAwayFromHaven = Boolean(
    currentLocId &&
      havenLocId &&
      currentLocId !== havenLocId &&
      !nightStatus?.isRestingInHaven,
  );

  return (
    <GameShell
      characterId={characterId}
      activeTab="map"
      currentZoneSlug={resolvedZoneSlug}
    >
      <ZoneMapStage
        characterId={characterId}
        zoneConfig={zoneConfig}
        zoneName={radarZone?.name ?? zoneConfig.name}
        zoneDescription={radarZone?.description}
        districts={districts}
        selectedDistrictId={
          activeModal === 'district' || activeModal === 'route'
            ? selectedDistrictId
            : null
        }
        currentLocationId={currentLocId}
        havenLocationId={havenLocId}
        filter={filter}
        onFilterChange={setFilter}
        onOpenListModal={() => setActiveModal('list')}
        onSelectDistrict={handleSelectDistrict}
        isPortrait={isPortrait}
        isLoading={radarQuery.isLoading}
      />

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
        <div className="fixed top-36 sm:top-28 left-1/2 z-40 w-[min(480px,calc(100vw-24px))] -translate-x-1/2">
          <AlertBanner
            variant={banner.variant}
            onDismiss={() => setBanner(null)}
            className="shadow-[0_14px_34px_rgba(0,0,0,0.88)] backdrop-blur-md"
          >
            {banner.message}
          </AlertBanner>
        </div>
      )}

      {/* Lista Rápida de Bairros */}
      <ZoneDistrictListModal
        open={activeModal === 'list'}
        onClose={() => setActiveModal(null)}
        zoneName={radarZone?.name ?? zoneConfig.name}
        districts={districts}
        currentLocationId={currentLocId}
        havenLocationId={havenLocId}
        filter={filter}
        onFilterChange={setFilter}
        onSelectDistrict={handleSelectDistrict}
      />

      {/* Modal de Rota Ponto A -> Ponto B estilo Google Maps */}
      <RouteTransitModal
        open={activeModal === 'route'}
        onClose={handleCloseRouteModal}
        characterId={characterId}
        characterMoney={character.money ?? 0}
        zoneName={
          routeIntent === 'return-refuge'
            ? (havenCtx?.zone.name ?? radarZone?.name ?? zoneConfig.name)
            : (radarZone?.name ?? zoneConfig.name)
        }
        targetDistrict={selectedDistrict}
        currentLocationId={currentLocId}
        currentLocationName={
          nightStatus?.currentLocation?.name ?? currentCtx?.district.name
        }
        havenLocationId={havenLocId}
        nightStatus={nightStatus}
        activeMission={activeMission}
        intent={routeIntent}
        onConfirmTravelSuccess={handleConfirmTravelSuccess}
        onOpenOperations={() => {
          setModalError(null);
          setActiveModal('operations');
        }}
        onOpenShelter={() => {
          setModalError(null);
          setActiveModal('shelter');
        }}
      />

      {/* Modal "Dentro do Bairro" + Prévia de Trânsito */}
      <DistrictDetailModal
        open={activeModal === 'district'}
        onClose={handleCloseDistrictModal}
        characterId={characterId}
        zoneName={radarZone?.name ?? zoneConfig.name}
        district={selectedDistrict}
        currentLocationId={currentLocId}
        havenLocationId={havenLocId}
        nightStatus={nightStatus}
        activeMission={activeMission}
        startingMissionId={startingMissionId}
        isStartingRecon={startReconMutation.isPending}
        justDispatchedTitle={justDispatchedTitle}
        errorMessage={modalError}
        onStartMission={handleStartMission}
        onStartRecon={handleStartRecon}
        onOpenOperations={() => {
          setModalError(null);
          setActiveModal('operations');
        }}
        onOpenShelter={() => {
          setModalError(null);
          setActiveModal('shelter');
        }}
      />

      {/* Modal de Abrigos Temporários & Emergência Solar */}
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

      {/* Modal de Acompanhamento da Operação Ativa */}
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
    </GameShell>
  );
}
