import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { useCharacterDetailQuery } from '@/features/character/hooks/useCharacterGame';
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
import { ChroniclesLobby } from '@/features/chronicles/components/ChroniclesLobby';
import { StoryDiceRollModal } from '@/features/chronicles/components/StoryDiceRollModal';
import {
  VisualNovelStage,
  type ChronicleHistoryEntry,
} from '@/features/chronicles/components/VisualNovelStage';
import {
  useResetStoryMutation,
  useStoryAdventuresQuery,
  useStoryChoiceMutation,
  useStoryProgressQuery,
} from '@/features/chronicles/hooks/useChronicles';
import type {
  StoryNode,
  StoryRewards,
  StoryRollDetails,
} from '@/features/chronicles/types/story';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Modal } from '@/shared/ui/Modal';

interface PendingSceneTransition {
  rollDetails: StoryRollDetails;
  nextNode: StoryNode | null;
  rewards: StoryRewards | null;
  historyEntry: ChronicleHistoryEntry | null;
  triggerCombat?: boolean;
  combatChoiceId?: string | null;
  combatEnemies?: CombatEnemySeed[] | null;
}

export default function ChroniclesPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialAdventureId = searchParams.get('adventure');
  const [selectedAdventureId, setSelectedAdventureId] = useState<string | null>(
    initialAdventureId,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resettingLobbyId, setResettingLobbyId] = useState<string | null>(null);
  const [lastRewards, setLastRewards] = useState<StoryRewards | null>(null);
  const [sceneHistory, setSceneHistory] = useState<ChronicleHistoryEntry[]>([]);
  const [pendingTransition, setPendingTransition] =
    useState<PendingSceneTransition | null>(null);
  const [frozenNodeBeforeRoll, setFrozenNodeBeforeRoll] = useState<StoryNode | null>(null);
  const [combatSession, setCombatSession] = useState<CombatStartResponse | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const adventuresQuery = useStoryAdventuresQuery(characterId);
  const progressQuery = useStoryProgressQuery(selectedAdventureId, characterId);
  const startCombatMutation = useStartCombatMutation();
  const finishCombatMutation = useFinishCombatMutation(characterId);

  const choiceMutation = useStoryChoiceMutation(
    characterId,
    selectedAdventureId ?? '',
  );
  const resetMutation = useResetStoryMutation(
    characterId,
    selectedAdventureId ?? '',
  );

  const handleOpenAdventure = (adventureId: string) => {
    setErrorMessage(null);
    setLastRewards(null);
    setSceneHistory([]);
    setPendingTransition(null);
    setFrozenNodeBeforeRoll(null);
    setSelectedAdventureId(adventureId);
    setSearchParams({ adventure: adventureId }, { replace: true });
  };

  const handleBackToLobby = () => {
    setErrorMessage(null);
    setSceneHistory([]);
    setPendingTransition(null);
    setFrozenNodeBeforeRoll(null);
    setSelectedAdventureId(null);
    setSearchParams({}, { replace: true });
  };

  const handleResetFromLobby = async (adventureId: string) => {
    setErrorMessage(null);
    setResettingLobbyId(adventureId);
    try {
      await resetMutation.mutateAsync(adventureId);
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Não foi possível reiniciar a crônica.'));
    } finally {
      setResettingLobbyId(null);
    }
  };

  const handleResetInStage = async () => {
    if (!selectedAdventureId) return;
    setErrorMessage(null);
    setLastRewards(null);
    setSceneHistory([]);
    setPendingTransition(null);
    setFrozenNodeBeforeRoll(null);
    try {
      await resetMutation.mutateAsync(selectedAdventureId);
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Não foi possível reiniciar a crônica.'));
    }
  };

  const handleChoose = async (choiceId: string) => {
    if (!selectedAdventureId) return;
    setErrorMessage(null);

    const activeNodeBefore = progressQuery.data?.currentNode ?? null;
    const chosenOption = activeNodeBefore?.choices.find((c) => c.id === choiceId);
    const historyEntry: ChronicleHistoryEntry | null = activeNodeBefore
      ? {
          nodeId: activeNodeBefore.id,
          speakerName: activeNodeBefore.speakerName?.trim() || 'NARRADOR',
          narrativeText: activeNodeBefore.narrativeText,
          chosenText: chosenOption?.choiceText,
        }
      : null;

    try {
      const response = await choiceMutation.mutateAsync(choiceId);

      if (response.rollDetails) {
        setFrozenNodeBeforeRoll(activeNodeBefore);
        setPendingTransition({
          rollDetails: response.rollDetails,
          nextNode: response.newNode,
          rewards: response.rewards,
          historyEntry,
          triggerCombat: response.triggerCombat,
          combatChoiceId: response.combatChoiceId,
          combatEnemies: (response.combatEnemies as unknown as CombatEnemySeed[]) ?? null,
        });
      } else {
        if (historyEntry) {
          setSceneHistory((prev) => [...prev, historyEntry]);
        }
        setLastRewards(response.rewards ?? null);
        if (response.triggerCombat) {
          const session = await startCombatMutation.mutateAsync({
            characterId,
            contextType: 'CHRONICLE_NODE',
            contextRefId: response.combatChoiceId ?? choiceId,
            enemiesOverride: (response.combatEnemies as unknown as CombatEnemySeed[]) ?? null,
          });
          setCombatSession(session);
        }
      }
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Erro ao processar sua escolha na crônica.'));
    }
  };

  const handleContinueAfterRoll = async () => {
    const combatToStart = pendingTransition?.triggerCombat
      ? {
          choiceId: pendingTransition.combatChoiceId ?? null,
          enemies: pendingTransition.combatEnemies ?? null,
        }
      : null;

    if (pendingTransition) {
      if (pendingTransition.historyEntry) {
        setSceneHistory((prev) => [...prev, pendingTransition.historyEntry!]);
      }
      setLastRewards(pendingTransition.rewards ?? null);
    }
    setPendingTransition(null);
    setFrozenNodeBeforeRoll(null);

    if (combatToStart) {
      try {
        const session = await startCombatMutation.mutateAsync({
          characterId,
          contextType: 'CHRONICLE_NODE',
          contextRefId: combatToStart.choiceId,
          enemiesOverride: combatToStart.enemies,
        });
        setCombatSession(session);
      } catch (err) {
        setErrorMessage(extractApiError(err, 'Erro ao iniciar combate da crônica.'));
      }
    }
  };

  const handleFinishChronicleCombat = async (payload: CombatFinishRequest) => {
    try {
      await finishCombatMutation.mutateAsync(payload);
      setCombatSession(null);
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Erro ao salvar resultado do combate.'));
    }
  };

  const displayedNode =
    pendingTransition && frozenNodeBeforeRoll
      ? frozenNodeBeforeRoll
      : progressQuery.data?.currentNode ?? null;

  const isInStage = Boolean(selectedAdventureId);

  return (
    <GameShell
      characterId={characterId}
      activeTab="chronicles"
      hideBottomNav={isInStage}
    >
      {!isInStage ? (
        <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-24 pb-28 space-y-5">
          {errorMessage && (
            <AlertBanner variant="error" className="mb-2">
              {errorMessage}
            </AlertBanner>
          )}

          <ChroniclesLobby
            adventures={adventuresQuery.data ?? []}
            isLoading={adventuresQuery.isLoading}
            resettingId={resettingLobbyId}
            onSelectAdventure={handleOpenAdventure}
            onResetAdventure={handleResetFromLobby}
          />
        </main>
      ) : progressQuery.isLoading ? (
        <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-24 pb-12">
          <Card className="flex flex-col items-center justify-center gap-3 py-20 border-lead bg-charcoal/85">
            <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-parchment-muted">
              Carregando cena da crônica...
            </span>
          </Card>
        </main>
      ) : progressQuery.isError || !progressQuery.data || !displayedNode ? (
        <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-24 pb-12">
          <Card className="p-8 text-center border-lead bg-charcoal/85 space-y-4">
            <h2 className="font-decorative text-xl text-gold-bright">
              Não foi possível abrir esta crônica
            </h2>
            <p className="font-sans text-sm text-parchment-muted max-w-md mx-auto">
              A cena atual não pôde ser carregada ou esta crônica atingiu o limite de conclusões.
            </p>
            <div>
              <Button variant="outline" size="md" onClick={handleBackToLobby}>
                Voltar às Crônicas
              </Button>
            </div>
          </Card>
        </main>
      ) : (
        <div className="h-[100dvh] w-full overflow-hidden">
          {errorMessage && (
            <div className="fixed top-16 left-1/2 z-40 w-full max-w-xl -translate-x-1/2 px-4">
              <AlertBanner variant="error">{errorMessage}</AlertBanner>
            </div>
          )}

          <VisualNovelStage
            characterId={characterId}
            character={characterQuery.data ?? null}
            adventure={progressQuery.data.adventure}
            currentNode={displayedNode}
            lastRewards={lastRewards}
            sceneHistory={sceneHistory}
            isSubmittingChoice={choiceMutation.isPending}
            isResetting={resetMutation.isPending}
            onBackToLobby={handleBackToLobby}
            onChoose={handleChoose}
            onReset={handleResetInStage}
          />
        </div>
      )}

      <StoryDiceRollModal
        open={Boolean(pendingTransition)}
        rollDetails={pendingTransition?.rollDetails ?? null}
        rewards={pendingTransition?.rewards ?? null}
        onContinue={handleContinueAfterRoll}
      />

      <Modal
        open={Boolean(combatSession)}
        onClose={() => setCombatSession(null)}
        title="Arena Tática V5 — Confronto na Crônica"
        className="max-w-5xl"
      >
        {combatSession && (
          <ArenaView
            session={combatSession}
            onFinishCombat={handleFinishChronicleCombat}
            onCancel={() => setCombatSession(null)}
            isSavingResult={finishCombatMutation.isPending}
          />
        )}
      </Modal>
    </GameShell>
  );
}
