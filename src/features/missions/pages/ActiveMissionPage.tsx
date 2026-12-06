import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Compass,
  Home,
  Loader2,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  XCircle,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { ArenaView } from '@/features/combat/components/ArenaView';
import {
  useFinishCombatMutation,
  useStartCombatMutation,
} from '@/features/combat/hooks/useCombat';
import type {
  CombatEnemySeed,
  CombatFinishRequest,
  CombatStartResponse,
} from '@/features/combat/types/combatTypes';
import {
  useActiveMissionQuery,
  useCancelIdleMissionMutation,
  useCharacterDetailQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
  useResolveIdleMissionMutation,
} from '@/features/character/hooks/useCharacterGame';
import { useMissionCountdown } from '@/features/character/hooks/useMissionCountdown';
import { findLocationContext } from '@/features/character/model/radarMapping';
import type { ResolveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { TemporaryShelterModal } from '@/features/map/components/TemporaryShelterModal';
import { MissionCheckpointsGrid } from '@/features/missions/components/MissionCheckpointsGrid';
import { MissionCurrentActionBanner } from '@/features/missions/components/MissionCurrentActionBanner';
import { MissionDebriefingCard } from '@/features/missions/components/MissionDebriefingCard';
import { MissionLiveStageCanvas } from '@/features/missions/components/MissionLiveStageCanvas';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Modal } from '@/shared/ui/Modal';

export default function ActiveMissionPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();

  const [lastResolved, setLastResolved] =
    useState<ResolveIdleMissionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [shelterOpen, setShelterOpen] = useState(false);
  const [confirmAbortOpen, setConfirmAbortOpen] = useState(false);
  const [inspectedStepOrder, setInspectedStepOrder] = useState<number | null>(null);
  const [combatSession, setCombatSession] = useState<CombatStartResponse | null>(null);
  const [autoTriggeredMissionId, setAutoTriggeredMissionId] = useState<string | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const activeMissionQuery = useActiveMissionQuery(characterId);

  const resolveMutation = useResolveIdleMissionMutation(characterId);
  const cancelMutation = useCancelIdleMissionMutation(characterId);
  const startCombatMutation = useStartCombatMutation();
  const finishCombatMutation = useFinishCombatMutation(characterId);

  const activeMission = activeMissionQuery.data ?? null;
  const isPausedBySun = Boolean(activeMission?.isPausedBySunHazard);

  const countdown = useMissionCountdown(
    activeMission?.expiresAt,
    isPausedBySun,
    () => {
      void activeMissionQuery.refetch();
    },
  );

  // Sempre volta a focar a etapa atual quando o servidor avança de estágio
  useEffect(() => {
    setInspectedStepOrder(null);
  }, [activeMission?.id, activeMission?.currentStage]);

  // Dispara a Arena automaticamente assim que cair no turno com combate pendente
  useEffect(() => {
    if (
      activeMission?.pendingCombat &&
      !combatSession &&
      !startCombatMutation.isPending &&
      autoTriggeredMissionId !== activeMission.id
    ) {
      setAutoTriggeredMissionId(activeMission.id);
      void startCombatMutation
        .mutateAsync({
          characterId,
          contextType: 'AFK_MISSION',
          contextRefId: activeMission.id,
          enemiesOverride:
            (activeMission.combatEnemies as unknown as CombatEnemySeed[]) ?? null,
        })
        .then((session) => setCombatSession(session))
        .catch((err) =>
          setErrorMessage(extractApiError(err, 'Não foi possível iniciar o combate tático.')),
        );
    }
  }, [
    activeMission?.id,
    activeMission?.pendingCombat,
    activeMission?.combatEnemies,
    autoTriggeredMissionId,
    characterId,
    combatSession,
    startCombatMutation,
  ]);

  const steps = activeMission?.currentReport?.steps ?? [];

  const focusedStep = useMemo(() => {
    if (steps.length === 0) return null;
    if (inspectedStepOrder !== null) {
      const explicit = steps.find((s) => s.order === inspectedStepOrder);
      if (explicit && explicit.status !== 'LOCKED') return explicit;
    }
    const frozen = steps.find((s) => s.status === 'FROZEN_SUN');
    if (frozen) return frozen;
    const inProgress = steps.find((s) => s.status === 'IN_PROGRESS');
    if (inProgress) return inProgress;
    const completed = [...steps].reverse().find((s) => s.status === 'COMPLETED');
    return completed ?? steps[0];
  }, [inspectedStepOrder, steps]);

  if (!characterId || characterQuery.isLoading || activeMissionQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Sintonizando Palco de Operações...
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
            Operação Inacessível
          </h1>
          <p className="font-lore text-sm text-parchment-warm">
            {extractApiError(
              characterQuery.error,
              'Não foi possível carregar os dados deste Membro.',
            )}
          </p>
          <Link
            to="/vampire"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar à Cripta
          </Link>
        </Card>
      </div>
    );
  }

  const character = characterQuery.data;
  const nightStatus = nightQuery.data ?? null;
  const zones = radarQuery.data ?? [];

  const currentLocId =
    nightStatus?.currentLocation?.id ?? character.currentLocationId ?? null;
  const havenLocId =
    nightStatus?.havenLocation?.id ?? character.Haven?.locationId ?? null;

  const currentCtx = findLocationContext(zones, currentLocId);
  const havenCtx = findLocationContext(zones, havenLocId);
  const isAwayFromHaven = Boolean(
    currentLocId &&
      havenLocId &&
      currentLocId !== havenLocId &&
      !nightStatus?.isRestingInHaven,
  );

  const canResolve =
    Boolean(activeMission) &&
    !isPausedBySun &&
    (Boolean(activeMission?.readyToResolve) || countdown.isExpired);

  const handleResolve = () => {
    if (!activeMission) return;
    setErrorMessage(null);
    resolveMutation.mutate(activeMission.id, {
      onSuccess: (res) => {
        setLastResolved(res);
        setBanner({
          variant: res.success ? 'success' : 'error',
          message: res.success
            ? `Operação "${res.report.title}" concluída! Recompensas aplicadas.`
            : `Operação "${res.report.title}" falhou.`,
        });
      },
      onError: (err) => {
        setErrorMessage(extractApiError(err, 'Erro ao coletar recompensas.'));
      },
    });
  };

  const handleConfirmAbort = () => {
    if (!activeMission) return;
    setErrorMessage(null);
    cancelMutation.mutate(activeMission.id, {
      onSuccess: () => {
        setConfirmAbortOpen(false);
        setBanner({
          variant: 'info',
          message: 'Operação abortada e encerrada.',
        });
      },
      onError: (err) => {
        setConfirmAbortOpen(false);
        setErrorMessage(extractApiError(err, 'Erro ao abortar operação.'));
      },
    });
  };

  const handleEnterArena = async () => {
    if (!activeMission) return;
    setErrorMessage(null);
    try {
      const session = await startCombatMutation.mutateAsync({
        characterId,
        contextType: 'AFK_MISSION',
        contextRefId: activeMission.id,
        enemiesOverride: (activeMission.combatEnemies as unknown as CombatEnemySeed[]) ?? null,
      });
      setCombatSession(session);
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Não foi possível iniciar o combate tático.'));
    }
  };

  const handleFinishArena = async (payload: CombatFinishRequest) => {
    try {
      await finishCombatMutation.mutateAsync(payload);
      setCombatSession(null);
      setBanner({
        variant: payload.outcome === 'VICTORY' ? 'success' : 'error',
        message:
          payload.outcome === 'VICTORY'
            ? 'Vitória na Arena Tática V5! Agora você pode concluir e coletar as recompensas da missão.'
            : 'Você foi derrotado na Arena. Conclua a missão para registrar os danos.',
      });
      await activeMissionQuery.refetch();
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Erro ao finalizar o combate.'));
    }
  };

  return (
    <GameShell characterId={characterId} activeTab="refuge">
      <main className="mx-auto w-full max-w-5xl px-3 sm:px-6 pt-20 pb-28 space-y-4">
        {/* Barra de retorno rápido */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to={`/personagem/${characterId}`}
            className="inline-flex items-center gap-2 font-serif text-xs uppercase tracking-wider text-parchment-muted hover:text-gold-bright transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar ao Refúgio</span>
            <span className="font-sans normal-case tracking-normal text-[11px] text-parchment-muted/75">
              (continua em segundo plano)
            </span>
          </Link>

          {activeMission?.currentReport?.isExploration && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-bright/50 bg-gold-antique/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-gold-bright">
              <Compass className="h-3 w-3" aria-hidden="true" />
              Exploração Surpresa
            </span>
          )}
        </div>

        {banner && (
          <AlertBanner variant={banner.variant} onDismiss={() => setBanner(null)}>
            {banner.message}
          </AlertBanner>
        )}

        {errorMessage && (
          <AlertBanner variant="error" onDismiss={() => setErrorMessage(null)}>
            {errorMessage}
          </AlertBanner>
        )}

        {/* ESTADO 1: DEBRIEFING PÓS-COLETA */}
        {lastResolved && !activeMission ? (
          <MissionDebriefingCard
            characterId={characterId}
            resolved={lastResolved}
            nightStatus={nightStatus}
          />
        ) : !activeMission ? (
          /* ESTADO 2: VAZIO */
          <Card variant="accent" className="p-8 text-center space-y-4">
            <ShieldAlert className="mx-auto h-10 w-10 text-gold-antique" />
            <div className="space-y-1.5">
              <h1 className="font-decorative text-2xl font-bold text-gold-bright">
                Nenhuma Operação em Andamento
              </h1>
              <p className="font-lore text-sm text-parchment-warm max-w-md mx-auto">
                Você não possui nenhuma incursão ou caçada ativa no momento. Despache uma
                nova operação no seu Refúgio ou explore os bairros de Nocturna.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to={`/personagem/${characterId}`}
                className={buttonVariants({ variant: 'gold', size: 'md' })}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Voltar ao Refúgio
              </Link>
              <Link
                to={`/personagem/${characterId}/mapa`}
                className={buttonVariants({ variant: 'outline', size: 'md' })}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explorar Bairros no Mapa
              </Link>
            </div>
          </Card>
        ) : (
          /* ESTADO 3: PALCO VIVO DE OPERAÇÃO ATIVA */
          <div className="space-y-4">
            {/* Alerta Dramático de Congelamento Solar */}
            {isPausedBySun && (
              <div className="rounded-2xl border-2 border-red-500/75 bg-gradient-to-r from-blood-deep/90 via-red-950/75 to-blood-deep/90 p-5 shadow-[0_0_36px_rgba(220,38,38,0.35)] space-y-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-full border border-red-400/50 bg-red-950/80 p-2 text-red-300 shrink-0">
                    <Sun className="h-5 w-5 animate-pulse" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-serif text-base sm:text-lg font-bold text-red-100">
                      Operação Congelada pelo Sol (06:00)
                    </h2>
                    <p className="font-sans text-xs sm:text-sm text-red-200 leading-relaxed">
                      O sol raiou em Nocturna enquanto você operava em campo aberto. A
                      incursão foi congelada para proteger sua não-vida — busque abrigo
                      emergencial agora para sobreviver ao dia e iniciar a próxima noite.
                    </p>
                  </div>
                </div>
                <Button
                  variant="gold"
                  size="md"
                  onClick={() => setShelterOpen(true)}
                  className="w-full sm:w-auto"
                >
                  <BedDouble className="h-4 w-4" aria-hidden="true" />
                  Buscar Abrigo de Emergência Agora
                </Button>
              </div>
            )}

            {/* 1. Palco HTML5 Canvas Vivo */}
            <MissionLiveStageCanvas
              mission={activeMission}
              character={character}
              nightStatus={nightStatus}
              countdown={countdown}
              activeStep={focusedStep}
            />

            {/* 2. Ação Atual no Cenário + Dados D10 Reais + Suporte */}
            <MissionCurrentActionBanner
              step={focusedStep}
              character={character}
              isPausedBySun={isPausedBySun}
              isReadyToResolve={canResolve}
            />

            {/* 3. Checkpoints Compactos em Grade */}
            <MissionCheckpointsGrid
              steps={steps}
              selectedOrder={focusedStep?.order ?? null}
              onSelectStep={(order) => setInspectedStepOrder(order)}
            />

            {/* Alerta de Combate Tático Pendente */}
            {activeMission.pendingCombat && (
              <div className="rounded-2xl border-2 border-red-500/70 bg-gradient-to-r from-blood-deep/80 via-[#1b0b0f] to-obsidian p-5 shadow-[0_0_28px_rgba(220,38,38,0.28)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-serif text-base font-bold text-red-200 flex items-center gap-2">
                    <Swords className="h-5 w-5 text-red-400" />
                    Emboscada! Confronto Tático Obrigatório
                  </h3>
                  <p className="font-lore text-xs sm:text-sm text-parchment-warm">
                    Inimigos bloquearam sua incursão. Entre na Arena Tática V5 para resolver o combate antes de coletar as recompensas.
                  </p>
                </div>
                <Button
                  variant="blood"
                  size="lg"
                  onClick={handleEnterArena}
                  disabled={startCombatMutation.isPending}
                  className="shrink-0"
                >
                  {startCombatMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Swords className="h-4 w-4" />
                  )}
                  <span>Entrar na Arena V5</span>
                </Button>
              </div>
            )}

            {/* 4. Rodapé de Ações */}
            <section className="rounded-2xl border border-lead bg-obsidian/90 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <Button
                variant="gold"
                size="lg"
                onClick={handleResolve}
                disabled={!canResolve || resolveMutation.isPending}
                className="flex-1"
              >
                {resolveMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Coletando Recompensas...
                  </>
                ) : canResolve ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    ✦ Coletar Recompensas &amp; Encerrar
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 opacity-60" />
                    Aguardando Conclusão ({countdown.formatted})
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => setConfirmAbortOpen(true)}
                disabled={cancelMutation.isPending || resolveMutation.isPending}
                className="border-red-500/40 text-red-200 hover:border-red-400 hover:bg-blood-deep/40 hover:text-white"
              >
                <XCircle className="h-4 w-4" />
                Abortar Operação
              </Button>
            </section>
          </div>
        )}
      </main>

      {/* Modal de Abrigo de Emergência (para Congelamento Solar) */}
      <TemporaryShelterModal
        open={shelterOpen}
        onClose={() => setShelterOpen(false)}
        characterId={characterId}
        character={character}
        nightStatus={nightStatus}
        currentDistrictName={
          nightStatus?.currentLocation?.name ?? currentCtx?.district.name
        }
        havenDistrictName={
          nightStatus?.havenLocation?.name ?? havenCtx?.district.name
        }
        isAwayFromHaven={isAwayFromHaven}
        onFeedback={setBanner}
      />

      {/* Modal de Confirmação de Aborto */}
      <Modal
        open={confirmAbortOpen}
        onClose={() => setConfirmAbortOpen(false)}
        title="Abortar Operação?"
        description="A incursão será encerrada imediatamente sem recompensas finais."
        className="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={() => setConfirmAbortOpen(false)}
              disabled={cancelMutation.isPending}
            >
              Continuar Operação
            </Button>
            <Button
              variant="blood"
              size="md"
              onClick={handleConfirmAbort}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Abortando...
                </>
              ) : (
                'Confirmar Aborto'
              )}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-blood-deep/35 p-3.5 text-xs text-parchment-warm">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />
          <p>
            Tem certeza que deseja abortar{' '}
            <strong className="text-parchment">
              {activeMission?.currentReport?.title ??
                activeMission?.DefinitionMissionIdle?.title ??
                'esta operação'}
            </strong>
            ? Você perderá o progresso das etapas atuais.
          </p>
        </div>
      </Modal>

      {/* Modal da Arena Tática V5 */}
      <Modal
        open={Boolean(combatSession)}
        onClose={() => setCombatSession(null)}
        title="Arena Tática V5 — Confronto da Missão"
        className="max-w-5xl"
      >
        {combatSession && (
          <ArenaView
            session={combatSession}
            onFinishCombat={handleFinishArena}
            onCancel={() => setCombatSession(null)}
            isSavingResult={finishCombatMutation.isPending}
          />
        )}
      </Modal>
    </GameShell>
  );
}
