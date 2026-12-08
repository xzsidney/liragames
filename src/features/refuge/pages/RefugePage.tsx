import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  HeartPulse,
  Loader2,
  Navigation,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useActiveMissionQuery,
  useAvailableMissionsQuery,
  useAwakenNewNightMutation,
  useCharacterActivitiesQuery,
  useCharacterDetailQuery,
  useConsumeBloodBagMutation,
  useHealInHavenMutation,
  useHireRetainerMutation,
  useNightStatusQuery,
  useRadarLocationsQuery,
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
import type { AwakenNewNightResponse, HavenUpgradeType } from '@/features/character/types/characterDetail';
import { useStartReconMutation } from '@/features/map/hooks/useMapActions';
import { RefugeActiveMissionFloat } from '@/features/refuge/components/RefugeActiveMissionFloat';
import { RefugeAttributesList } from '@/features/refuge/components/RefugeAttributesList';
import { RefugeHeaderBar } from '@/features/refuge/components/RefugeHeaderBar';
import { RefugeMobilityLogModal } from '@/features/refuge/components/RefugeMobilityLogModal';
import { RefugeOperationsModal } from '@/features/refuge/components/RefugeOperationsModal';
import { RefugeRadarPanel } from '@/features/refuge/components/RefugeRadarPanel';
import { RefugeRestModal } from '@/features/refuge/components/RefugeRestModal';
import { RefugeUpgradeModal } from '@/features/refuge/components/RefugeUpgradeModal';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useUiPreferencesStore } from '@/stores/uiPreferencesStore';

type ActiveModal = 'rest' | 'upgrade' | 'operations' | 'mobility' | null;

export default function RefugePage() {
  const { id: characterId = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [modalError, setModalError] = useState<string | null>(null);
  const [upgradeSuccess, setUpgradeSuccess] = useState<string | null>(null);
  const [lastAwakenResult, setLastAwakenResult] =
    useState<AwakenNewNightResponse | null>(null);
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
  const healMutation = useHealInHavenMutation(characterId);
  const hireRetainerMutation = useHireRetainerMutation(characterId);
  const startMissionMutation = useStartIdleMissionMutation(characterId);
  const startReconMutation = useStartReconMutation(characterId);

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

  useEffect(() => {
    const modalParam = searchParams.get('modal');
    if (modalParam === 'rest' || modalParam === 'upgrade' || modalParam === 'mobility') {
      openModal(modalParam);
      const next = new URLSearchParams(searchParams);
      next.delete('modal');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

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

  const havenCtx = findLocationContext(zones, havenLocId);

  const havenDistrictName =
    nightStatus?.havenLocation?.name ??
    character.Haven?.DefinitionLocation?.name ??
    havenCtx?.district.name ??
    'Nocturna';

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

  const handleUpgradeHaven = (type: HavenUpgradeType) => {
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
    setStartingMissionId(missionId);
    startMissionMutation.mutate(missionId, {
      onSuccess: () => {
        closeModal();
        navigate(`/personagem/${characterId}/missao-ativa`);
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao iniciar operação.'));
      },
      onSettled: () => {
        setStartingMissionId(null);
      },
    });
  };

  const handleStartRecon = (locationId: string) => {
    setModalError(null);
    startReconMutation.mutate(locationId, {
      onSuccess: () => {
        closeModal();
        navigate(`/personagem/${characterId}/missao-ativa`);
      },
      onError: (err) => {
        setModalError(
          extractApiError(err, 'Erro ao iniciar reconhecimento do bairro.'),
        );
      },
    });
  };

  const handleOpenOperations = () => {
    if (activeMission) {
      navigate(`/personagem/${characterId}/missao-ativa`);
      return;
    }
    navigate(`/personagem/${characterId}/operacoes`);
  };

  const handleCountdownZero = () => {
    void activeMissionQuery.refetch();
  };

  const totalHealthDamage =
    (character.healthDamageSuperficial ?? 0) + (character.healthDamageAggravated ?? 0);
  const hasAnyWound = totalHealthDamage > 0;
  const isCriticallyWounded = totalHealthDamage >= (character.healthMax || 4);

  const handleHeal = (method: 'HAVEN_MEND' | 'CLANDESTINE_MEDIC') => {
    setBanner(null);
    healMutation.mutate(method, {
      onSuccess: (res) => {
        setBanner({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setBanner({
          variant: 'error',
          message: extractApiError(err, 'Não foi possível curar os ferimentos.'),
        });
      },
    });
  };

  const isInlineSubview =
    activeModal === 'rest' || activeModal === 'upgrade' || activeModal === 'mobility';

  return (
    <GameShell
      characterId={characterId}
      activeTab="refuge"
      centralFrameScrollable={isInlineSubview}
      centralFrameMaxWidth="max-w-[1100px]"
      onRefugeAction={(action) => openModal(action)}
    >
      {/* Banner de Feedback Flutuante */}
      {banner && (
        <div className="fixed top-20 left-1/2 z-50 w-[min(480px,calc(100vw-24px))] -translate-x-1/2">
          <AlertBanner
            variant={banner.variant}
            onDismiss={() => setBanner(null)}
            className="shadow-[0_14px_34px_rgba(0,0,0,0.88)] backdrop-blur-md"
          >
            {banner.message}
          </AlertBanner>
        </div>
      )}

      {activeModal === 'rest' ? (
        <RefugeRestModal
          open
          onClose={closeModal}
          character={character}
          nightStatus={nightStatus}
          isAwayFromHaven={isAwayFromHaven}
          isPending={awakenMutation.isPending}
          lastResult={lastAwakenResult}
          errorMessage={modalError}
          onConfirmAwaken={handleAwakenNewNight}
        />
      ) : activeModal === 'upgrade' ? (
        <RefugeUpgradeModal
          open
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
      ) : activeModal === 'mobility' ? (
        <RefugeMobilityLogModal
          open
          onClose={closeModal}
          activities={activities}
          isLoadingActivities={activitiesQuery.isLoading}
        />
      ) : (
        <>
          {/* Cabeçalho do Refúgio + Relógio + Tags */}
          <RefugeHeaderBar
            visualTier={activeVisualTier}
            havenDistrictName={havenDistrictName}
            currentHourFormatted={nightStatus?.currentHourFormatted ?? '20:00'}
            isDaytime={Boolean(nightStatus?.isDaytime)}
            isSunHazardActive={Boolean(nightStatus?.isSunHazardActive)}
            isAwayFromHaven={isAwayFromHaven}
          />

          {/* Aviso quando fora do bairro do Refúgio */}
          {isAwayFromHaven && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/50 bg-amber-950/45 px-3.5 py-2 text-xs text-amber-100">
              <span>
                Você está em trânsito fora de <strong>{havenDistrictName}</strong>.
              </span>
              <Button
                variant="gold"
                size="sm"
                disabled={returnHavenMutation.isPending}
                onClick={handleReturnToHaven}
              >
                <Navigation className="h-3.5 w-3.5" />
                {returnHavenMutation.isPending ? 'Retornando...' : 'Retornar ao Refúgio'}
              </Button>
            </div>
          )}

          {/* Alerta / Ações de Cura quando ferido */}
          {hasAnyWound && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/55 bg-red-950/60 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-red-100">
                <HeartPulse className="h-4 w-4 shrink-0 text-red-400" />
                <span>
                  <strong>{isCriticallyWounded ? 'Vitalidade Esgotada!' : 'Ferimentos:'}</strong>{' '}
                  {character.healthDamageSuperficial ?? 0} Sup · {character.healthDamageAggravated ?? 0} Agrav / {character.healthMax}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="blood"
                  size="sm"
                  disabled={healMutation.isPending}
                  onClick={() => handleHeal('HAVEN_MEND')}
                >
                  Curar com Vitae
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={healMutation.isPending}
                  onClick={() => handleHeal('CLANDESTINE_MEDIC')}
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  Médico (R$ 150)
                </Button>
              </div>
            </div>
          )}

          {/* Alerta de Operação Ativa */}
          {activeMission && (
            <div className="mt-3">
              <RefugeActiveMissionFloat
                mission={activeMission}
                onOpenOperations={handleOpenOperations}
                onCountdownZero={handleCountdownZero}
              />
            </div>
          )}

          {/* Corpo 2 Colunas: 7 Atributos do Refúgio (Esquerda) + Radar Grande (Direita) */}
          <div className="my-auto grid w-full grid-cols-1 items-center gap-6 overflow-y-auto py-3 md:grid-cols-[1.25fr_1fr] md:gap-8">
            <RefugeAttributesList haven={character.Haven} />

            <RefugeRadarPanel
              characterId={characterId}
              zones={zones}
              currentLocationId={currentLocId}
              havenLocationId={havenLocId}
            />
          </div>
        </>
      )}

      {/* Modal de Operações (fallback) */}

      <RefugeOperationsModal
        open={activeModal === 'operations'}
        onClose={closeModal}
        characterId={characterId}
        character={character}
        nightStatus={nightStatus}
        havenLocationId={havenLocId}
        havenDistrictName={havenDistrictName}
        isHavenRumor={havenCtx?.district.knownStatus === 'RUMOR'}
        activeMission={activeMission}
        availableMissions={availableMissions}
        isLoadingMissions={availableMissionsQuery.isLoading}
        isDaytime={Boolean(nightStatus?.isDaytime)}
        startingMissionId={startingMissionId}
        isStartingRecon={startReconMutation.isPending}
        errorMessage={modalError}
        onStartMission={handleStartMission}
        onStartRecon={handleStartRecon}
      />
    </GameShell>
  );
}
