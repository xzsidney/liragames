import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useActiveMissionQuery,
  useAvailableMissionsQuery,
  useAwakenNewNightMutation,
  useCancelIdleMissionMutation,
  useCharacterActivitiesQuery,
  useCharacterDetailQuery,
  useConsumeBloodBagMutation,
  useHireRetainerMutation,
  useNightStatusQuery,
  useRadarLocationsQuery,
  useResolveIdleMissionMutation,
  useReturnToHavenMutation,
  useStartIdleMissionMutation,
  useUpgradeHavenMutation,
} from '@/features/character/hooks/useCharacterGame';
import { findLocationContext } from '@/features/character/model/radarMapping';
import {
  extractHavenRefugeTypeId,
  extractHavenRetainers,
  resolveActiveRefugeVisualTier,
} from '@/features/character/model/refugeVisuals';
import type {
  AwakenNewNightResponse,
  ResolveIdleMissionResponse,
} from '@/features/character/types/characterDetail';
import { RefugeActionDock } from '@/features/refuge/components/RefugeActionDock';
import { RefugeActiveMissionFloat } from '@/features/refuge/components/RefugeActiveMissionFloat';
import { RefugeInfoCard } from '@/features/refuge/components/RefugeInfoCard';
import { RefugeMiniRadarWidget } from '@/features/refuge/components/RefugeMiniRadarWidget';
import { RefugeMobilityLogModal } from '@/features/refuge/components/RefugeMobilityLogModal';
import { RefugeOperationsModal } from '@/features/refuge/components/RefugeOperationsModal';
import { RefugeRestModal } from '@/features/refuge/components/RefugeRestModal';
import { RefugeStage } from '@/features/refuge/components/RefugeStage';
import { RefugeUpgradeModal } from '@/features/refuge/components/RefugeUpgradeModal';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useUiPreferencesStore } from '@/stores/uiPreferencesStore';

type ActiveModal = 'rest' | 'upgrade' | 'operations' | 'mobility' | null;

export default function RefugePage() {
  const { id: characterId = '' } = useParams<{ id: string }>();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [modalError, setModalError] = useState<string | null>(null);
  const [upgradeSuccess, setUpgradeSuccess] = useState<string | null>(null);
  const [lastAwakenResult, setLastAwakenResult] =
    useState<AwakenNewNightResponse | null>(null);
  const [lastResolvedMission, setLastResolvedMission] =
    useState<ResolveIdleMissionResponse | null>(null);
  const [hiringRetainerId, setHiringRetainerId] = useState<string | null>(null);
  const [startingMissionId, setStartingMissionId] = useState<string | null>(null);

  const sceneOverrideId = useUiPreferencesStore(
    (s) => s.refugeSceneOverrides[characterId] ?? null,
  );
  const setRefugeSceneOverride = useUiPreferencesStore(
    (s) => s.setRefugeSceneOverride,
  );

  // Queries reais
  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const availableMissionsQuery = useAvailableMissionsQuery();
  const activeMissionQuery = useActiveMissionQuery(characterId);
  const activitiesQuery = useCharacterActivitiesQuery(characterId);

  // Mutations reais
  const awakenMutation = useAwakenNewNightMutation(characterId);
  const returnHavenMutation = useReturnToHavenMutation(characterId);
  const upgradeHavenMutation = useUpgradeHavenMutation(characterId);
  const consumeBloodMutation = useConsumeBloodBagMutation(characterId);
  const hireRetainerMutation = useHireRetainerMutation(characterId);
  const startMissionMutation = useStartIdleMissionMutation(characterId);
  const resolveMissionMutation = useResolveIdleMissionMutation(characterId);
  const cancelMissionMutation = useCancelIdleMissionMutation(characterId);

  const openModal = (modal: Exclude<ActiveModal, null>) => {
    setModalError(null);
    setUpgradeSuccess(null);
    setActiveModal(modal);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalError(null);
    setUpgradeSuccess(null);
  };

  if (!characterId || characterQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Abrindo Portas do Refúgio...
        </p>
      </div>
    );
  }

  if (characterQuery.isError || !characterQuery.data) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center px-4">
        <Card variant="blood" className="w-full max-w-md p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
          <h1 className="font-decorative text-xl font-bold text-gold-bright">
            Refúgio Inacessível
          </h1>
          <p className="font-lore text-sm text-parchment-warm">
            {extractApiError(
              characterQuery.error,
              'Não foi possível carregar os dados deste Membro no servidor.',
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

  const character = characterQuery.data;
  const nightStatus = nightQuery.data ?? null;
  const zones = radarQuery.data ?? [];
  const activeMission = activeMissionQuery.data ?? null;
  const availableMissions = availableMissionsQuery.data ?? [];
  const activities = activitiesQuery.data ?? [];

  const securityLevel = character.Haven?.securityLevel ?? 1;
  const luxuryLevel = character.Haven?.luxuryLevel ?? 1;
  const retainers = extractHavenRetainers(character.Haven);
  const initialRefugeTypeId = extractHavenRefugeTypeId(character.Haven);
  const activeVisualTier = resolveActiveRefugeVisualTier(
    securityLevel,
    luxuryLevel,
    sceneOverrideId,
    initialRefugeTypeId,
  );

  const currentLocId =
    nightStatus?.currentLocation?.id ?? character.currentLocationId ?? null;
  const havenLocId =
    nightStatus?.havenLocation?.id ?? character.Haven?.locationId ?? null;

  const currentCtx = findLocationContext(zones, currentLocId);
  const havenCtx = findLocationContext(zones, havenLocId);

  const havenDistrictName =
    nightStatus?.havenLocation?.name ??
    character.Haven?.DefinitionLocation?.name ??
    havenCtx?.district.name ??
    'Nocturna';
  const havenZoneName =
    nightStatus?.havenLocation?.zoneName ?? havenCtx?.zone.name ?? 'São Paulo';
  const currentDistrictName =
    nightStatus?.currentLocation?.name ?? currentCtx?.district.name ?? null;

  const isAwayFromHaven = Boolean(
    currentLocId &&
      havenLocId &&
      currentLocId !== havenLocId &&
      !nightStatus?.isRestingInHaven,
  );

  const handleReturnToHaven = () => {
    setBanner(null);
    returnHavenMutation.mutate(undefined, {
      onSuccess: () => {
        setBanner({
          variant: 'success',
          message: `Você retornou com segurança ao seu Refúgio em ${havenDistrictName}.`,
        });
      },
      onError: (err) => {
        setBanner({
          variant: 'error',
          message: extractApiError(err, 'Erro ao retornar ao Refúgio.'),
        });
      },
    });
  };

  const handleAwakenNewNight = () => {
    setModalError(null);
    awakenMutation.mutate(undefined, {
      onSuccess: (res) => {
        setLastAwakenResult(res);
        setBanner({
          variant: res.rouseSuccess ? 'success' : 'info',
          message: res.rouseSuccess
            ? `Nova noite iniciada às 20:00 (Rouse ${res.diceRoll}: Fome sob controle).`
            : `Nova noite iniciada às 20:00 (Rouse ${res.diceRoll}: a Besta agitou sua Fome).`,
        });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao despertar para nova noite.'));
      },
    });
  };

  const handleUpgradeHaven = (type: 'security' | 'luxury') => {
    setModalError(null);
    setUpgradeSuccess(null);
    upgradeHavenMutation.mutate(type, {
      onSuccess: (res) => {
        setUpgradeSuccess(res.message);
        setBanner({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao evoluir moradia.'));
      },
    });
  };

  const handleConsumeBloodBag = () => {
    setModalError(null);
    setUpgradeSuccess(null);
    consumeBloodMutation.mutate(undefined, {
      onSuccess: (res) => {
        setUpgradeSuccess(res.message);
        setBanner({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao consumir bolsa de sangue.'));
      },
    });
  };

  const handleHireRetainer = (retainerId: string, cost: number) => {
    setModalError(null);
    setUpgradeSuccess(null);
    setHiringRetainerId(retainerId);
    hireRetainerMutation.mutate(
      { retainerId, cost },
      {
        onSuccess: (res) => {
          setUpgradeSuccess(res.message);
          setBanner({ variant: 'success', message: res.message });
        },
        onError: (err) => {
          setModalError(extractApiError(err, 'Erro ao contratar especialista.'));
        },
        onSettled: () => {
          setHiringRetainerId(null);
        },
      },
    );
  };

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
            ? `Operação "${res.report.title}" concluída! Recompensas aplicadas.`
            : `Operação "${res.report.title}" falhou.`,
        });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao resolver operação.'));
      },
    });
  };

  const handleCancelMission = (activeMissionId: string) => {
    setModalError(null);
    cancelMissionMutation.mutate(activeMissionId, {
      onSuccess: () => {
        setBanner({
          variant: 'info',
          message: 'Operação interrompida e cancelada.',
        });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao cancelar operação.'));
      },
    });
  };

  const handleCountdownZero = () => {
    void activeMissionQuery.refetch();
  };

  return (
    <GameShell characterId={characterId} activeTab="refuge">
      {/* Palco Full-Viewport */}
      <RefugeStage imageSrc={activeVisualTier.image} title={activeVisualTier.name} />

      {/* Banner de Feedback Flutuante */}
      {banner && (
        <div className="fixed top-16 left-1/2 z-40 w-[min(480px,calc(100vw-24px))] -translate-x-1/2">
          <AlertBanner
            variant={banner.variant}
            onDismiss={() => setBanner(null)}
            className="shadow-[0_14px_34px_rgba(0,0,0,0.88)] backdrop-blur-md"
          >
            {banner.message}
          </AlertBanner>
        </div>
      )}

      {/* Mini Radar Tático Nocturna (Desktop Top-Right + Mobile Pill/Modal) */}
      <RefugeMiniRadarWidget
        characterId={characterId}
        zones={zones}
        currentLocationId={currentLocId}
        havenLocationId={havenLocId}
      />

      {/* Layout Desktop (md+): HUD nos cantos preservando a arte central */}
      <div className="hidden md:block">
        <RefugeInfoCard
          character={character}
          visualTier={activeVisualTier}
          securityLevel={securityLevel}
          luxuryLevel={luxuryLevel}
          havenDistrictName={havenDistrictName}
          havenZoneName={havenZoneName}
          currentDistrictName={currentDistrictName}
          isAwayFromHaven={isAwayFromHaven}
          isSunHazardActive={Boolean(nightStatus?.isSunHazardActive)}
          isDaytime={Boolean(nightStatus?.isDaytime)}
          isReturningToHaven={returnHavenMutation.isPending}
          onReturnToHaven={handleReturnToHaven}
          className="fixed bottom-24 left-5 z-20 w-[356px]"
        />

        <div className="fixed bottom-24 right-5 z-20 flex w-[392px] flex-col gap-3">
          {activeMission && (
            <RefugeActiveMissionFloat
              mission={activeMission}
              onOpenOperations={() => openModal('operations')}
              onCountdownZero={handleCountdownZero}
            />
          )}

          <RefugeActionDock
            securityLevel={securityLevel}
            luxuryLevel={luxuryLevel}
            activeMission={activeMission}
            activitiesCount={activities.length}
            isAwayFromHaven={isAwayFromHaven}
            onOpenRest={() => openModal('rest')}
            onOpenUpgrade={() => openModal('upgrade')}
            onOpenOperations={() => openModal('operations')}
            onOpenMobilityLog={() => openModal('mobility')}
          />
        </div>
      </div>

      {/* Layout Mobile (<md): Empilhamento limpo sem sobreposição */}
      <div className="md:hidden relative z-10 flex min-h-[100dvh] flex-col justify-end gap-3 px-3 pt-28 pb-24">
        {activeMission && (
          <RefugeActiveMissionFloat
            mission={activeMission}
            onOpenOperations={() => openModal('operations')}
            onCountdownZero={handleCountdownZero}
          />
        )}

        <RefugeInfoCard
          character={character}
          visualTier={activeVisualTier}
          securityLevel={securityLevel}
          luxuryLevel={luxuryLevel}
          havenDistrictName={havenDistrictName}
          havenZoneName={havenZoneName}
          currentDistrictName={currentDistrictName}
          isAwayFromHaven={isAwayFromHaven}
          isSunHazardActive={Boolean(nightStatus?.isSunHazardActive)}
          isDaytime={Boolean(nightStatus?.isDaytime)}
          isReturningToHaven={returnHavenMutation.isPending}
          onReturnToHaven={handleReturnToHaven}
        />

        <RefugeActionDock
          securityLevel={securityLevel}
          luxuryLevel={luxuryLevel}
          activeMission={activeMission}
          activitiesCount={activities.length}
          isAwayFromHaven={isAwayFromHaven}
          onOpenRest={() => openModal('rest')}
          onOpenUpgrade={() => openModal('upgrade')}
          onOpenOperations={() => openModal('operations')}
          onOpenMobilityLog={() => openModal('mobility')}
        />
      </div>

      {/* Modais Operacionais */}
      <RefugeRestModal
        open={activeModal === 'rest'}
        onClose={closeModal}
        character={character}
        nightStatus={nightStatus}
        isAwayFromHaven={isAwayFromHaven}
        isPending={awakenMutation.isPending}
        lastResult={lastAwakenResult}
        errorMessage={modalError}
        onConfirmAwaken={handleAwakenNewNight}
      />

      <RefugeUpgradeModal
        open={activeModal === 'upgrade'}
        onClose={closeModal}
        character={character}
        securityLevel={securityLevel}
        luxuryLevel={luxuryLevel}
        retainers={retainers}
        activeVisualTier={activeVisualTier}
        hasSceneOverride={Boolean(sceneOverrideId)}
        onSelectSceneOverride={(tierId) => setRefugeSceneOverride(characterId, tierId)}
        onUpgradeHaven={handleUpgradeHaven}
        onConsumeBloodBag={handleConsumeBloodBag}
        onHireRetainer={handleHireRetainer}
        isUpgrading={upgradeHavenMutation.isPending}
        isConsumingBlood={consumeBloodMutation.isPending}
        hiringRetainerId={hiringRetainerId}
        errorMessage={modalError}
        successMessage={upgradeSuccess}
      />

      <RefugeOperationsModal
        open={activeModal === 'operations'}
        onClose={closeModal}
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
        onCountdownZero={handleCountdownZero}
      />

      <RefugeMobilityLogModal
        open={activeModal === 'mobility'}
        onClose={closeModal}
        activities={activities}
        isLoadingActivities={activitiesQuery.isLoading}
      />
    </GameShell>
  );
}
