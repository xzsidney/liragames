import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Radar,
  RotateCcw,
  Save,
  Search,
  Swords,
  Trash2,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useCreateGmMissionMutation,
  useCreateMissionActionMutation,
  useDefinitionAttributesQuery,
  useDefinitionSkillsQuery,
  useDeleteGmMissionMutation,
  useDeleteMissionActionMutation,
  useGmMissionsQuery,
  usePopulationListQuery,
  useUpdateGmMissionMutation,
  useUpdateMissionActionMutation,
} from '@/features/gm/api/gmApi';
import { CombatEncounterEditor } from '@/features/gm/components/CombatEncounterEditor';
import type {
  CombatEnemySeedRef,
  CombatTriggerMode,
  CompendiumLocation,
  GmMissionIdle,
  GmMissionIdleAction,
  UnifiedPopulationItem,
} from '@/features/gm/types/gmTypes';
import { buildLocationHierarchy } from '@/features/gm/utils/gmHelpers';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface MissionsTabProps {
  locations: CompendiumLocation[];
  populationItems?: UnifiedPopulationItem[];
}

type MissionViewMode = 'list' | 'create' | 'edit';
type MissionEditSection = 'general' | 'stages';
type CombatFilter = 'ALL' | 'YES' | 'NO';

const MISSION_CATEGORIES = ['OPERATION', 'HUNT', 'INVESTIGATION', 'SOCIAL', 'SABOTAGE'];
const PAGE_SIZE = 15;

function missionHasCombat(mission: GmMissionIdle): boolean {
  return (mission.Actions ?? []).some(
    (act) => act.triggerCombatOn && act.triggerCombatOn !== 'NONE',
  );
}

export function MissionsTab({ locations, populationItems }: MissionsTabProps) {
  const missionsQuery = useGmMissionsQuery();
  const attrsQuery = useDefinitionAttributesQuery();
  const skillsQuery = useDefinitionSkillsQuery();
  const populationQuery = usePopulationListQuery();
  const resolvedPopulation = populationItems ?? populationQuery.data?.items ?? [];

  const createMissionMutation = useCreateGmMissionMutation();
  const updateMissionMutation = useUpdateGmMissionMutation();
  const deleteMissionMutation = useDeleteGmMissionMutation();
  const createActionMutation = useCreateMissionActionMutation();
  const updateActionMutation = useUpdateMissionActionMutation();
  const deleteActionMutation = useDeleteMissionActionMutation();

  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  // Navegação de Modo (Consultar / Criar / Alterar)
  const [mode, setMode] = useState<MissionViewMode>('list');
  const [editSection, setEditSection] = useState<MissionEditSection>('general');

  // Filtros & Paginação (Modo Consultar)
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [combatFilter, setCombatFilter] = useState<CombatFilter>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Estado do Formulário da Missão
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationId, setLocationId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [baseDifficulty, setBaseDifficulty] = useState(6);
  const [category, setCategory] = useState('OPERATION');
  const [maxCompletions, setMaxCompletions] = useState('');
  const [rewardXp, setRewardXp] = useState(5);
  const [rewardMoney, setRewardMoney] = useState(500);
  const [penaltyHunger, setPenaltyHunger] = useState(1);
  const [penaltyHealth, setPenaltyHealth] = useState(1);

  // Etapa / Ação
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [actionName, setActionName] = useState('');
  const [actionOrder, setActionOrder] = useState(1);
  const [actionDifficulty, setActionDifficulty] = useState(6);
  const [actionAttr, setActionAttr] = useState('');
  const [actionSkill, setActionSkill] = useState('');
  const [actionDesc, setActionDesc] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionFailure, setActionFailure] = useState('');
  const [actionTriggerCombatOn, setActionTriggerCombatOn] = useState<CombatTriggerMode>('NONE');
  const [actionEnemies, setActionEnemies] = useState<CombatEnemySeedRef[]>([]);
  const [actionBackdropUrl, setActionBackdropUrl] = useState('');

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const missions = missionsQuery.data ?? [];
  const selectedMission =
    selectedMissionId ? missions.find((m) => m.id === selectedMissionId) ?? null : null;

  const filteredMissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return missions.filter((m) => {
      if (categoryFilter !== 'ALL' && m.category !== categoryFilter) return false;
      if (locationFilter === 'GLOBAL' && m.locationId) return false;
      if (locationFilter !== 'ALL' && locationFilter !== 'GLOBAL' && m.locationId !== locationFilter) {
        return false;
      }
      const hasCombat = missionHasCombat(m);
      if (combatFilter === 'YES' && !hasCombat) return false;
      if (combatFilter === 'NO' && hasCombat) return false;
      if (q) {
        const districtLabel = m.locationId
          ? hierarchy.getDistrictLabel(m.locationId).toLowerCase()
          : 'global';
        const hay = `${m.title} ${m.description} ${m.category} ${districtLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [missions, search, locationFilter, categoryFilter, combatFilter, hierarchy]);

  const totalPages = Math.max(1, Math.ceil(filteredMissions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMissions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMissions.slice(start, start + PAGE_SIZE);
  }, [filteredMissions, safePage]);

  const hasActiveFilters =
    search.trim() !== '' ||
    locationFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    combatFilter !== 'ALL';

  const handleResetFilters = () => {
    setSearch('');
    setLocationFilter('ALL');
    setCategoryFilter('ALL');
    setCombatFilter('ALL');
    setCurrentPage(1);
  };

  const resetActionForm = (nextOrder = 1) => {
    setEditingActionId(null);
    setActionName('');
    setActionOrder(nextOrder);
    setActionDifficulty(6);
    setActionAttr('');
    setActionSkill('');
    setActionDesc('');
    setActionSuccess('');
    setActionFailure('');
    setActionTriggerCombatOn('NONE');
    setActionEnemies([]);
    setActionBackdropUrl('');
  };

  const loadMissionIntoForm = (mission: GmMissionIdle) => {
    setSelectedMissionId(mission.id);
    setTitle(mission.title);
    setDescription(mission.description);
    setLocationId(mission.locationId ?? '');
    setDurationMinutes(mission.durationMinutes);
    setBaseDifficulty(mission.baseDifficulty);
    setCategory(mission.category || 'OPERATION');
    setMaxCompletions(
      mission.maxCompletions !== null && mission.maxCompletions !== undefined
        ? String(mission.maxCompletions)
        : '',
    );
    const rewards = (mission.rewardsJson ?? {}) as Record<string, any>;
    const penalties = (mission.penaltiesJson ?? {}) as Record<string, any>;
    setRewardXp(Number(rewards.xp ?? 0));
    setRewardMoney(Number(rewards.money ?? 0));
    setPenaltyHunger(Number(penalties.hunger ?? 0));
    setPenaltyHealth(Number(penalties.healthDamage ?? 0));
    resetActionForm((mission.Actions?.length ?? 0) + 1);
    setFeedback(null);
  };

  const resetMissionForm = () => {
    setSelectedMissionId(null);
    setTitle('');
    setDescription('');
    setLocationId('');
    setDurationMinutes(5);
    setBaseDifficulty(6);
    setCategory('OPERATION');
    setMaxCompletions('');
    setRewardXp(5);
    setRewardMoney(500);
    setPenaltyHunger(1);
    setPenaltyHealth(1);
    resetActionForm(1);
    setFeedback(null);
  };

  const openCreateMode = () => {
    resetMissionForm();
    setMode('create');
  };

  const openEditMode = (mission: GmMissionIdle) => {
    loadMissionIntoForm(mission);
    setEditSection('general');
    setMode('edit');
  };

  const backToList = () => {
    setMode('list');
    setFeedback(null);
  };

  const loadActionIntoForm = (act: GmMissionIdleAction) => {
    setEditingActionId(act.id);
    setActionName(act.name);
    setActionOrder(act.stepOrder);
    setActionDifficulty(act.difficulty);
    setActionAttr(act.attributeReq ?? '');
    setActionSkill(act.skillReq ?? '');
    setActionDesc(act.description);
    setActionSuccess(act.successText);
    setActionFailure(act.failureText);
    setActionTriggerCombatOn(act.triggerCombatOn ?? 'NONE');
    setActionEnemies(Array.isArray(act.combatEnemiesJson) ? act.combatEnemiesJson : []);
    setActionBackdropUrl(act.arenaBackdropUrl ?? '');
  };

  const handleSaveMission = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFeedback({ variant: 'error', message: 'Título e descrição da missão são obrigatórios.' });
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      locationId: locationId || null,
      durationMinutes: Number(durationMinutes) || 5,
      baseDifficulty: Number(baseDifficulty) || 6,
      category,
      maxCompletions: maxCompletions.trim() ? Number(maxCompletions) : null,
      rewardsJson: { xp: Number(rewardXp) || 0, money: Number(rewardMoney) || 0 },
      penaltiesJson: {
        hunger: Number(penaltyHunger) || 0,
        healthDamage: Number(penaltyHealth) || 0,
      },
    };

    setFeedback(null);
    if (mode === 'create' || !selectedMissionId) {
      createMissionMutation.mutate(payload, {
        onSuccess: (created) => {
          loadMissionIntoForm(created);
          setEditSection('stages');
          setMode('edit');
          setFeedback({
            variant: 'success',
            message: `Missão "${created.title}" criada! Agora adicione as etapas e combates abaixo.`,
          });
        },
        onError: (err) => {
          setFeedback({
            variant: 'error',
            message: extractApiError(err, 'Erro ao criar missão AFK.'),
          });
        },
      });
    } else {
      updateMissionMutation.mutate(
        { id: selectedMissionId, payload },
        {
          onSuccess: () => {
            setFeedback({
              variant: 'success',
              message: 'Missão atualizada com sucesso!',
            });
          },
          onError: (err) => {
            setFeedback({
              variant: 'error',
              message: extractApiError(err, 'Erro ao atualizar missão AFK.'),
            });
          },
        },
      );
    }
  };

  const handleDeleteMission = (id: string) => {
    deleteMissionMutation.mutate(id, {
      onSuccess: () => {
        if (selectedMissionId === id) {
          resetMissionForm();
          setMode('list');
        }
        setFeedback({ variant: 'success', message: 'Missão removida.' });
      },
      onError: (err) => {
        setFeedback({
          variant: 'error',
          message: extractApiError(err, 'Erro ao excluir missão.'),
        });
      },
    });
  };

  const handleSaveAction = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMission) return;
    if (!actionName.trim() || !actionDesc.trim() || !actionSuccess.trim() || !actionFailure.trim()) {
      setFeedback({
        variant: 'error',
        message: 'Nome, descrição e textos de sucesso/falha da etapa são obrigatórios.',
      });
      return;
    }

    const payload = {
      stepOrder: Number(actionOrder) || 1,
      name: actionName.trim(),
      description: actionDesc.trim(),
      difficulty: Number(actionDifficulty) || 6,
      attributeReq: actionAttr || null,
      skillReq: actionSkill || null,
      successText: actionSuccess.trim(),
      failureText: actionFailure.trim(),
      triggerCombatOn: actionTriggerCombatOn,
      combatEnemiesJson: actionEnemies.length > 0 ? actionEnemies : null,
      arenaBackdropUrl: actionBackdropUrl.trim() || null,
    };

    setFeedback(null);
    if (editingActionId) {
      updateActionMutation.mutate(
        { actionId: editingActionId, payload },
        {
          onSuccess: () => {
            resetActionForm((selectedMission.Actions?.length ?? 0) + 1);
            setFeedback({ variant: 'success', message: 'Etapa atualizada!' });
          },
          onError: (err) => {
            setFeedback({
              variant: 'error',
              message: extractApiError(err, 'Erro ao atualizar etapa.'),
            });
          },
        },
      );
    } else {
      createActionMutation.mutate(
        { missionId: selectedMission.id, payload },
        {
          onSuccess: () => {
            resetActionForm((selectedMission.Actions?.length ?? 0) + 2);
            setFeedback({ variant: 'success', message: 'Nova etapa adicionada à missão!' });
          },
          onError: (err) => {
            setFeedback({
              variant: 'error',
              message: extractApiError(err, 'Erro ao adicionar etapa.'),
            });
          },
        },
      );
    }
  };

  const sortedActions = useMemo(() => {
    const list = [...(selectedMission?.Actions ?? [])];
    return list.sort((a, b) => a.stepOrder - b.stepOrder);
  }, [selectedMission]);

  const renderMissionForm = (submitLabel: string) => (
    <form onSubmit={handleSaveMission} className="space-y-4">
      <Input
        label="Título da Missão"
        placeholder="Ex: Infiltração no Porto Seco do Belenzinho"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <div className="space-y-1.5">
        <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
          Descrição Operacional
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Bairro Vinculado
          </label>
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          >
            <option value="">Global (Qualquer Bairro)</option>
            {hierarchy.districts.map((d) => (
              <option key={d.id} value={d.id}>
                {hierarchy.getDistrictLabel(d.id)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Categoria
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          >
            {MISSION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input
          label="Duração (min)"
          type="number"
          min={1}
          value={String(durationMinutes)}
          onChange={(e) => setDurationMinutes(Number(e.target.value))}
        />
        <Input
          label="Dificuldade Base"
          type="number"
          min={1}
          max={10}
          value={String(baseDifficulty)}
          onChange={(e) => setBaseDifficulty(Number(e.target.value))}
        />
        <Input
          label="Máx. Conclusões"
          type="number"
          min={1}
          placeholder="Ilimitado"
          value={maxCompletions}
          onChange={(e) => setMaxCompletions(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Input
          label="Recompensa XP"
          type="number"
          min={0}
          value={String(rewardXp)}
          onChange={(e) => setRewardXp(Number(e.target.value))}
        />
        <Input
          label="Recompensa R$"
          type="number"
          min={0}
          value={String(rewardMoney)}
          onChange={(e) => setRewardMoney(Number(e.target.value))}
        />
        <Input
          label="Penal. Fome"
          type="number"
          min={0}
          value={String(penaltyHunger)}
          onChange={(e) => setPenaltyHunger(Number(e.target.value))}
        />
        <Input
          label="Penal. Dano HP"
          type="number"
          min={0}
          value={String(penaltyHealth)}
          onChange={(e) => setPenaltyHealth(Number(e.target.value))}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button
          type="submit"
          variant="blood"
          size="md"
          disabled={createMissionMutation.isPending || updateMissionMutation.isPending}
        >
          <Save className="h-4 w-4" />
          {submitLabel}
        </Button>
      </div>
    </form>
  );

  // ==================== MODO 2: CRIAR ====================
  if (mode === 'create') {
    return (
      <div className="space-y-6">
        <Card variant="gold" className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <Button variant="outline" size="sm" onClick={backToList}>
              <ArrowLeft className="h-4 w-4" />
              Voltar para Consulta
            </Button>
            <h2 className="pt-2 font-decorative text-xl font-bold text-gold-bright flex items-center gap-2">
              <Radar className="h-5 w-5" />
              Cadastrar Nova Missão AFK
            </h2>
            <p className="gm-readable text-sm text-parchment-warm">
              Defina os dados gerais, bairro, recompensas e penalidades. Após salvar, você poderá
              configurar as etapas e combates da missão.
            </p>
          </div>
        </Card>

        {feedback && (
          <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
            {feedback.message}
          </AlertBanner>
        )}

        <Card variant="gold" className="p-6 max-w-4xl">
          {renderMissionForm('Criar Missão & Avançar para Etapas')}
        </Card>
      </div>
    );
  }

  // ==================== MODO 3: ALTERAR ====================
  if (mode === 'edit' && selectedMission) {
    return (
      <div className="space-y-6">
        <Card variant="gold" className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" size="sm" onClick={backToList}>
              <ArrowLeft className="h-4 w-4" />
              Voltar para Consulta
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteMission(selectedMission.id)}
              disabled={deleteMissionMutation.isPending}
            >
              <Trash2 className="h-4 w-4 text-red-400" />
              Excluir Missão
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-decorative text-xl font-bold text-gold-bright">
                {selectedMission.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="gold">{selectedMission.category}</Badge>
                <Badge variant="muted">{selectedMission.durationMinutes} min</Badge>
                <Badge variant="active">{sortedActions.length} etapas</Badge>
                {selectedMission.locationId && (
                  <Badge variant="muted">
                    <MapPin className="h-3.5 w-3.5" />
                    {hierarchy.getDistrictLabel(selectedMission.locationId)}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Sub-abas da Edição */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-lead">
            <button
              type="button"
              onClick={() => setEditSection('general')}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                editSection === 'general'
                  ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                  : 'border-lead bg-obsidian text-parchment-warm hover:border-gold-antique/60',
              )}
            >
              <Radar className="h-4 w-4" />
              Dados Gerais & Recompensas
            </button>
            <button
              type="button"
              onClick={() => setEditSection('stages')}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                editSection === 'stages'
                  ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                  : 'border-lead bg-obsidian text-parchment-warm hover:border-gold-antique/60',
              )}
            >
              <Swords className="h-4 w-4" />
              Etapas & Combate Arena ({sortedActions.length})
            </button>
          </div>
        </Card>

        {feedback && (
          <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
            {feedback.message}
          </AlertBanner>
        )}

        {editSection === 'general' ? (
          <Card variant="gold" className="p-6 max-w-4xl">
            <h3 className="font-decorative text-lg font-bold text-gold-bright mb-4">
              Dados Gerais & Recompensas
            </h3>
            {renderMissionForm('Salvar Alterações')}
          </Card>
        ) : (
          <Card variant="gold" className="p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-decorative text-lg font-bold text-gold-bright">
                Etapas da Missão ({sortedActions.length})
              </h3>
              {editingActionId && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => resetActionForm(sortedActions.length + 1)}
                >
                  Cancelar Edição de Etapa
                </Button>
              )}
            </div>

            {sortedActions.length === 0 ? (
              <div className="rounded-xl border border-lead bg-obsidian p-5 text-sm gm-readable text-parchment-warm">
                Nenhuma etapa cadastrada ainda. Use o formulário abaixo para adicionar a primeira
                etapa desta missão.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedActions.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-lead bg-obsidian p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="gold">Etapa {act.stepOrder}</Badge>
                        <span className="gm-readable font-serif font-bold text-parchment">
                          {act.name}
                        </span>
                        <Badge variant="muted">Dif {act.difficulty}</Badge>
                        {(act.attributeReq || act.skillReq) && (
                          <Badge variant="active">
                            {[act.attributeReq, act.skillReq].filter(Boolean).join(' + ')}
                          </Badge>
                        )}
                        {act.triggerCombatOn && act.triggerCombatOn !== 'NONE' && (
                          <Badge variant="blood">
                            Combate ({act.triggerCombatOn}) ·{' '}
                            {Array.isArray(act.combatEnemiesJson) ? act.combatEnemiesJson.length : 0}{' '}
                            inimigo(s)
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadActionIntoForm(act)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteActionMutation.mutate(act.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          Excluir
                        </Button>
                      </div>
                    </div>
                    <p className="gm-readable text-sm text-parchment-warm">{act.description}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Formulário de Nova / Editar Etapa */}
            <form
              onSubmit={handleSaveAction}
              className="rounded-xl border border-gold-antique/45 bg-obsidian/90 p-5 space-y-4"
            >
              <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                {editingActionId ? 'Editar Etapa Selecionada' : 'Adicionar Nova Etapa'}
              </h4>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  label="Ordem"
                  type="number"
                  min={1}
                  value={String(actionOrder)}
                  onChange={(e) => setActionOrder(Number(e.target.value))}
                />
                <Input
                  label="Nome da Etapa"
                  placeholder="Ex: Subornar Vigia Noturno"
                  value={actionName}
                  onChange={(e) => setActionName(e.target.value)}
                  containerClassName="sm:col-span-2"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                    Atributo
                  </label>
                  <select
                    value={actionAttr}
                    onChange={(e) => setActionAttr(e.target.value)}
                    className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
                  >
                    <option value="">Nenhum</option>
                    {(attrsQuery.data ?? []).map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                    Perícia
                  </label>
                  <select
                    value={actionSkill}
                    onChange={(e) => setActionSkill(e.target.value)}
                    className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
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
                  label="Sucessos / Dif."
                  type="number"
                  min={1}
                  max={10}
                  value={String(actionDifficulty)}
                  onChange={(e) => setActionDifficulty(Number(e.target.value))}
                />
              </div>

              <Input
                label="Descrição do Desafio"
                value={actionDesc}
                onChange={(e) => setActionDesc(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Texto de Sucesso"
                  value={actionSuccess}
                  onChange={(e) => setActionSuccess(e.target.value)}
                  required
                />
                <Input
                  label="Texto de Falha"
                  value={actionFailure}
                  onChange={(e) => setActionFailure(e.target.value)}
                  required
                />
              </div>

              <CombatEncounterEditor
                triggerCombatOn={actionTriggerCombatOn}
                onTriggerCombatOnChange={setActionTriggerCombatOn}
                enemies={actionEnemies}
                onEnemiesChange={setActionEnemies}
                arenaBackdropUrl={actionBackdropUrl}
                onArenaBackdropUrlChange={setActionBackdropUrl}
                populationItems={resolvedPopulation}
                locations={locations}
              />

              <Button
                type="submit"
                variant="gold"
                size="md"
                disabled={createActionMutation.isPending || updateActionMutation.isPending}
              >
                <Plus className="h-4 w-4" />
                {editingActionId ? 'Salvar Etapa' : 'Adicionar Etapa'}
              </Button>
            </form>
          </Card>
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
              Missões & Incursões AFK ({missions.length})
            </h2>
            <p className="mt-1 gm-readable text-sm text-parchment-warm">
              Consulte, filtre e gerencie operações ligadas aos bairros de Nocturna.
            </p>
          </div>
          <Button variant="blood" size="md" onClick={openCreateMode}>
            <Plus className="h-4 w-4" />
            Nova Missão AFK
          </Button>
        </div>

        {/* Barra de Busca & Filtros */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Buscar Missão"
            placeholder="Título, bairro ou descrição..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="gm-mission-filter-location"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Bairro
            </label>
            <select
              id="gm-mission-filter-location"
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todos os Bairros</option>
              <option value="GLOBAL">Global (Qualquer Bairro)</option>
              {hierarchy.districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {hierarchy.getDistrictLabel(d.id)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gm-mission-filter-category"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Categoria
            </label>
            <select
              id="gm-mission-filter-category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todas as Categorias</option>
              {MISSION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gm-mission-filter-combat"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Com Combate
            </label>
            <select
              id="gm-mission-filter-combat"
              value={combatFilter}
              onChange={(e) => {
                setCombatFilter(e.target.value as CombatFilter);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todos</option>
              <option value="YES">Sim (Com Combate)</option>
              <option value="NO">Não (Sem Combate)</option>
            </select>
          </div>
        </div>

        {/* Status da Paginação e Limpar Filtros */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-lead">
          <p className="gm-readable text-sm font-semibold text-gold-bright" aria-live="polite">
            Página {safePage} de {totalPages} — Total: {filteredMissions.length}
            {hasActiveFilters ? ` (de ${missions.length} cadastradas)` : ''}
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

      {missionsQuery.isLoading ? (
        <Card className="p-8 flex items-center justify-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
          <span className="gm-readable text-sm text-parchment-warm">Carregando missões...</span>
        </Card>
      ) : filteredMissions.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="gm-readable text-parchment-warm">
            {missions.length === 0
              ? 'Nenhuma missão AFK criada ainda.'
              : 'Nenhuma missão encontrada com os filtros atuais.'}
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
                    Bairro
                  </th>
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Categoria
                  </th>
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Etapas
                  </th>
                  <th className="px-4 py-3.5 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Combate
                  </th>
                  <th className="px-4 py-3.5 text-right font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lead">
                {paginatedMissions.map((m) => {
                  const hasCombat = missionHasCombat(m);
                  const districtLabel = m.locationId
                    ? hierarchy.getDistrictLabel(m.locationId)
                    : 'Global';
                  return (
                    <tr
                      key={m.id}
                      className="transition-colors hover:bg-obsidian/60"
                    >
                      <td className="px-4 py-3.5 align-middle">
                        <div className="gm-readable font-serif font-bold text-parchment">
                          {m.title}
                        </div>
                        <div className="gm-readable text-xs text-parchment-muted">
                          {m.durationMinutes} min · Dif. base {m.baseDifficulty}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <span className="gm-readable inline-flex items-center gap-1.5 text-sm text-parchment-warm">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-bright" />
                          {districtLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <Badge variant="gold">{m.category}</Badge>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <Badge variant="active">{m.Actions?.length ?? 0} etapas</Badge>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        {hasCombat ? (
                          <Badge variant="blood">
                            <Swords className="h-3.5 w-3.5" />
                            Combate
                          </Badge>
                        ) : (
                          <span className="gm-readable text-sm text-parchment-muted">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="gold"
                            size="sm"
                            onClick={() => openEditMode(m)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteMission(m.id)}
                            disabled={deleteMissionMutation.isPending}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Barra de Paginação */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-lead bg-obsidian/70 px-4 py-3.5">
            <p className="gm-readable text-sm text-parchment-warm">
              Página {safePage} de {totalPages} — Total: {filteredMissions.length}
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
