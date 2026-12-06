import { useMemo, useState, type FormEvent } from 'react';
import { BookOpen, Edit3, Flag, GitBranch, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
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
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface StoriesTabProps {
  locations?: CompendiumLocation[];
  populationItems?: UnifiedPopulationItem[];
}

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
  const [advFormMode, setAdvFormMode] = useState<'new' | 'edit'>('new');
  const [advTitle, setAdvTitle] = useState('');
  const [advDescription, setAdvDescription] = useState('');
  const [advMaxCompletions, setAdvMaxCompletions] = useState('');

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
    setAdvFormMode('new');
    setAdvTitle('');
    setAdvDescription('');
    setAdvMaxCompletions('');
  };

  const selectAdventure = (id: string) => {
    setSelectedAdventureId(id);
    setShowNodeForm(false);
    setChoiceParentNodeId(null);
    setFeedback(null);
  };

  const handleEditAdventureMeta = () => {
    if (!activeAdventure) return;
    setAdvFormMode('edit');
    setAdvTitle(activeAdventure.title);
    setAdvDescription(activeAdventure.description ?? '');
    setAdvMaxCompletions(
      activeAdventure.maxCompletions !== null && activeAdventure.maxCompletions !== undefined
        ? String(activeAdventure.maxCompletions)
        : '',
    );
  };

  const handleSaveAdventure = (e: FormEvent) => {
    e.preventDefault();
    if (!advTitle.trim()) return;
    setFeedback(null);

    if (advFormMode === 'edit' && activeAdventure) {
      updateAdvMutation.mutate(
        {
          id: activeAdventure.id,
          payload: {
            title: advTitle.trim(),
            description: advDescription.trim(),
            maxCompletions: advMaxCompletions.trim() ? Number(advMaxCompletions) : null,
          },
        },
        {
          onSuccess: () => {
            resetAdventureForm();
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
        },
        {
          onSuccess: (created) => {
            resetAdventureForm();
            setSelectedAdventureId(created.id);
            setFeedback({ variant: 'success', message: `Crônica "${created.title}" criada!` });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao criar crônica.') });
          },
        },
      );
    }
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

  return (
    <div className="space-y-6">
      <Card variant="gold" className="p-5">
        <h2 className="font-decorative text-xl font-bold text-gold-bright">
          Editor Split-Screen de Crônicas Solo (Livro-Jogo V5)
        </h2>
        <p className="mt-1 gm-readable text-sm text-parchment-warm">
          Gerencie suas crônicas à esquerda e construa nós narrativos, temas visuais e bifurcações
          de dados V5 à direita.
        </p>
      </Card>

      {feedback && (
        <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Lista + Criar Aventura */}
        <div className="lg:col-span-4 space-y-5">
          <Card variant="gold" className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                {advFormMode === 'edit' ? 'Editar Crônica' : 'Nova Crônica Solo'}
              </h3>
              {advFormMode === 'edit' && (
                <Button variant="outline" size="sm" onClick={resetAdventureForm}>
                  Nova
                </Button>
              )}
            </div>

            <form onSubmit={handleSaveAdventure} className="space-y-3">
              <Input
                label="Título"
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
                  rows={2}
                  value={advDescription}
                  onChange={(e) => setAdvDescription(e.target.value)}
                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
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
              <Button
                type="submit"
                variant="blood"
                size="sm"
                className="w-full"
                disabled={createAdvMutation.isPending || updateAdvMutation.isPending}
              >
                <Save className="h-3.5 w-3.5" />
                {advFormMode === 'edit' ? 'Atualizar Crônica' : 'Criar Crônica'}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            {adventuresQuery.isLoading ? (
              <Card className="p-5 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-gold-bright" />
                <span className="text-sm text-parchment-warm">Carregando crônicas...</span>
              </Card>
            ) : (
              adventures.map((adv) => {
                const isSelected = adv.id === selectedAdventureId;
                return (
                  <Card
                    key={adv.id}
                    variant={isSelected ? 'accent' : 'gold'}
                    className="p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif text-base font-bold text-parchment">
                          {adv.title}
                        </h4>
                        <Badge variant="muted" className="mt-1">
                          {adv.nodes?.length ?? 0} cenas
                        </Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          deleteAdvMutation.mutate(adv.id, {
                            onSuccess: () => {
                              if (selectedAdventureId === adv.id) setSelectedAdventureId(null);
                            },
                          });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-400" />
                      </Button>
                    </div>
                    {adv.description && (
                      <p className="gm-readable text-xs text-parchment-warm line-clamp-2">
                        {adv.description}
                      </p>
                    )}
                    <Button
                      variant={isSelected ? 'gold' : 'outline'}
                      size="sm"
                      onClick={() => selectAdventure(adv.id)}
                      className="w-full"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {isSelected ? 'Crônica Aberta' : 'Abrir Árvore de Cenas'}
                    </Button>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        {/* Coluna Direita: Nós e Escolhas */}
        <div className="lg:col-span-8 space-y-5">
          {!selectedAdventureId ? (
            <Card className="p-10 text-center space-y-2">
              <BookOpen className="h-8 w-8 mx-auto text-gold-bright" />
              <h3 className="font-decorative text-lg font-bold text-gold-bright">
                Selecione ou crie uma Crônica ao lado
              </h3>
              <p className="gm-readable text-sm text-parchment-warm">
                Aqui você edita as cenas narrativas, temas animados, retratos de cena e escolhas com
                rolagens V5.
              </p>
            </Card>
          ) : adventureDetailQuery.isLoading || !activeAdventure ? (
            <Card className="p-8 flex items-center justify-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
              <span className="gm-readable text-parchment-warm">Carregando cenas da crônica...</span>
            </Card>
          ) : (
            <>
              <Card variant="gold" className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-decorative text-xl font-bold text-gold-bright">
                    {activeAdventure.title}
                  </h3>
                  <p className="gm-readable text-xs text-parchment-warm">
                    {nodes.length} cenas cadastradas •{' '}
                    {activeAdventure.firstNodeId
                      ? 'Cena inicial definida'
                      : 'Nenhuma cena inicial marcada ainda'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={handleEditAdventureMeta}>
                    <Edit3 className="h-3.5 w-3.5" />
                    Editar Título/Sinopse
                  </Button>
                  <Button variant="blood" size="sm" onClick={openNewNodeForm}>
                    <Plus className="h-3.5 w-3.5" />
                    Nova Cena / Nó
                  </Button>
                </div>
              </Card>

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
                          </Button>
                        </div>
                      </div>

                      <p className="gm-readable font-lore text-sm text-parchment whitespace-pre-line">
                        {node.narrativeText}
                      </p>

                      {/* Escolhas da Cena */}
                      <div className="space-y-2.5 pt-3 border-t border-lead">
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-xs font-bold uppercase tracking-wider text-parchment-muted flex items-center gap-1.5">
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
                                  <span className="text-emerald-300">
                                    ✓ {nodeLabelMap.get(ch.successNodeId) ?? ch.successNodeId}
                                  </span>
                                )}
                                {ch.failureNodeId && (
                                  <span className="text-red-300">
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
