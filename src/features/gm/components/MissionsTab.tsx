import { useMemo, useState, type FormEvent } from 'react';
import { Edit3, Loader2, MapPin, Plus, Radar, Save, Trash2, Upload } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  uploadGmImage,
  useCreateGmMissionMutation,
  useCreateMissionActionMutation,
  useDefinitionAttributesQuery,
  useDefinitionSkillsQuery,
  useDeleteGmMissionMutation,
  useDeleteMissionActionMutation,
  useGmMissionsQuery,
  useUpdateGmMissionMutation,
  useUpdateMissionActionMutation,
} from '@/features/gm/api/gmApi';
import type {
  CompendiumLocation,
  GmMissionIdle,
  GmMissionIdleAction,
} from '@/features/gm/types/gmTypes';
import { buildLocationHierarchy } from '@/features/gm/utils/gmHelpers';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface MissionsTabProps {
  locations: CompendiumLocation[];
}

const MISSION_CATEGORIES = ['OPERATION', 'HUNT', 'INVESTIGATION', 'SOCIAL', 'SABOTAGE'];

export function MissionsTab({ locations }: MissionsTabProps) {
  const missionsQuery = useGmMissionsQuery();
  const attrsQuery = useDefinitionAttributesQuery();
  const skillsQuery = useDefinitionSkillsQuery();

  const createMissionMutation = useCreateGmMissionMutation();
  const updateMissionMutation = useUpdateGmMissionMutation();
  const deleteMissionMutation = useDeleteGmMissionMutation();
  const createActionMutation = useCreateMissionActionMutation();
  const updateActionMutation = useUpdateMissionActionMutation();
  const deleteActionMutation = useDeleteMissionActionMutation();

  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const [selectedMissionId, setSelectedMissionId] = useState<string | 'NEW'>('NEW');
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
  const [actionBackdropUrl, setActionBackdropUrl] = useState('');
  const [uploadingBackdrop, setUploadingBackdrop] = useState(false);

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const missions = missionsQuery.data ?? [];
  const selectedMission =
    selectedMissionId !== 'NEW'
      ? missions.find((m) => m.id === selectedMissionId) ?? null
      : null;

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
    setSelectedMissionId('NEW');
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
    setFeedback(null);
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
    setActionBackdropUrl('');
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
    if (selectedMissionId === 'NEW') {
      createMissionMutation.mutate(payload, {
        onSuccess: (created) => {
          loadMissionIntoForm(created);
          setFeedback({
            variant: 'success',
            message: `Missão "${created.title}" criada! Agora adicione as etapas abaixo.`,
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
        if (selectedMissionId === id) resetMissionForm();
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

  return (
    <div className="space-y-6">
      <Card variant="gold" className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-decorative text-xl font-bold text-gold-bright">
            Criador de Missões & Incursões AFK ({missions.length})
          </h2>
          <p className="mt-1 gm-readable text-sm text-parchment-warm">
            Crie operações ligadas aos bairros de Nocturna com etapas roladas por atributos e
            perícias.
          </p>
        </div>
        <Button variant="blood" size="md" onClick={resetMissionForm}>
          <Plus className="h-4 w-4" />
          Nova Missão AFK
        </Button>
      </Card>

      {feedback && (
        <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lista de Missões */}
        <div className="lg:col-span-5 space-y-3">
          {missionsQuery.isLoading ? (
            <Card className="p-6 flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
              <span className="text-sm text-parchment-warm">Carregando missões...</span>
            </Card>
          ) : missions.length === 0 ? (
            <Card className="p-6 text-sm text-parchment-muted">
              Nenhuma missão AFK criada ainda.
            </Card>
          ) : (
            missions.map((m) => {
              const active = m.id === selectedMissionId;
              return (
                <Card
                  key={m.id}
                  variant={active ? 'accent' : 'gold'}
                  className="p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="gold">{m.category}</Badge>
                      <Badge variant="muted">{m.durationMinutes} min</Badge>
                      <Badge variant="active">{m.Actions?.length ?? 0} etapas</Badge>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteMission(m.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-400" />
                    </Button>
                  </div>

                  <h3 className="font-serif text-base font-bold text-parchment">{m.title}</h3>
                  <p className="gm-readable text-xs text-parchment-warm line-clamp-2">
                    {m.description}
                  </p>
                  {m.locationId && (
                    <p className="text-xs text-gold-bright flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {hierarchy.getDistrictLabel(m.locationId)}
                    </p>
                  )}

                  <Button
                    variant={active ? 'gold' : 'outline'}
                    size="sm"
                    onClick={() => loadMissionIntoForm(m)}
                    className="w-full"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {active ? 'Editando esta Missão' : 'Editar Missão & Etapas'}
                  </Button>
                </Card>
              );
            })
          )}
        </div>

        {/* Editor da Missão + Etapas */}
        <div className="lg:col-span-7 space-y-6">
          <Card variant="gold" className="p-6 space-y-4">
            <h3 className="font-decorative text-lg font-bold text-gold-bright flex items-center gap-2">
              <Radar className="h-5 w-5" />
              {selectedMissionId === 'NEW' ? 'Cadastrar Nova Missão' : 'Editar Missão Selecionada'}
            </h3>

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
                    className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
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
                    className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
                  >
                    {MISSION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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

              <Button
                type="submit"
                variant="blood"
                size="md"
                disabled={
                  createMissionMutation.isPending || updateMissionMutation.isPending
                }
              >
                <Save className="h-4 w-4" />
                {selectedMissionId === 'NEW' ? 'Criar Missão' : 'Salvar Alterações'}
              </Button>
            </form>
          </Card>

          {/* Etapas da Missão Selecionada */}
          {selectedMission && (
            <Card variant="gold" className="p-6 space-y-5">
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

              {sortedActions.length > 0 && (
                <div className="space-y-3">
                  {sortedActions.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-lead bg-obsidian p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="gold">Etapa {act.stepOrder}</Badge>
                          <span className="font-serif font-bold text-parchment">{act.name}</span>
                          <Badge variant="muted">Dif {act.difficulty}</Badge>
                          {(act.attributeReq || act.skillReq) && (
                            <Badge variant="active">
                              {[act.attributeReq, act.skillReq].filter(Boolean).join(' + ')}
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => loadActionIntoForm(act)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteActionMutation.mutate(act.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          </Button>
                        </div>
                      </div>
                      <p className="gm-readable text-xs text-parchment-warm">{act.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Formulário de Nova / Editar Etapa */}
              <form
                onSubmit={handleSaveAction}
                className="rounded-xl border border-gold-antique/45 bg-obsidian/90 p-4 space-y-3"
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

                <div className="space-y-1.5">
                  <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                    Fundo da Arena desta Etapa (opcional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={actionBackdropUrl}
                      onChange={(e) => setActionBackdropUrl(e.target.value)}
                      placeholder="/uploads/arenas/... (senão usa o fundo do bairro)"
                      className="flex-1 rounded-xl border border-lead bg-charcoal px-3 py-2 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-xl border border-gold-antique/60 bg-gold-antique/15 px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright cursor-pointer hover:bg-gold-antique/25">
                      {uploadingBackdrop ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Subir
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploadingBackdrop(true);
                          try {
                            const url = await uploadGmImage(f, 'arenas');
                            setActionBackdropUrl(url);
                          } finally {
                            setUploadingBackdrop(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  size="sm"
                  disabled={createActionMutation.isPending || updateActionMutation.isPending}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingActionId ? 'Salvar Etapa' : 'Adicionar Etapa'}
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
