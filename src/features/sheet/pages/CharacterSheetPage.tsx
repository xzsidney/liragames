import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { ArsenalMarketModal } from '@/features/sheet/components/ArsenalMarketModal';
import { DeleteCharacterModal } from '@/features/sheet/components/DeleteCharacterModal';
import { DisciplinesBookPanel } from '@/features/sheet/components/DisciplinesBookPanel';
import { EditBioModal } from '@/features/sheet/components/EditBioModal';
import { ManuscriptHeader } from '@/features/sheet/components/ManuscriptHeader';
import { OrbitalAttributesStage } from '@/features/sheet/components/OrbitalAttributesStage';
import { QuickDiceRollModal } from '@/features/sheet/components/QuickDiceRollModal';
import { SkillsLeatherBook } from '@/features/sheet/components/SkillsLeatherBook';
import { TraitsArsenalPanel } from '@/features/sheet/components/TraitsArsenalPanel';
import { VitalsResourcesPanel } from '@/features/sheet/components/VitalsResourcesPanel';
import {
  useBuyEquipmentMutation,
  useCharacterSheet,
  useDefinitionEquipmentsQuery,
  useDeleteCharacterMutation,
  useToggleEquipMutation,
  useUpdateCharacterMutation,
  useUploadAvatarMutation,
} from '@/features/sheet/hooks/useCharacterSheet';
import {
  buildAttributeEvolution,
  buildDisciplineEvolution,
  buildSkillEvolution,
} from '@/features/sheet/model/sheetCalculations';
import type { AttributeKey, UpdateCharacterPayload } from '@/features/sheet/types/sheetTypes';
import '@/features/sheet/styles/manuscript.css';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

type SheetModal = 'bio' | 'quickRoll' | 'arsenal' | 'delete' | null;

export default function CharacterSheetPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();

  const [isEditMode, setIsEditMode] = useState(false);
  const [activeModal, setActiveModal] = useState<SheetModal>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [arsenalFeedback, setArsenalFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const { characterQuery, character, sheet } = useCharacterSheet(characterId);
  const equipmentsQuery = useDefinitionEquipmentsQuery(activeModal === 'arsenal');

  const updateMutation = useUpdateCharacterMutation(characterId);
  const uploadAvatarMutation = useUploadAvatarMutation(characterId);
  const buyEquipmentMutation = useBuyEquipmentMutation(characterId);
  const toggleEquipMutation = useToggleEquipMutation(characterId);
  const deleteMutation = useDeleteCharacterMutation();

  const openModal = (modal: Exclude<SheetModal, null>) => {
    setModalError(null);
    setArsenalFeedback(null);
    setActiveModal(modal);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalError(null);
    setArsenalFeedback(null);
  };

  if (!characterId || characterQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Abrindo Manuscrito Iluminado...
        </p>
      </div>
    );
  }

  if (characterQuery.isError || !character || !sheet) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center px-4">
        <Card variant="blood" className="w-full max-w-md p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
          <h1 className="font-decorative text-xl font-bold text-gold-bright">
            Pergaminho Inacessível
          </h1>
          <p className="font-lore text-sm text-parchment-warm">
            {extractApiError(
              characterQuery.error,
              'Não foi possível carregar a ficha deste Membro no servidor.',
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Button variant="gold" size="md" onClick={() => void characterQuery.refetch()}>
              Tentar Novamente
            </Button>
            <Link to="/vampire" className={buttonVariants({ variant: 'outline', size: 'md' })}>
              <ArrowLeft className="h-4 w-4" />
              Voltar à Cripta
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const runEvolution = (result: ReturnType<typeof buildAttributeEvolution>) => {
    if (!result.ok) {
      setBanner({ variant: 'error', message: result.reason });
      return;
    }
    updateMutation.mutate(result.payload, {
      onSuccess: () => {
        setBanner({
          variant: 'success',
          message: `${result.label} evoluído para ${result.nextValue} (-${result.cost} XP).`,
        });
      },
      onError: (err) => {
        setBanner({
          variant: 'error',
          message: extractApiError(err, `Erro ao evoluir ${result.label}.`),
        });
      },
    });
  };

  const handleUpgradeAttribute = (key: AttributeKey) => {
    runEvolution(buildAttributeEvolution(character, sheet.attributes, key));
  };

  const handleUpgradeSkill = (skillKey: string) => {
    runEvolution(buildSkillEvolution(character, sheet.skills, skillKey));
  };

  const handleUpgradeDiscipline = (definitionDisciplineId: string, name: string) => {
    runEvolution(buildDisciplineEvolution(character, definitionDisciplineId, name));
  };

  const handleUploadAvatar = (file: File) => {
    setBanner(null);
    uploadAvatarMutation.mutate(file, {
      onSuccess: () => {
        setBanner({
          variant: 'success',
          message: 'Retrato do Membro atualizado no manuscrito.',
        });
      },
      onError: (err) => {
        const message =
          err instanceof Error && !('response' in err)
            ? err.message
            : extractApiError(err, 'Não foi possível enviar o retrato.');
        setBanner({ variant: 'error', message });
      },
    });
  };

  const handleSaveBio = (payload: UpdateCharacterPayload) => {
    setModalError(null);
    updateMutation.mutate(payload, {
      onSuccess: () => {
        closeModal();
        setBanner({ variant: 'success', message: 'Identidade e biografia atualizadas.' });
      },
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao salvar biografia.'));
      },
    });
  };

  const handleBuyEquipment = (definitionEquipmentId: string) => {
    setArsenalFeedback(null);
    setBuyingId(definitionEquipmentId);
    buyEquipmentMutation.mutate(definitionEquipmentId, {
      onSuccess: (res) => {
        setArsenalFeedback({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setArsenalFeedback({
          variant: 'error',
          message: extractApiError(err, 'Erro ao comprar equipamento.'),
        });
      },
      onSettled: () => setBuyingId(null),
    });
  };

  const handleToggleEquip = (definitionEquipmentId: string) => {
    setArsenalFeedback(null);
    setTogglingId(definitionEquipmentId);
    toggleEquipMutation.mutate(definitionEquipmentId, {
      onSuccess: (entry) => {
        setArsenalFeedback({
          variant: 'success',
          message: entry.equipped
            ? 'Equipamento equipado para atuação em campo.'
            : 'Equipamento guardado no Refúgio.',
        });
      },
      onError: (err) => {
        setArsenalFeedback({
          variant: 'error',
          message: extractApiError(err, 'Erro ao alternar status do equipamento.'),
        });
      },
      onSettled: () => setTogglingId(null),
    });
  };

  const handleConfirmDelete = () => {
    setModalError(null);
    deleteMutation.mutate(characterId, {
      onError: (err) => {
        setModalError(extractApiError(err, 'Erro ao excluir personagem.'));
      },
    });
  };

  const clanName = character.DefinitionClan?.name ?? 'Caitiff';

  return (
    <GameShell characterId={characterId} activeTab="sheet">
      <div
        className="min-h-[100dvh] px-2 sm:px-4 pt-20 sm:pt-24 pb-24"
        style={{
          background:
            'radial-gradient(ellipse at 50% 14%, rgba(182, 132, 54, 0.2), transparent 54%), radial-gradient(circle at 20% 80%, rgba(128, 28, 34, 0.16), transparent 52%), #0b0907',
        }}
      >
        {banner && (
          <div className="fixed bottom-24 left-1/2 z-40 w-[min(480px,calc(100vw-24px))] -translate-x-1/2">
            <AlertBanner
              variant={banner.variant}
              onDismiss={() => setBanner(null)}
              className="shadow-[0_14px_34px_rgba(0,0,0,0.88)] backdrop-blur-md"
            >
              {banner.message}
            </AlertBanner>
          </div>
        )}

        <main
          className={isEditMode ? 'manuscript-sheet is-edit-mode' : 'manuscript-sheet'}
          aria-label="Ficha Oficial do Personagem — Manuscrito Iluminado"
        >
          <ManuscriptHeader
            character={character}
            sheet={sheet}
            isEditMode={isEditMode}
            onToggleEdit={() => setIsEditMode((v) => !v)}
            onOpenBio={() => openModal('bio')}
          />

          <section className="v2-mid-grid">
            <SkillsLeatherBook
              skills={sheet.skills}
              xpAvailable={sheet.xpAvailable}
              isEditMode={isEditMode}
              isSaving={updateMutation.isPending}
              onUpgradeSkill={handleUpgradeSkill}
            />

            <OrbitalAttributesStage
              attributes={sheet.attributes}
              avatarUrl={character.avatarUrl}
              characterName={character.name}
              clanName={clanName}
              hunger={character.hunger}
              hasDriver={sheet.hasDriver}
              xpAvailable={sheet.xpAvailable}
              isEditMode={isEditMode}
              isSaving={updateMutation.isPending}
              isUploadingAvatar={uploadAvatarMutation.isPending}
              onUpgradeAttribute={handleUpgradeAttribute}
              onSelectAvatarFile={handleUploadAvatar}
            />
          </section>

          <section className="v2-bottom-trio">
            <DisciplinesBookPanel
              awakened={sheet.disciplines.awakened}
              available={sheet.disciplines.available}
              xpAvailable={sheet.xpAvailable}
              isEditMode={isEditMode}
              isSaving={updateMutation.isPending}
              onUpgradeDiscipline={handleUpgradeDiscipline}
              onOpenQuickRoll={() => openModal('quickRoll')}
            />

            <VitalsResourcesPanel character={character} sheet={sheet} />

            <TraitsArsenalPanel
              character={character}
              sheet={sheet}
              onOpenArsenal={() => openModal('arsenal')}
              onOpenBio={() => openModal('bio')}
              onOpenDelete={() => openModal('delete')}
            />
          </section>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-antique/35 bg-obsidian/80 px-5 py-3.5">
            <div>
              <h3 className="font-serif text-sm font-bold text-gold-bright">
                Arsenal de Combate &amp; Deck V5 (Arena Tática)
              </h3>
              <p className="text-xs text-parchment-muted">
                Compre skills com XP baseadas nas suas Disciplinas e monte seu deck de 4 habilidades.
              </p>
            </div>
            <Link
              to={`/personagem/${characterId}/arsenal`}
              className={buttonVariants({ variant: 'gold', size: 'sm' })}
            >
              Abrir Deck de Combate
            </Link>
          </div>
        </main>
      </div>

      {/* Modais da Ficha */}
      <EditBioModal
        open={activeModal === 'bio'}
        onClose={closeModal}
        character={character}
        isSaving={updateMutation.isPending}
        errorMessage={modalError}
        onSave={handleSaveBio}
      />

      <QuickDiceRollModal
        open={activeModal === 'quickRoll'}
        onClose={closeModal}
        attributes={sheet.attributes}
        skills={sheet.skills}
        disciplines={sheet.disciplines.awakened}
        hunger={character.hunger}
      />

      <ArsenalMarketModal
        open={activeModal === 'arsenal'}
        onClose={closeModal}
        character={character}
        catalog={equipmentsQuery.data ?? []}
        isLoadingCatalog={equipmentsQuery.isLoading}
        buyingEquipmentId={buyingId}
        togglingEquipmentId={togglingId}
        feedback={arsenalFeedback}
        onBuyEquipment={handleBuyEquipment}
        onToggleEquip={handleToggleEquip}
      />

      <DeleteCharacterModal
        open={activeModal === 'delete'}
        onClose={closeModal}
        characterName={character.name}
        isDeleting={deleteMutation.isPending}
        errorMessage={modalError}
        onConfirmDelete={handleConfirmDelete}
      />
    </GameShell>
  );
}
