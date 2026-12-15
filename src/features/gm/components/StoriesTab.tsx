import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Flag,
  GitBranch,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  uploadGmImage,
  useCompendiumEquipmentsQuery,
  useCompendiumLocationsQuery,
  useCreateAdventureMutation,
  useCreateStoryChoiceMutation,
  useCreateStoryNodeMutation,
  useDefinitionAttributesQuery,
  useDefinitionSkillsQuery,
  useDeleteAdventureMutation,
  useDeleteStoryChoiceMutation,
  useDeleteStoryNodeMutation,
  useGmAdventureDetailQuery,
  useGmAdventuresQuery,
  useGmStoryThemesQuery,
  usePopulationListQuery,
  useUpdateAdventureMutation,
  useUpdateStoryChoiceMutation,
  useUpdateStoryNodeMutation,
} from '@/features/gm/api/gmApi';
import { CombatEncounterEditor } from '@/features/gm/components/CombatEncounterEditor';
import type {
  CombatEnemySeedRef,
  CombatTriggerMode,
  CompendiumLocation,
  GmStoryChoice,
  GmStoryNode,
  UnifiedPopulationItem,
} from '@/features/gm/types/gmTypes';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface StoriesTabProps {
  locations?: CompendiumLocation[];
  populationItems?: UnifiedPopulationItem[];
}

type StoryViewMode = 'list' | 'create' | 'edit';
type StoryEditSection = 'scenes' | 'meta';
type StoryStatusFilter = 'ALL' | 'READY' | 'DRAFT';

const PAGE_SIZE = 15;

export function StoriesTab({ locations, populationItems }: StoriesTabProps = {}) {
  const adventuresQuery = useGmAdventuresQuery();
  const themesQuery = useGmStoryThemesQuery();
  const attrsQuery = useDefinitionAttributesQuery();
  const skillsQuery = useDefinitionSkillsQuery();
  const equipmentsQuery = useCompendiumEquipmentsQuery();
  const locationsQuery = useCompendiumLocationsQuery();
  const populationQuery = usePopulationListQuery();
  const resolvedLocations = locations ?? locationsQuery.data ?? [];
  const resolvedPopulation = populationItems ?? populationQuery.data?.items ?? [];

  // Navegação de Modo (Consultar / Criar / Alterar)
  const [mode, setMode] = useState<StoryViewMode>('list');
  const [editSection, setEditSection] = useState<StoryEditSection>('scenes');

  // Filtros & Paginação
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StoryStatusFilter>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedAdventureId, setSelectedAdventureId] = useState<string | null>(null);
  const adventureDetailQuery = useGmAdventureDetailQuery(selectedAdventureId);

  const createAdvMutation = useCreateAdventureMutation();
  const updateAdvMutation = useUpdateAdventureMutation();
  const deleteAdvMutation = useDeleteAdventureMutation();
  const createNodeMutation = useCreateStoryNodeMutation();
  const updateNodeMutation = useUpdateStoryNodeMutation();
  const deleteNodeMutation = useDeleteStoryNodeMutation();
  const createChoiceMutation = useCreateStoryChoiceMutation();
  const updateChoiceMutation = useUpdateStoryChoiceMutation();
  const deleteChoiceMutation = useDeleteStoryChoiceMutation();

  // Form da Aventura
  const [advTitle, setAdvTitle] = useState('');
  const [advDescription, setAdvDescription] = useState('');
  const [advMaxCompletions, setAdvMaxCompletions] = useState('');
  const [advExclusiveGroup, setAdvExclusiveGroup] = useState('');

  // Form do Nó / Cena
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [showNodeForm, setShowNodeForm] = useState(false);
  const [nodeNarrative, setNodeNarrative] = useState('');
  const [nodeSpeaker, setNodeSpeaker] = useState('');
  const [nodeThemeId, setNodeThemeId] = useState('');
  const [nodeBgUrl, setNodeBgUrl] = useState('');
  const [nodeLeftUrl, setNodeLeftUrl] = useState('');
  const [nodeRightUrl, setNodeRightUrl] = useState('');
  const [nodeIsEnding, setNodeIsEnding] = useState(false);
  const [nodeReqNpcSpecies, setNodeReqNpcSpecies] = useState('');
  const [nodeReqNpcId, setNodeReqNpcId] = useState('');
  const [nodeFallbackDeadId, setNodeFallbackDeadId] = useState('');
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // Form da Escolha
  const [choiceParentNodeId, setChoiceParentNodeId] = useState<string | null>(null);
  const [editingChoiceId, setEditingChoiceId] = useState<string | null>(null);
  const [choiceText, setChoiceText] = useState('');
  const [choiceAttr, setChoiceAttr] = useState('');
  const [choiceSkill, setChoiceSkill] = useState('');
  const [choiceDifficulty, setChoiceDifficulty] = useState(2);
  const [choiceSuccessNodeId, setChoiceSuccessNodeId] = useState('');
  const [choiceFailureNodeId, setChoiceFailureNodeId] = useState('');
  const [choiceThemeId, setChoiceThemeId] = useState('');
  const [choiceRequiredMoney, setChoiceRequiredMoney] = useState('');
  const [choiceRequiredEquipmentId, setChoiceRequiredEquipmentId] = useState('');
  const [choiceDirectorTag, setChoiceDirectorTag] = useState('');
  const [choiceTriggerCombatOn, setChoiceTriggerCombatOn] = useState<CombatTriggerMode>('NONE');
  const [choiceEnemies, setChoiceEnemies] = useState<CombatEnemySeedRef[]>([]);
  const [choiceArenaBackdropUrl, setChoiceArenaBackdropUrl] = useState('');

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const adventures = adventuresQuery.data ?? [];
  const activeAdventure = adventureDetailQuery.data ?? null;

  const filteredAdventures = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adventures.filter((adv) => {
      if (statusFilter === 'READY' && !adv.firstNodeId) return false;
      if (statusFilter === 'DRAFT' && adv.firstNodeId) return false;
      if (q) {
        const hay = `${adv.title} ${adv.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [adventures, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAdventures.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAdventures = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAdventures.slice(start, start + PAGE_SIZE);
  }, [filteredAdventures, safePage]);

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const nodes = useMemo(() => {
    const raw = [...(activeAdventure?.nodes ?? [])];
    const firstId = activeAdventure?.firstNodeId;
    raw.sort((a, b) => {
      if (a.id === firstId) return -1;
      if (b.id === firstId) return 1;
      return a.id.localeCompare(b.id);
    });
    return raw;
  }, [activeAdventure]);

  const nodeLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    nodes.forEach((n, idx) => {
      const preview = n.narrativeText.slice(0, 40).replace(/\s+/g, ' ');
      map.set(n.id, `Cena #${idx + 1}: ${n.speakerName ? `${n.speakerName} - ` : ''}${preview}...`);
    });
    return map;
  }, [nodes]);

  const resetAdventureForm = () => {
    setAdvTitle('');
    setAdvDescription('');
    setAdvMaxCompletions('');
    setAdvExclusiveGroup('');
  };

  const openCreateMode = () => {
    resetAdventureForm();
    setSelectedAdventureId(null);
    setShowNodeForm(false);
    setChoiceParentNodeId(null);
    setFeedback(null);
    setMode('create');
  };

  const openEditMode = (adv: (typeof adventures)[number], section: StoryEditSection = 'scenes') => {
    setSelectedAdventureId(adv.id);
    setAdvTitle(adv.title);
    setAdvDescription(adv.description ?? '');
    setAdvMaxCompletions(
      adv.maxCompletions !== null && adv.maxCompletions !== undefined
        ? String(adv.maxCompletions)
        : '',
    );
    setAdvExclusiveGroup(adv.exclusiveGroup ?? '');
    setShowNodeForm(false);
    setChoiceParentNodeId(null);
    setEditSection(section);
    setFeedback(null);
    setMode('edit');
  };

  const backToList = () => {
    setMode('list');
    setShowNodeForm(false);
    setChoiceParentNodeId(null);
    setFeedback(null);
  };

  const handleSelectEditSection = (section: StoryEditSection) => {
    if (section === 'meta' && activeAdventure) {
      setAdvTitle(activeAdventure.title);
      setAdvDescription(activeAdventure.description ?? '');
      setAdvMaxCompletions(
        activeAdventure.maxCompletions !== null && activeAdventure.maxCompletions !== undefined
          ? String(activeAdventure.maxCompletions)
          : '',
      );
      setAdvExclusiveGroup(activeAdventure.exclusiveGroup ?? '');
    }
    setEditSection(section);
  };

  const handleSaveAdventure = (e: FormEvent) => {
    e.preventDefault();
    if (!advTitle.trim()) return;
    setFeedback(null);

    if (mode === 'edit' && activeAdventure) {
      updateAdvMutation.mutate(
        {
          id: activeAdventure.id,
          payload: {
            title: advTitle.trim(),
            description: advDescription.trim(),
            maxCompletions: advMaxCompletions.trim() ? Number(advMaxCompletions) : null,
            exclusiveGroup: advExclusiveGroup.trim() || null,
          },
        },
        {
          onSuccess: () => {
            setFeedback({ variant: 'success', message: 'Crônica atualizada!' });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao atualizar crônica.') });
          },
        },
      );
    } else {
      createAdvMutation.mutate(
        {
          title: advTitle.trim(),
          description: advDescription.trim(),
          maxCompletions: advMaxCompletions.trim() ? Number(advMaxCompletions) : null,
          exclusiveGroup: advExclusiveGroup.trim() || null,
        },
        {
          onSuccess: (created) => {
            setSelectedAdventureId(created.id);
            setAdvTitle(created.title);
            setAdvDescription(created.description ?? '');
            setAdvMaxCompletions(
              created.maxCompletions !== null && created.maxCompletions !== undefined
                ? String(created.maxCompletions)
                : '',
            );
            setAdvExclusiveGroup(created.exclusiveGroup ?? '');
            setEditSection('scenes');
            setMode('edit');
            setFeedback({
              variant: 'success',
              message: `Crônica "${created.title}" criada! Agora construa as cenas abaixo.`,
            });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao criar crônica.') });
          },
        },
      );
    }
  };

  const handleDeleteAdventure = (id: string) => {
    deleteAdvMutation.mutate(id, {
      onSuccess: () => {
        if (selectedAdventureId === id) {
          setSelectedAdventureId(null);
          setMode('list');
        }
        setFeedback({ variant: 'success', message: 'Crônica removida.' });
      },
      onError: (err) => {
        setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao excluir crônica.') });
      },
    });
  };

  const openNewNodeForm = () => {
    setEditingNodeId(null);
    setNodeNarrative('');
    setNodeSpeaker('');
    setNodeThemeId('');
    setNodeBgUrl('');
    setNodeLeftUrl('');
    setNodeRightUrl('');
    setNodeIsEnding(false);
    setNodeReqNpcSpecies('');
    setNodeReqNpcId('');
    setNodeFallbackDeadId('');
    setShowNodeForm(true);
  };

  const openEditNodeForm = (node: GmStoryNode) => {
    setEditingNodeId(node.id);
    setNodeNarrative(node.narrativeText);
    setNodeSpeaker(node.speakerName ?? '');
    setNodeThemeId(node.themeId ?? '');
    setNodeBgUrl(node.backgroundImageUrl ?? '');
    setNodeLeftUrl(node.leftCharacterImageUrl ?? '');
    setNodeRightUrl(node.rightCharacterImageUrl ?? '');
    setNodeIsEnding(Boolean(node.isEnding));
    setNodeReqNpcSpecies(node.requiredNpcSpecies ?? '');
    setNodeReqNpcId(node.requiredNpcId ?? '');
    setNodeFallbackDeadId(node.fallbackDeadNodeId ?? '');
    setShowNodeForm(true);
  };

  const handleUploadSceneAsset = async (
    slot: 'bg' | 'left' | 'right',
    file: File,
  ) => {
    setUploadingSlot(slot);
    try {
      const url = await uploadGmImage(file, 'stories');
      if (slot === 'bg') setNodeBgUrl(url);
      else if (slot === 'left') setNodeLeftUrl(url);
      else setNodeRightUrl(url);
    } catch (err) {
      setFeedback({ variant: 'error', message: extractApiError(err, 'Erro no upload de cena.') });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSaveNode = (e: FormEvent) => {
    e.preventDefault();
    if (!activeAdventure || !nodeNarrative.trim()) return;

    const payload = {
      adventureId: activeAdventure.id,
      narrativeText: nodeNarrative.trim(),
      speakerName: nodeSpeaker.trim() || null,
      themeId: nodeThemeId || null,
      backgroundImageUrl: nodeBgUrl.trim() || null,
      leftCharacterImageUrl: nodeLeftUrl.trim() || null,
      rightCharacterImageUrl: nodeRightUrl.trim() || null,
      isEnding: nodeIsEnding,
      requiredNpcSpecies: nodeReqNpcSpecies || null,
      requiredNpcId: nodeReqNpcId || null,
      fallbackDeadNodeId: nodeFallbackDeadId || null,
    };

    if (editingNodeId) {
      updateNodeMutation.mutate(
        { id: editingNodeId, adventureId: activeAdventure.id, payload },
        {
          onSuccess: () => {
            setShowNodeForm(false);
            setFeedback({ variant: 'success', message: 'Cena atualizada!' });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao atualizar cena.') });
          },
        },
      );
    } else {
      createNodeMutation.mutate(payload, {
        onSuccess: () => {
          setShowNodeForm(false);
          setFeedback({ variant: 'success', message: 'Nova cena adicionada à árvore!' });
        },
        onError: (err) => {
          setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao criar cena.') });
        },
      });
    }
  };

  const openChoiceForm = (nodeId: string, existing?: GmStoryChoice) => {
    setChoiceParentNodeId(nodeId);
    if (existing) {
      setEditingChoiceId(existing.id);
      setChoiceText(existing.choiceText);
      setChoiceAttr(existing.attributeReq ?? '');
      setChoiceSkill(existing.skillReq ?? '');
      setChoiceDifficulty(existing.difficulty ?? 1);
      setChoiceSuccessNodeId(existing.successNodeId ?? '');
      setChoiceFailureNodeId(existing.failureNodeId ?? '');
      setChoiceThemeId(existing.themeId ?? '');
      setChoiceRequiredMoney(
        existing.requiredMoney !== null && existing.requiredMoney !== undefined
          ? String(existing.requiredMoney)
          : '',
      );
      setChoiceRequiredEquipmentId(existing.requiredEquipmentId ?? '');
      setChoiceDirectorTag(existing.directorOutcomeTag ?? '');
      setChoiceTriggerCombatOn(existing.triggerCombatOn ?? 'NONE');
      setChoiceEnemies(
        Array.isArray(existing.combatEnemiesJson) ? existing.combatEnemiesJson : [],
      );
      setChoiceArenaBackdropUrl(existing.arenaBackdropUrl ?? '');
    } else {
      setEditingChoiceId(null);
      setChoiceText('');
      setChoiceAttr('');
      setChoiceSkill('');
      setChoiceDifficulty(2);
      setChoiceSuccessNodeId('');
      setChoiceFailureNodeId('');
      setChoiceThemeId('');
      setChoiceRequiredMoney('');
      setChoiceRequiredEquipmentId('');
      setChoiceDirectorTag('');
      setChoiceTriggerCombatOn('NONE');
      setChoiceEnemies([]);
      setChoiceArenaBackdropUrl('');
    }
  };

  const handleSaveChoice = (e: FormEvent) => {
    e.preventDefault();
    if (!activeAdventure || !choiceParentNodeId || !choiceText.trim()) return;

    const payload = {
      nodeId: choiceParentNodeId,
      choiceText: choiceText.trim(),
      attributeReq: choiceAttr || null,
      skillReq: choiceSkill || null,
      difficulty: Number(choiceDifficulty) || 1,
      successNodeId: choiceSuccessNodeId || null,
      failureNodeId: choiceFailureNodeId || null,
      themeId: choiceThemeId || null,
      requiredMoney: choiceRequiredMoney.trim() ? Number(choiceRequiredMoney) : null,
      requiredEquipmentId: choiceRequiredEquipmentId || null,
      directorOutcomeTag: choiceDirectorTag || null,
      triggerCombatOn: choiceTriggerCombatOn,
      combatEnemiesJson: choiceEnemies.length > 0 ? choiceEnemies : null,
      arenaBackdropUrl: choiceArenaBackdropUrl.trim() || null,
    };

    if (editingChoiceId) {
      updateChoiceMutation.mutate(
        { id: editingChoiceId, adventureId: activeAdventure.id, payload },
        {
          onSuccess: () => {
            setChoiceParentNodeId(null);
            setFeedback({ variant: 'success', message: 'Escolha atualizada!' });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao atualizar escolha.') });
          },
        },
      );
    } else {
      createChoiceMutation.mutate(
        { adventureId: activeAdventure.id, payload },
        {
          onSuccess: () => {
            setChoiceParentNodeId(null);
            setFeedback({ variant: 'success', message: 'Escolha adicionada à cena!' });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao criar escolha.') });
          },
        },
      );
    }
  };

  const renderAdventureMetaForm = (submitLabel: string) => (
    <form onSubmit={handleSaveAdventure} className="space-y-4">
      <Input
        label="Título da Crônica"
        placeholder="Ex: Os Segredos do Parque Ibirapuera"
        value={advTitle}
        onChange={(e) => setAdvTitle(e.target.value)}
        required
      />
      <div className="space-y-1.5">
        <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
          Sinopse
        </label>
        <textarea
          rows={3}
          value={advDescription}
          onChange={(e) => setAdvDescription(e.target.value)}
          className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
        />
      </div>
      <Input
        label="Limite de Conclusões"
        type="number"
        min={1}
        placeholder="Ilimitado"
        value={advMaxCompletions}
        onChange={(e) => setAdvMaxCompletions(e.target.value)}
      />
      <Input
        label="Grupo de Exclusividade (Opcional)"
        placeholder="Ex: arco_bela_vista (escolher uma bloqueia as outras do grupo)"
        value={advExclusiveGroup}
        onChange={(e) => setAdvExclusiveGroup(e.target.value)}
      />
      <Button
        type="submit"
        variant="blood"
        size="md"
        disabled={createAdvMutation.isPending || updateAdvMutation.isPending}
      >
        <Save className="h-4 w-4" />
        {submitLabel}
      </Button>
    </form>
  );

  // ==================== MODO 2: CRIAR ====================
  if (mode === 'create') {
    return (
      <div className="space-y-6">
        <Card variant="gold" className="p-5 space-y-2">
          <Button variant="outline" size="sm" onClick={backToList}>
            <ArrowLeft className="h-4 w-4" />
            Voltar para Consulta
          </Button>
          <h2 className="pt-2 font-decorative text-xl font-bold text-gold-bright flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Cadastrar Nova Crônica Solo (Livro-Jogo V5)
          </h2>
          <p className="gm-readable text-sm text-parchment-warm">
            Crie a crônica com título, sinopse e limite de conclusões. Em seguida, você poderá
            montar as cenas narrativas e bifurcações.
          </p>
        </Card>

        {feedback && (
          <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
            {feedback.message}
          </AlertBanner>
        )}

        <Card variant="gold" className="p-6 max-w-3xl">
          {renderAdventureMetaForm('Criar Crônica & Abrir Árvore de Cenas')}
        </Card>
      </div>
    );
  }

  // ==================== MODO 3: ALTERAR ====================
  if (mode === 'edit' && selectedAdventureId) {
    return (
      <div className="space-y-6">
        <Card variant="gold" className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" size="sm" onClick={backToList}>
              <ArrowLeft className="h-4 w-4" />
              Voltar para Consulta
            </Button>

            {activeAdventure && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDeleteAdventure(activeAdventure.id)}
                disabled={deleteAdvMutation.isPending}
              >
                <Trash2 className="h-4 w-4 text-red-400" />
                Excluir Crônica
              </Button>
            )}
          </div>

          {adventureDetailQuery.isLoading || !activeAdventure ? (
            <div className="flex items-center gap-3 py-2">
              <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
              <span className="gm-readable text-parchment-warm">Carregando cenas da crônica...</span>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-decorative text-xl font-bold text-gold-bright">
                    {activeAdventure.title}
                  </h2>
                  <p className="mt-1 gm-readable text-sm text-parchment-warm">
                    {nodes.length} cenas cadastradas •{' '}
                    {activeAdventure.firstNodeId
                      ? 'Cena inicial definida'
                      : 'Nenhuma cena inicial marcada ainda'}
                  </p>
                </div>

                {editSection === 'scenes' && (
                  <Button variant="blood" size="md" onClick={openNewNodeForm}>
                    <Plus className="h-4 w-4" />
                    Nova Cena / Nó
                  </Button>
                )}
              </div>

              {/* Sub-abas da Edição */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-lead">
                <button
                  type="button"
                  onClick={() => handleSelectEditSection('scenes')}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                    editSection === 'scenes'
                      ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                      : 'border-lead bg-obsidian text-parchment-warm hover:border-gold-antique/60',
                  )}
                >
                  <GitBranch className="h-4 w-4" />
                  Árvore de Cenas & Escolhas ({nodes.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectEditSection('meta')}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                    editSection === 'meta'
                      ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                      : 'border-lead bg-obsidian text-parchment-warm hover:border-gold-antique/60',
                  )}
                >
                  <Edit3 className="h-4 w-4" />
                  Dados da Crônica
                </button>
              </div>
            </>
          )}
        </Card>

        {feedback && (
          <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
            {feedback.message}
          </AlertBanner>
        )}

        {activeAdventure && editSection === 'meta' && (
          <Card variant="gold" className="p-6 max-w-3xl">
            <h3 className="font-decorative text-lg font-bold text-gold-bright mb-4">
              Dados da Crônica
            </h3>
            {renderAdventureMetaForm('Atualizar Crônica')}
          </Card>
        )}

        {activeAdventure && editSection === 'scenes' && (
          <div className="space-y-5">
            {/* Editor de Cena / Nó */}
            {showNodeForm && (
              <Card variant="accent" className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                    {editingNodeId ? 'Editar Cena' : 'Criar Nova Cena'}
                  </h4>
                  <Button variant="outline" size="sm" onClick={() => setShowNodeForm(false)}>
                    Fechar
                  </Button>
                </div>

                <form onSubmit={handleSaveNode} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                      Texto Narrativo
                    </label>
                    <textarea
                      rows={4}
                      value={nodeNarrative}
                      onChange={(e) => setNodeNarrative(e.target.value)}
                      required
                      className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Input
                      label="Orador / NPC em Cena"
                      placeholder="Ex: Padre Estêvão"
                      value={nodeSpeaker}
                      onChange={(e) => setNodeSpeaker(e.target.value)}
                    />
                    <div className="space-y-1.5">
                      <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                        Tema Visual da Cena
                      </label>
                      <select
                        value={nodeThemeId}
                        onChange={(e) => setNodeThemeId(e.target.value)}
                        className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
                      >
                        <option value="">Padrão</option>
                        {(themesQuery.data ?? []).map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end pb-3">
                      <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
                        <input
                          type="checkbox"
                          checked={nodeIsEnding}
                          onChange={(e) => setNodeIsEnding(e.target.checked)}
                          className="h-4 w-4 accent-amber-400"
                        />
                        Cena Final (Ending)
                      </label>
                    </div>
                  </div>

                  {/* Rota A / Rota B (NPC Conectado ao World Director) */}
                  <div className="rounded-xl border border-lead bg-obsidian p-3.5 space-y-3">
                    <span className="block font-serif text-xs font-bold uppercase tracking-wider text-amber-300">
                      Conexão com NPC Vivo (Rota A ALIVE / Rota B DEAD)
                    </span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                          Espécie do NPC
                        </label>
                        <select
                          value={nodeReqNpcSpecies}
                          onChange={(e) => {
                            setNodeReqNpcSpecies(e.target.value);
                            setNodeReqNpcId('');
                          }}
                          className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 text-sm text-parchment"
                        >
                          <option value="">Nenhum NPC vinculado</option>
                          <option value="HUMAN">Humano</option>
                          <option value="VAMPIRE">Vampiro</option>
                          <option value="HUNTER">Caçador</option>
                          <option value="WEREWOLF">Lobisomem</option>
                          <option value="MAGE">Mago</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                          NPC Referenciado
                        </label>
                        <select
                          value={nodeReqNpcId}
                          onChange={(e) => setNodeReqNpcId(e.target.value)}
                          disabled={!nodeReqNpcSpecies}
                          className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 text-sm text-parchment disabled:opacity-50"
                        >
                          <option value="">Selecione um NPC...</option>
                          {(populationQuery.data?.items ?? [])
                            .filter((p) => !nodeReqNpcSpecies || p.species === nodeReqNpcSpecies)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.status})
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                          Cena Fallback se DEAD (Rota B)
                        </label>
                        <select
                          value={nodeFallbackDeadId}
                          onChange={(e) => setNodeFallbackDeadId(e.target.value)}
                          disabled={!nodeReqNpcId}
                          className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 text-sm text-parchment disabled:opacity-50"
                        >
                          <option value="">Sem desvio</option>
                          {nodes
                            .filter((n) => n.id !== editingNodeId)
                            .map((n, idx) => (
                              <option key={n.id} value={n.id}>
                                Cena #{idx + 1}: {n.narrativeText.slice(0, 30)}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(['bg', 'left', 'right'] as const).map((slot) => {
                      const labelText =
                        slot === 'bg'
                          ? 'Fundo da Cena'
                          : slot === 'left'
                            ? 'Ator Esquerda'
                            : 'Ator Direita';
                      const val =
                        slot === 'bg'
                          ? nodeBgUrl
                          : slot === 'left'
                            ? nodeLeftUrl
                            : nodeRightUrl;
                      const setter =
                        slot === 'bg'
                          ? setNodeBgUrl
                          : slot === 'left'
                            ? setNodeLeftUrl
                            : setNodeRightUrl;
                      return (
                        <div key={slot} className="space-y-1">
                          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                            {labelText}
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => setter(e.target.value)}
                              placeholder="/uploads/stories/..."
                              className="flex-1 min-w-0 rounded-lg border border-lead bg-obsidian px-2.5 py-2 text-xs text-parchment"
                            />
                            <label className="inline-flex items-center rounded-lg border border-gold-antique/60 bg-gold-antique/15 px-2.5 py-2 text-gold-bright cursor-pointer">
                              {uploadingSlot === slot ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) void handleUploadSceneAsset(slot, f);
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    type="submit"
                    variant="blood"
                    size="md"
                    disabled={createNodeMutation.isPending || updateNodeMutation.isPending}
                  >
                    <Save className="h-4 w-4" />
                    {editingNodeId ? 'Salvar Cena' : 'Criar Cena'}
                  </Button>
                </form>
              </Card>
            )}

            {/* Lista de Nós */}
            {nodes.length === 0 ? (
              <Card variant="gold" className="p-8 text-center space-y-3">
                <p className="gm-readable text-parchment-warm">
                  Nenhuma cena criada nesta crônica ainda.
                </p>
                <Button variant="blood" size="md" onClick={openNewNodeForm}>
                  <Plus className="h-4 w-4" />
                  Criar Primeira Cena
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {nodes.map((node, index) => {
                  const isFirst = node.id === activeAdventure.firstNodeId;
                  const choices = node.choices ?? [];
                  return (
                    <Card key={node.id} variant="gold" className="p-5 space-y-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={isFirst ? 'active' : 'muted'}>
                            Cena #{index + 1} {isFirst ? '• INICIAL' : ''}
                          </Badge>
                          {node.isEnding && <Badge variant="blood">Cena Final</Badge>}
                          {node.speakerName && <Badge variant="gold">{node.speakerName}</Badge>}
                          {node.theme?.name && <Badge variant="muted">{node.theme.name}</Badge>}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {!isFirst && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                updateAdvMutation.mutate({
                                  id: activeAdventure.id,
                                  payload: { firstNodeId: node.id },
                                })
                              }
                            >
                              <Flag className="h-3.5 w-3.5" />
                              Definir Inicial
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditNodeForm(node)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              deleteNodeMutation.mutate({
                                id: node.id,
                                adventureId: activeAdventure.id,
                              })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                            Excluir
                          </Button>
                        </div>
                      </div>

                      <p className="gm-readable font-lore text-sm text-parchment whitespace-pre-line">
                        {node.narrativeText}
                      </p>

                      {/* Escolhas da Cena */}
                      <div className="space-y-2.5 pt-3 border-t border-lead">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="gm-readable font-serif text-xs font-bold uppercase tracking-wider text-parchment-muted flex items-center gap-1.5">
                            <GitBranch className="h-3.5 w-3.5" />
                            Escolhas / Ramificações ({choices.length})
                          </span>
                          <Button
                            variant="gold"
                            size="sm"
                            onClick={() => openChoiceForm(node.id)}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Nova Escolha
                          </Button>
                        </div>

                        {choices.map((ch) => (
                          <div
                            key={ch.id}
                            className="rounded-xl border border-lead bg-obsidian px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <p className="font-sans text-sm font-semibold text-parchment">
                                “{ch.choiceText}”
                              </p>
                              <div className="flex flex-wrap gap-2 text-xs text-parchment-muted">
                                {(ch.attributeReq || ch.skillReq) && (
                                  <Badge variant="gold">
                                    Teste: {[ch.attributeReq, ch.skillReq].filter(Boolean).join(' + ')}{' '}
                                    (Dif {ch.difficulty})
                                  </Badge>
                                )}
                                {ch.triggerCombatOn && ch.triggerCombatOn !== 'NONE' && (
                                  <Badge variant="blood">
                                    Combate ({ch.triggerCombatOn}) ·{' '}
                                    {Array.isArray(ch.combatEnemiesJson) ? ch.combatEnemiesJson.length : 0}{' '}
                                    inimigo(s)
                                  </Badge>
                                )}
                                {ch.successNodeId && (
                                  <span className="gm-readable text-emerald-300">
                                    ✓ {nodeLabelMap.get(ch.successNodeId) ?? ch.successNodeId}
                                  </span>
                                )}
                                {ch.failureNodeId && (
                                  <span className="gm-readable text-red-300">
                                    ✕ {nodeLabelMap.get(ch.failureNodeId) ?? ch.failureNodeId}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-1.5 shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openChoiceForm(node.id, ch)}
                              >
                                Editar
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  deleteChoiceMutation.mutate({
                                    id: ch.id,
                                    adventureId: activeAdventure.id,
                                  })
                                }
                              >
                                <Trash2 className="h-3.5 w-3.5 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}

                        {choiceParentNodeId === node.id && (
                          <form
                            onSubmit={handleSaveChoice}
                            className="rounded-xl border border-gold-antique/50 bg-charcoal p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <h5 className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                                {editingChoiceId ? 'Editar Escolha' : 'Nova Escolha na Cena'}
                              </h5>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setChoiceParentNodeId(null)}
                              >
                                Fechar
                              </Button>
                            </div>

                            <Input
                              label="Texto do Botão de Escolha"
                              value={choiceText}
                              onChange={(e) => setChoiceText(e.target.value)}
                              required
                            />

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Atributo Requerido
                                </label>
                                <select
                                  value={choiceAttr}
                                  onChange={(e) => setChoiceAttr(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Sem teste (Automática)</option>
                                  {(attrsQuery.data ?? []).map((a) => (
                                    <option key={a.id} value={a.name}>
                                      {a.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Perícia Requerida
                                </label>
                                <select
                                  value={choiceSkill}
                                  onChange={(e) => setChoiceSkill(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Nenhuma</option>
                                  {(skillsQuery.data ?? []).map((s) => (
                                    <option key={s.id} value={s.name}>
                                      {s.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <Input
                                label="Dificuldade (Sucessos)"
                                type="number"
                                min={1}
                                max={10}
                                value={String(choiceDifficulty)}
                                onChange={(e) => setChoiceDifficulty(Number(e.target.value))}
                              />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Destino em Sucesso
                                </label>
                                <select
                                  value={choiceSuccessNodeId}
                                  onChange={(e) => setChoiceSuccessNodeId(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Fim / Nenhum</option>
                                  {nodes.map((n, idx) => (
                                    <option key={n.id} value={n.id}>
                                      Cena #{idx + 1}: {n.narrativeText.slice(0, 32)}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Destino em Falha
                                </label>
                                <select
                                  value={choiceFailureNodeId}
                                  onChange={(e) => setChoiceFailureNodeId(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Fim / Nenhum</option>
                                  {nodes.map((n, idx) => (
                                    <option key={n.id} value={n.id}>
                                      Cena #{idx + 1}: {n.narrativeText.slice(0, 32)}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Tema da Escolha
                                </label>
                                <select
                                  value={choiceThemeId}
                                  onChange={(e) => setChoiceThemeId(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Herdar da Cena</option>
                                  {(themesQuery.data ?? []).map((t) => (
                                    <option key={t.id} value={t.id}>
                                      {t.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Requisitos de Preparo & Impacto no World Director */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-1">
                              <Input
                                label="Dinheiro Exigido (R$)"
                                type="number"
                                min={0}
                                placeholder="Ex: 1000"
                                value={choiceRequiredMoney}
                                onChange={(e) => setChoiceRequiredMoney(e.target.value)}
                              />

                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Equipamento Exigido
                                </label>
                                <select
                                  value={choiceRequiredEquipmentId}
                                  onChange={(e) => setChoiceRequiredEquipmentId(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Nenhum item exigido</option>
                                  {(equipmentsQuery.data ?? []).map((eq) => (
                                    <option key={eq.id} value={eq.id}>
                                      {eq.name} ({eq.type})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                                  Efeito no World Director
                                </label>
                                <select
                                  value={choiceDirectorTag}
                                  onChange={(e) => setChoiceDirectorTag(e.target.value)}
                                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                                >
                                  <option value="">Nenhum efeito automático</option>
                                  <option value="KILL_TARGET">KILL_TARGET (Soft-Death no NPC da cena)</option>
                                  <option value="SPARE_TARGET">SPARE_TARGET (Poupar alvo)</option>
                                  <option value="BRIBE">BRIBE (Suborno / Limpa Tags de Procurado)</option>
                                  <option value="CLEANUP_TAGS">CLEANUP_TAGS (Arquivar ocorrências)</option>
                                </select>
                              </div>
                            </div>

                            {/* Arena Tática V5 (Combate) */}
                            <CombatEncounterEditor
                              triggerCombatOn={choiceTriggerCombatOn}
                              onTriggerCombatOnChange={setChoiceTriggerCombatOn}
                              enemies={choiceEnemies}
                              onEnemiesChange={setChoiceEnemies}
                              arenaBackdropUrl={choiceArenaBackdropUrl}
                              onArenaBackdropUrlChange={setChoiceArenaBackdropUrl}
                              populationItems={resolvedPopulation}
                              locations={resolvedLocations}
                              backdropPlaceholder="/uploads/arenas/... (senão usa o fundo da cena)"
                            />

                            <Button
                              type="submit"
                              variant="blood"
                              size="sm"
                              disabled={
                                createChoiceMutation.isPending || updateChoiceMutation.isPending
                              }
                            >
                              <Save className="h-3.5 w-3.5" />
                              Salvar Escolha
                            </Button>
                          </form>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==================== MODO 1: CONSULTAR (LISTA PAGINADA) ====================
  return (
    <div className="space-y-6">
      <Card variant="gold" className="p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-decorative text-xl font-bold text-gold-bright">
              Crônicas Solo — Livro-Jogo V5 ({adventures.length})
            </h2>
            <p className="mt-1 gm-readable text-sm text-parchment-warm">
              Consulte suas crônicas interativas ou abra uma aventura para editar cenas, temas e
              escolhas V5.
            </p>
          </div>
          <Button variant="blood" size="md" onClick={openCreateMode}>
            <Plus className="h-4 w-4" />
            Nova Crônica
          </Button>
        </div>

        {/* Busca & Filtros */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Input
            label="Buscar Crônica"
            placeholder="Título ou sinopse..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            leftIcon={<Search className="h-4 w-4" />}
            containerClassName="md:col-span-2"
          />

          <div className="space-y-1.5">
            <label
              htmlFor="gm-story-filter-status"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Estado da Crônica
            </label>
            <select
              id="gm-story-filter-status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as StoryStatusFilter);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todas</option>
              <option value="READY">Com Cena Inicial</option>
              <option value="DRAFT">Sem Cena Inicial</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-lead">
          <p className="gm-readable text-sm font-semibold text-gold-bright" aria-live="polite">
            Página {safePage} de {totalPages} — Total: {filteredAdventures.length}
            {hasActiveFilters ? ` (de ${adventures.length} cadastradas)` : ''}
          </p>

          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar Filtros
            </Button>
          )}
        </div>
      </Card>

      {feedback && (
        <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      {adventuresQuery.isLoading ? (
        <Card className="p-8 flex items-center justify-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
          <span className="gm-readable text-sm text-parchment-warm">Carregando crônicas...</span>
        </Card>
      ) : filteredAdventures.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="gm-readable text-parchment-warm">
            {adventures.length === 0
              ? 'Nenhuma crônica solo criada ainda.'
              : 'Nenhuma crônica encontrada com os filtros atuais.'}
          </p>
          {hasActiveFilters && (
            <Button variant="gold" size="sm" onClick={handleResetFilters}>
              Mostrar Todas
            </Button>
          )}
        </Card>
      ) : (
        <Card variant="gold" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-lead bg-obsidian/90">
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Título
                  </th>
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Cenas
                  </th>
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Cena Inicial
                  </th>
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Limite
                  </th>
                  <th className="px-4 py-3.5 text-right font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lead">
                {paginatedAdventures.map((adv) => (
                  <tr key={adv.id} className="transition-colors hover:bg-obsidian/60">
                    <td className="px-4 py-3.5 align-middle">
                      <div className="gm-readable font-serif font-bold text-parchment">
                        {adv.title}
                      </div>
                      {adv.description && (
                        <div className="gm-readable text-xs text-parchment-muted line-clamp-1 max-w-md">
                          {adv.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <Badge variant="active">{adv.nodes?.length ?? 0} cenas</Badge>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      {adv.firstNodeId ? (
                        <Badge variant="gold">Definida</Badge>
                      ) : (
                        <Badge variant="muted">Pendente</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <span className="gm-readable text-sm text-parchment-warm">
                        {adv.maxCompletions ? `${adv.maxCompletions}x` : 'Ilimitado'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="gold"
                          size="sm"
                          onClick={() => openEditMode(adv, 'scenes')}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteAdventure(adv.id)}
                          disabled={deleteAdvMutation.isPending}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          Excluir
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-lead bg-obsidian/70 px-4 py-3.5">
            <p className="gm-readable text-sm text-parchment-warm">
              Página {safePage} de {totalPages} — Total: {filteredAdventures.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
              >
                Próxima
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
