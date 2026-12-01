import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { useCharacterDetailQuery } from '@/features/character/hooks/useCharacterGame';
import { ChroniclesLobby } from '@/features/chronicles/components/ChroniclesLobby';
import type { ChronicleActionPulse } from '@/features/chronicles/components/ChronicleLiveStageCanvas';
import { StoryDiceRollModal } from '@/features/chronicles/components/StoryDiceRollModal';
import { VisualNovelStage } from '@/features/chronicles/components/VisualNovelStage';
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

interface PendingSceneTransition {
  rollDetails: StoryRollDetails;
  nextNode: StoryNode | null;
  rewards: StoryRewards | null;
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
  const [pendingTransition, setPendingTransition] =
    useState<PendingSceneTransition | null>(null);
  const [frozenNodeBeforeRoll, setFrozenNodeBeforeRoll] = useState<StoryNode | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const adventuresQuery = useStoryAdventuresQuery(characterId);
  const progressQuery = useStoryProgressQuery(selectedAdventureId, characterId);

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
    setPendingTransition(null);
    setFrozenNodeBeforeRoll(null);
    setSelectedAdventureId(adventureId);
    setSearchParams({ adventure: adventureId }, { replace: true });
  };

  const handleBackToLobby = () => {
    setErrorMessage(null);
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

    try {
      const response = await choiceMutation.mutateAsync(choiceId);

      if (response.rollDetails) {
        setFrozenNodeBeforeRoll(activeNodeBefore);
        setPendingTransition({
          rollDetails: response.rollDetails,
          nextNode: response.newNode,
          rewards: response.rewards,
        });
      } else {
        setLastRewards(response.rewards ?? null);
      }
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Erro ao processar sua escolha na crônica.'));
    }
  };

  const handleContinueAfterRoll = () => {
    if (pendingTransition) {
      setLastRewards(pendingTransition.rewards ?? null);
    }
    setPendingTransition(null);
    setFrozenNodeBeforeRoll(null);
  };

  const displayedNode =
    pendingTransition && frozenNodeBeforeRoll
      ? frozenNodeBeforeRoll
      : progressQuery.data?.currentNode ?? null;

  const actionPulse: ChronicleActionPulse = choiceMutation.isPending
    ? 'acting'
    : pendingTransition?.rollDetails.verdictType === 'CRITICAL'
      ? 'critical'
      : pendingTransition?.rollDetails.verdictType === 'SUCCESS'
        ? 'success'
        : pendingTransition?.rollDetails.verdictType === 'MESSY_CRITICAL'
          ? 'messy'
          : pendingTransition?.rollDetails.verdictType === 'FAILURE' ||
              pendingTransition?.rollDetails.verdictType === 'BESTIAL_FAILURE'
            ? 'failure'
            : 'idle';

  return (
    <GameShell characterId={characterId} activeTab="chronicles">
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-24 pb-28 space-y-5">
        {errorMessage && (
          <AlertBanner variant="error" className="mb-2">
            {errorMessage}
          </AlertBanner>
        )}

        {!selectedAdventureId ? (
          <ChroniclesLobby
            adventures={adventuresQuery.data ?? []}
            isLoading={adventuresQuery.isLoading}
            resettingId={resettingLobbyId}
            onSelectAdventure={handleOpenAdventure}
            onResetAdventure={handleResetFromLobby}
          />
        ) : progressQuery.isLoading ? (
          <Card className="flex flex-col items-center justify-center gap-3 py-20 border-lead bg-charcoal/85">
            <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-parchment-muted">
              Carregando cena da crônica...
            </span>
          </Card>
        ) : progressQuery.isError || !progressQuery.data || !displayedNode ? (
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
        ) : (
          <VisualNovelStage
            characterId={characterId}
            character={characterQuery.data ?? null}
            adventure={progressQuery.data.adventure}
            currentNode={displayedNode}
            lastRewards={lastRewards}
            actionPulse={actionPulse}
            isSubmittingChoice={choiceMutation.isPending}
            isResetting={resetMutation.isPending}
            onBackToLobby={handleBackToLobby}
            onChoose={handleChoose}
            onReset={handleResetInStage}
          />
        )}
      </main>

      <StoryDiceRollModal
        open={Boolean(pendingTransition)}
        rollDetails={pendingTransition?.rollDetails ?? null}
        onContinue={handleContinueAfterRoll}
      />
    </GameShell>
  );
}
