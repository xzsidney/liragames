import { useMemo, useState, type FormEvent } from 'react';
import {
  Flame,
  Loader2,
  Megaphone,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  Snowflake,
  Trash2,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useGmCreateRuleMutation,
  useGmDeleteNewsMutation,
  useGmDeleteRuleMutation,
  useGmPublishNewsMutation,
  useGmRunMaintenanceMutation,
  useGmUpdateDistrictStateMutation,
  useGmUpdateRuleMutation,
  useGmWorldDirectorDistrictsQuery,
  useGmWorldDirectorNewsQuery,
  useGmWorldDirectorRulesQuery,
} from '@/features/gm/api/gmApi';
import type {
  CompendiumLocation,
  WorldDirectorRuleItem,
  WorldNewsChannel,
  WorldNewsSeverity,
} from '@/features/gm/types/gmTypes';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface WorldDirectorTabProps {
  locations: CompendiumLocation[];
}

const CHANNEL_OPTIONS: Array<{ value: WorldNewsChannel; label: string }> = [
  { value: 'TV_URGENT', label: 'Plantão TV (Urgente)' },
  { value: 'GAZETA', label: 'Gazeta de Nocturna' },
  { value: 'SCHRECKNET', label: 'SchreckNET (Coterie / Submundo)' },
];

const SEVERITY_OPTIONS: Array<{ value: WorldNewsSeverity; label: string }> = [
  { value: 'INFO', label: 'Informativo (INFO)' },
  { value: 'WARNING', label: 'Alerta (WARNING)' },
  { value: 'CRITICAL', label: 'Crítico (CRITICAL)' },
];

const TRIGGER_OPTIONS = [
  { value: 'MISSION_FAILED', label: 'Falha em Missão AFK (MISSION_FAILED)' },
  { value: 'MESSY_CRITICAL', label: 'Crítico Bestial (MESSY_CRITICAL)' },
  { value: 'BESTIAL_FAILURE', label: 'Falha Bestial (BESTIAL_FAILURE)' },
  { value: 'EXPLORATION_FAILED', label: 'Falha em Exploração 2D (EXPLORATION_FAILED)' },
  { value: 'SUN_HAZARD_ESCAPE', label: 'Fuga sob o Sol (SUN_HAZARD_ESCAPE)' },
  { value: 'MISSION_SUCCESS', label: 'Sucesso em Missão (MISSION_SUCCESS)' },
];

const TAG_OPTIONS = [
  { value: '', label: 'Nenhuma Tag' },
  { value: 'PROCURADO_POLICIA', label: 'PROCURADO_POLICIA (+2 Dif.)' },
  { value: 'QUEBRA_MASCARA', label: 'QUEBRA_MASCARA (+3 Dif.)' },
  { value: 'RASTRO_SANGUE', label: 'RASTRO_SANGUE (+1 Dif.)' },
  { value: 'FERIDO_GRAVE', label: 'FERIDO_GRAVE (Bloqueia Rua)' },
  { value: 'DETIDO_DELEGACIA', label: 'DETIDO_DELEGACIA (Bloqueia Rua)' },
];

export function WorldDirectorTab({ locations }: WorldDirectorTabProps) {
  const newsQuery = useGmWorldDirectorNewsQuery();
  const rulesQuery = useGmWorldDirectorRulesQuery();
  const districtsQuery = useGmWorldDirectorDistrictsQuery();

  const publishNewsMut = useGmPublishNewsMutation();
  const deleteNewsMut = useGmDeleteNewsMutation();
  const createRuleMut = useGmCreateRuleMutation();
  const updateRuleMut = useGmUpdateRuleMutation();
  const deleteRuleMut = useGmDeleteRuleMutation();
  const updateDistrictMut = useGmUpdateDistrictStateMutation();
  const runMaintenanceMut = useGmRunMaintenanceMutation();

  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  // Publicador Manual de Notícias
  const [newsChannel, setNewsChannel] = useState<WorldNewsChannel>('SCHRECKNET');
  const [newsSeverity, setNewsSeverity] = useState<WorldNewsSeverity>('WARNING');
  const [newsDistrictId, setNewsDistrictId] = useState('');
  const [newsHeadline, setNewsHeadline] = useState('');
  const [newsBody, setNewsBody] = useState('');

  // Editor de Regras
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState('');
  const [ruleTrigger, setRuleTrigger] = useState('MISSION_FAILED');
  const [ruleChannel, setRuleChannel] = useState<WorldNewsChannel>('TV_URGENT');
  const [ruleSeverity, setRuleSeverity] = useState<WorldNewsSeverity>('WARNING');
  const [ruleHeadlineTpl, setRuleHeadlineTpl] = useState(
    'Ocorrência policial registrada em {{districtName}}',
  );
  const [ruleBodyTpl, setRuleBodyTpl] = useState(
    'Autoridades reforçaram o patrulhamento em {{districtName}} após incidente em {{missionTitle}}.',
  );
  const [ruleHeatDelta, setRuleHeatDelta] = useState(1);
  const [ruleCooldownMins, setRuleCooldownMins] = useState(60);
  const [ruleTagCode, setRuleTagCode] = useState('');
  const [ruleTagDuration, setRuleTagDuration] = useState(180);
  const [ruleIsActive, setRuleIsActive] = useState(true);

  // Filtro do Monitor de Bairros
  const [districtFilter, setDistrictFilter] = useState('');

  const level3Districts = useMemo(
    () =>
      locations
        .filter((l) => l.level === 3)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [locations],
  );

  const filteredDistrictStates = useMemo(() => {
    const list = districtsQuery.data ?? [];
    const term = districtFilter.trim().toLowerCase();
    if (!term) return list;
    return list.filter((d) => d.districtName.toLowerCase().includes(term));
  }, [districtsQuery.data, districtFilter]);

  const handlePublishNews = (e: FormEvent) => {
    e.preventDefault();
    if (!newsHeadline.trim() || !newsBody.trim()) return;
    setFeedback(null);

    publishNewsMut.mutate(
      {
        channel: newsChannel,
        severity: newsSeverity,
        districtId: newsDistrictId || null,
        headline: newsHeadline.trim(),
        body: newsBody.trim(),
      },
      {
        onSuccess: () => {
          setNewsHeadline('');
          setNewsBody('');
          setFeedback({ variant: 'success', message: 'Boletim publicado no mundo compartilhado!' });
        },
        onError: (err) => {
          setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao publicar notícia.') });
        },
      },
    );
  };

  const loadRuleIntoForm = (rule: WorldDirectorRuleItem) => {
    setEditingRuleId(rule.id);
    setRuleName(rule.name);
    setRuleTrigger(rule.triggerEvent);
    setRuleChannel(rule.channel);
    setRuleSeverity(rule.severity);
    setRuleHeadlineTpl(rule.headlineTemplates?.[0] ?? '');
    setRuleBodyTpl(rule.bodyTemplates?.[0] ?? '');
    setRuleHeatDelta(rule.heatDelta ?? 0);
    setRuleCooldownMins(rule.cooldownMinutes ?? 60);
    setRuleTagCode(rule.applyTagCode ?? '');
    setRuleTagDuration(rule.tagDurationMinutes ?? 180);
    setRuleIsActive(Boolean(rule.isActive));
  };

  const resetRuleForm = () => {
    setEditingRuleId(null);
    setRuleName('');
    setRuleTrigger('MISSION_FAILED');
    setRuleChannel('TV_URGENT');
    setRuleSeverity('WARNING');
    setRuleHeadlineTpl('Ocorrência policial registrada em {{districtName}}');
    setRuleBodyTpl(
      'Autoridades reforçaram o patrulhamento em {{districtName}} após incidente em {{missionTitle}}.',
    );
    setRuleHeatDelta(1);
    setRuleCooldownMins(60);
    setRuleTagCode('');
    setRuleTagDuration(180);
    setRuleIsActive(true);
  };

  const handleSaveRule = (e: FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;
    setFeedback(null);

    const payload = {
      name: ruleName.trim(),
      triggerEvent: ruleTrigger,
      channel: ruleChannel,
      severity: ruleSeverity,
      headlineTemplates: [ruleHeadlineTpl.trim()].filter(Boolean),
      bodyTemplates: [ruleBodyTpl.trim()].filter(Boolean),
      heatDelta: Number(ruleHeatDelta) || 0,
      cooldownMinutes: Math.max(0, Number(ruleCooldownMins) || 0),
      applyTagCode: ruleTagCode || null,
      tagDurationMinutes: ruleTagCode ? Math.max(15, Number(ruleTagDuration) || 120) : null,
      isActive: ruleIsActive,
    };

    if (editingRuleId) {
      updateRuleMut.mutate(
        { id: editingRuleId, payload },
        {
          onSuccess: () => {
            resetRuleForm();
            setFeedback({ variant: 'success', message: 'Regra do World Director atualizada!' });
          },
          onError: (err) => {
            setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao atualizar regra.') });
          },
        },
      );
    } else {
      createRuleMut.mutate(payload, {
        onSuccess: () => {
          resetRuleForm();
          setFeedback({ variant: 'success', message: 'Nova regra automática criada!' });
        },
        onError: (err) => {
          setFeedback({ variant: 'error', message: extractApiError(err, 'Erro ao criar regra.') });
        },
      });
    }
  };

  const handleRunMaintenance = () => {
    setFeedback(null);
    runMaintenanceMut.mutate(undefined, {
      onSuccess: (res) => {
        setFeedback({
          variant: 'success',
          message: `Manutenção executada: ${res.expiredTags} tag(s) expirada(s), ${res.cooledDistricts} bairro(s) esfriado(s), ${res.repopulatedMortals} mortal(is) reposto(s).`,
        });
      },
      onError: (err) => {
        setFeedback({ variant: 'error', message: extractApiError(err, 'Erro na manutenção.') });
      },
    });
  };

  return (
    <div className="space-y-6">
      <Card variant="gold" className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-decorative text-xl font-bold text-gold-bright flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            Diretor de Mundo (GM Automático & Controle Vivo)
          </h2>
          <p className="mt-1 gm-readable text-sm text-parchment-warm">
            Publique boletins manuais nos 3 canais, configure regras determinísticas de reação e controle o calor policial dos 48 bairros.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={handleRunMaintenance}
          disabled={runMaintenanceMut.isPending}
        >
          {runMaintenanceMut.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Rodar Manutenção Agora
        </Button>
      </Card>

      {feedback && (
        <AlertBanner variant={feedback.variant}>{feedback.message}</AlertBanner>
      )}

      {/* 1. PUBLICADOR MANUAL + ÚLTIMAS NOTÍCIAS */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card variant="gold" className="lg:col-span-5 p-5 space-y-4">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
            <Megaphone className="h-4 w-4" />
            Publicador Manual de Notícias
          </h3>

          <form onSubmit={handlePublishNews} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                  Canal
                </label>
                <select
                  value={newsChannel}
                  onChange={(e) => setNewsChannel(e.target.value as WorldNewsChannel)}
                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                >
                  {CHANNEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                  Severidade
                </label>
                <select
                  value={newsSeverity}
                  onChange={(e) => setNewsSeverity(e.target.value as WorldNewsSeverity)}
                  className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
                >
                  {SEVERITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Bairro (Opcional)
              </label>
              <select
                value={newsDistrictId}
                onChange={(e) => setNewsDistrictId(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 text-sm text-parchment"
              >
                <option value="">Toda Nocturna (Global)</option>
                {level3Districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Manchete / Título"
              placeholder="Ex: Caçada de Sangue declarada pelo Príncipe"
              value={newsHeadline}
              onChange={(e) => setNewsHeadline(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Texto do Boletim
              </label>
              <textarea
                rows={4}
                value={newsBody}
                onChange={(e) => setNewsBody(e.target.value)}
                placeholder="Descreva o decreto ou notícia..."
                required
                className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
              />
            </div>

            <Button
              type="submit"
              variant="blood"
              size="md"
              className="w-full"
              disabled={publishNewsMut.isPending}
            >
              <Megaphone className="h-4 w-4" />
              {publishNewsMut.isPending ? 'Publicando...' : 'Publicar no Mundo'}
            </Button>
          </form>
        </Card>

        <Card variant="default" className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
              Últimas Notícias & Ocorrências ({newsQuery.data?.length ?? 0})
            </h3>
          </div>

          {newsQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 text-parchment-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Carregando feed...
            </div>
          ) : (newsQuery.data ?? []).length === 0 ? (
            <p className="gm-readable text-sm text-parchment-muted py-4">
              Nenhuma notícia ativa no momento.
            </p>
          ) : (
            <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
              {(newsQuery.data ?? []).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-lead bg-obsidian p-4 flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={item.channel === 'SCHRECKNET' ? 'blood' : item.channel === 'TV_URGENT' ? 'gold' : 'muted'}>
                        {item.channel}
                      </Badge>
                      <Badge variant={item.severity === 'CRITICAL' ? 'blood' : 'active'}>
                        {item.severity}
                      </Badge>
                      {item.district?.name && <Badge variant="muted">{item.district.name}</Badge>}
                      {item.incidentCount > 1 && (
                        <Badge variant="gold">x{item.incidentCount} ocorrências</Badge>
                      )}
                      <span className="font-mono text-[11px] text-parchment-muted">
                        {item.sourceType === 'GM_MANUAL' ? 'Manual (GM)' : 'Automático'}
                      </span>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteNewsMut.mutate(item.id)}
                      title="Remover notícia"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-400" />
                    </Button>
                  </div>

                  <h4 className="font-serif text-sm font-bold text-parchment">
                    {item.headline}
                  </h4>
                  <p className="gm-readable text-xs text-parchment-warm">{item.body}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* 2. EDITOR DE REGRAS AUTOMÁTICAS */}
      <Card variant="gold" className="p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            Regras Automáticas do World Director ({rulesQuery.data?.length ?? 0})
          </h3>
          {editingRuleId && (
            <Button variant="outline" size="sm" onClick={resetRuleForm}>
              <Plus className="h-3.5 w-3.5" />
              Cancelar Edição (Nova Regra)
            </Button>
          )}
        </div>

        <form onSubmit={handleSaveRule} className="rounded-xl border border-lead bg-obsidian p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Nome da Regra"
              placeholder="Ex: Alerta Policial em Falha AFK"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Gatilho (Trigger Event)
              </label>
              <select
                value={ruleTrigger}
                onChange={(e) => setRuleTrigger(e.target.value)}
                className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 text-sm text-parchment"
              >
                {TRIGGER_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Canal & Severidade
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={ruleChannel}
                  onChange={(e) => setRuleChannel(e.target.value as WorldNewsChannel)}
                  className="w-full rounded-xl border border-lead bg-charcoal px-2.5 py-2.5 text-xs text-parchment"
                >
                  {CHANNEL_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.value}
                    </option>
                  ))}
                </select>
                <select
                  value={ruleSeverity}
                  onChange={(e) => setRuleSeverity(e.target.value as WorldNewsSeverity)}
                  className="w-full rounded-xl border border-lead bg-charcoal px-2.5 py-2.5 text-xs text-parchment"
                >
                  {SEVERITY_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.value}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Template de Manchete (suporta {{districtName}}, {{missionTitle}})"
              value={ruleHeadlineTpl}
              onChange={(e) => setRuleHeadlineTpl(e.target.value)}
            />
            <Input
              label="Template de Texto"
              value={ruleBodyTpl}
              onChange={(e) => setRuleBodyTpl(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <Input
              label="Heat Delta (+0..+3)"
              type="number"
              min={-2}
              max={5}
              value={String(ruleHeatDelta)}
              onChange={(e) => setRuleHeatDelta(Number(e.target.value))}
            />
            <Input
              label="Cooldown Mídia (min)"
              type="number"
              min={0}
              value={String(ruleCooldownMins)}
              onChange={(e) => setRuleCooldownMins(Number(e.target.value))}
            />
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Tag Aplicada
              </label>
              <select
                value={ruleTagCode}
                onChange={(e) => setRuleTagCode(e.target.value)}
                className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 text-sm text-parchment"
              >
                {TAG_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Duração Tag (min)"
              type="number"
              min={15}
              disabled={!ruleTagCode}
              value={String(ruleTagDuration)}
              onChange={(e) => setRuleTagDuration(Number(e.target.value))}
            />
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
                <input
                  type="checkbox"
                  checked={ruleIsActive}
                  onChange={(e) => setRuleIsActive(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                Regra Ativa
              </label>
            </div>
          </div>

          <Button
            type="submit"
            variant="gold"
            size="md"
            disabled={createRuleMut.isPending || updateRuleMut.isPending}
          >
            <Save className="h-4 w-4" />
            {editingRuleId ? 'Salvar Alterações da Regra' : 'Criar Nova Regra'}
          </Button>
        </form>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(rulesQuery.data ?? []).map((rule) => (
            <div
              key={rule.id}
              className="rounded-xl border border-lead bg-obsidian p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-sm font-bold text-parchment">{rule.name}</span>
                  <Badge variant={rule.isActive ? 'emerald' : 'muted'}>
                    {rule.isActive ? 'Ativa' : 'Inativa'}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <Badge variant="gold">{rule.triggerEvent}</Badge>
                  <Badge variant="muted">{rule.channel}</Badge>
                  {rule.heatDelta !== 0 && <Badge variant="blood">Heat {rule.heatDelta > 0 ? `+${rule.heatDelta}` : rule.heatDelta}</Badge>}
                  {rule.applyTagCode && <Badge variant="active">Tag: {rule.applyTagCode}</Badge>}
                  <span className="text-parchment-muted">Cooldown: {rule.cooldownMinutes}m</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => loadRuleIntoForm(rule)}>
                  Editar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateRuleMut.mutate({
                      id: rule.id,
                      payload: { isActive: !rule.isActive },
                    })
                  }
                >
                  {rule.isActive ? 'Desativar' : 'Ativar'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteRuleMut.mutate(rule.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 3. MONITOR DE CALOR DOS 48 BAIRROS */}
      <Card variant="default" className="p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
            <Snowflake className="h-4 w-4 text-sky-300" />
            Monitor de Calor dos Bairros ({filteredDistrictStates.length})
          </h3>
          <div className="w-full sm:w-72">
            <Input
              placeholder="Filtrar bairro..."
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDistrictStates.map((d) => (
            <div
              key={d.districtId}
              className="rounded-xl border border-lead bg-obsidian p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-bold text-parchment">
                  {d.districtName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant={d.heatLevel >= 3 ? 'blood' : d.heatLevel > 0 ? 'gold' : 'muted'}>
                    Heat {d.heatLevel}/5
                  </Badge>
                  {d.difficultyPenalty > 0 && (
                    <span className="font-mono text-xs text-amber-300">
                      +{d.difficultyPenalty} Dif.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={d.heatLevel <= 0 || updateDistrictMut.isPending}
                  onClick={() =>
                    updateDistrictMut.mutate({
                      districtId: d.districtId,
                      payload: { heatLevel: Math.max(0, d.heatLevel - 1) },
                    })
                  }
                >
                  -1
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={d.heatLevel === 0 || updateDistrictMut.isPending}
                  onClick={() =>
                    updateDistrictMut.mutate({
                      districtId: d.districtId,
                      payload: { heatLevel: 0 },
                    })
                  }
                >
                  Zerar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={d.heatLevel >= 5 || updateDistrictMut.isPending}
                  onClick={() =>
                    updateDistrictMut.mutate({
                      districtId: d.districtId,
                      payload: { heatLevel: Math.min(5, d.heatLevel + 1) },
                    })
                  }
                >
                  +1
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
