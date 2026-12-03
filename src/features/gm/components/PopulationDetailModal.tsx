import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  uploadGmImage,
  useDefinitionAttributesQuery,
  useDefinitionSkillsQuery,
  useDeletePopulationMutation,
  usePopulationDetailQuery,
  useUpdatePopulationMutation,
} from '@/features/gm/api/gmApi';
import { PopulationEditForm } from '@/features/gm/components/PopulationEditForm';
import { PopulationRelationshipsPanel } from '@/features/gm/components/PopulationRelationshipsPanel';
import {
  SPECIES_META,
  type CompendiumLocation,
  type UnifiedPopulationItem,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import {
  buildLocationHierarchy,
  extractNormalizedStats,
  formatCurrencyBRL,
  formatDots,
  formatScheduleLabel,
  formatStatusLabel,
} from '@/features/gm/utils/gmHelpers';
import { resolveMediaUrl } from '@/shared/lib/media';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface PopulationDetailModalProps {
  target: { species: WorldSpeciesType; id: string } | null;
  onClose: () => void;
  locations: CompendiumLocation[];
  allPopulationItems: UnifiedPopulationItem[];
  onSelectEntity: (species: WorldSpeciesType, id: string) => void;
}

const ATTR_GROUP_LABELS: Record<string, string> = {
  FISICO: 'Atributos Físicos',
  SOCIAL: 'Atributos Sociais',
  MENTAL: 'Atributos Mentais',
  OUTROS: 'Outros Atributos',
};

const SKILL_GROUP_LABELS: Record<string, string> = {
  TALENTOS: 'Talentos',
  PERICIAS: 'Perícias',
  CONHECIMENTOS: 'Conhecimentos',
  GERAIS: 'Perícias Gerais',
};

export function PopulationDetailModal({
  target,
  onClose,
  locations,
  allPopulationItems,
  onSelectEntity,
}: PopulationDetailModalProps) {
  const detailQuery = usePopulationDetailQuery(target?.species, target?.id);
  const attrsQuery = useDefinitionAttributesQuery();
  const skillsQuery = useDefinitionSkillsQuery();
  const updateMutation = useUpdatePopulationMutation();
  const deleteMutation = useDeletePopulationMutation();

  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showZeroSkills, setShowZeroSkills] = useState(false);
  const [copiedAppearance, setCopiedAppearance] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    setMode('view');
    setConfirmDelete(false);
    setFeedback(null);
    setCopiedAppearance(false);
  }, [target?.species, target?.id]);

  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const detail = detailQuery.data;
  const char = detail?.character ?? {};

  const normalizedStats = useMemo(() => {
    if (!detail) return { attributes: [], skills: [] };
    return extractNormalizedStats(detail, attrsQuery.data ?? [], skillsQuery.data ?? []);
  }, [detail, attrsQuery.data, skillsQuery.data]);

  const handleQuickPhotoUpload = async (file: File) => {
    if (!target) return;
    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const url = await uploadGmImage(file, 'characters');
      await updateMutation.mutateAsync({
        species: target.species,
        id: target.id,
        payload: { avatarUrl: url },
      });
      setFeedback({
        variant: 'success',
        message: 'Retrato atualizado e salvo na ficha!',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: extractApiError(err, 'Erro ao enviar foto do personagem.'),
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveEdit = (payload: Record<string, unknown>) => {
    if (!target) return;
    setFeedback(null);
    updateMutation.mutate(
      { species: target.species, id: target.id, payload },
      {
        onSuccess: () => {
          setMode('view');
          setFeedback({
            variant: 'success',
            message: 'Ficha atualizada com sucesso no banco de dados!',
          });
        },
        onError: (err) => {
          setFeedback({
            variant: 'error',
            message: extractApiError(err, 'Erro ao salvar alterações da ficha.'),
          });
        },
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!target) return;
    deleteMutation.mutate(
      { species: target.species, id: target.id },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (err) => {
          setFeedback({
            variant: 'error',
            message: extractApiError(err, 'Erro ao excluir personagem.'),
          });
        },
      },
    );
  };

  const handleCopyAppearance = async () => {
    const text = String(char.appearance ?? '').trim();
    if (!text || typeof navigator === 'undefined' || !navigator.clipboard) return;
    await navigator.clipboard.writeText(text);
    setCopiedAppearance(true);
    setTimeout(() => setCopiedAppearance(false), 2500);
  };

  const spMeta = target ? SPECIES_META[target.species] : null;
  const avatarSrc = resolveMediaUrl(char.avatarUrl);
  const currentLocLabel = hierarchy.getDistrictLabel(char.currentLocationId);
  const homeLocLabel = hierarchy.getDistrictLabel(char.homeLocationId);

  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      title={char.name ? String(char.name) : 'Carregando Ficha...'}
      description={
        spMeta
          ? `${spMeta.label} • ${char.title ?? char.concept ?? 'Habitante de Nocturna'}`
          : undefined
      }
      className="max-w-5xl"
      footer={
        <Button variant="outline" size="md" onClick={onClose}>
          Fechar Ficha
        </Button>
      }
    >
      {detailQuery.isLoading ? (
        <div className="py-12 flex items-center justify-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-gold-bright" />
          <span className="gm-readable text-parchment-warm">
            Carregando ficha completa, atributos e vínculos...
          </span>
        </div>
      ) : detailQuery.isError || !detail ? (
        <AlertBanner variant="error" title="Falha ao carregar ficha">
          {extractApiError(detailQuery.error, 'Não foi possível buscar esta ficha na API.')}
        </AlertBanner>
      ) : (
        <div className="space-y-6">
          {feedback && (
            <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
              {feedback.message}
            </AlertBanner>
          )}

          {/* Cabeçalho da Ficha */}
          <div className="rounded-xl border border-gold-antique/45 bg-obsidian/90 p-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0 flex-1">
              <div className="flex flex-col items-center gap-2 shrink-0">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={char.name}
                    className="h-28 w-28 rounded-2xl border border-gold-antique/60 object-cover bg-charcoal"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-lead bg-charcoal font-decorative text-3xl font-bold text-gold-bright">
                    {String(char.name ?? '?')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}

                <label className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/60 bg-gold-antique/15 px-3 py-1.5 font-serif text-[11px] font-bold uppercase tracking-wider text-gold-bright cursor-pointer hover:bg-gold-antique/25">
                  {uploadingPhoto ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Enviar Foto
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={uploadingPhoto}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleQuickPhotoUpload(f);
                    }}
                  />
                </label>
              </div>

              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {spMeta && <Badge variant={spMeta.badgeVariant}>{spMeta.label}</Badge>}
                  <Badge variant={char.isNpc ? 'muted' : 'gold'}>
                    {char.isNpc ? 'NPC' : 'Jogador'}
                  </Badge>
                  <Badge variant="gold">Tier {char.threatTier ?? 1}</Badge>
                  <Badge variant={char.status === 'ALIVE' ? 'active' : 'blood'}>
                    {formatStatusLabel(char.status)}
                  </Badge>
                  {Boolean(char.isProtected) && (
                    <Badge variant="gold">🛡️ Protegido Canônico</Badge>
                  )}
                  {char.activeSchedule && (
                    <Badge variant="muted">{formatScheduleLabel(char.activeSchedule)}</Badge>
                  )}
                </div>

                {char.concept && (
                  <p className="gm-readable text-sm font-semibold text-parchment-warm">
                    {char.concept}
                  </p>
                )}

                <div className="space-y-1 text-xs text-parchment-muted">
                  <p className="flex items-center gap-1.5 text-gold-bright font-semibold">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    Bairro Atual: {currentLocLabel}
                  </p>
                  {char.homeLocationId && char.homeLocationId !== char.currentLocationId && (
                    <p>Origem / Refúgio: {homeLocLabel}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Button
                variant={mode === 'edit' ? 'outline' : 'gold'}
                size="sm"
                onClick={() => setMode((m) => (m === 'view' ? 'edit' : 'view'))}
              >
                <Edit3 className="h-3.5 w-3.5" />
                {mode === 'edit' ? 'Voltar à Leitura' : 'Editar Ficha'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmDelete((prev) => !prev)}
              >
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
                Excluir
              </Button>
            </div>
          </div>

          {confirmDelete && (
            <AlertBanner variant="error" title="Confirmar exclusão permanente">
              <p className="mb-3">
                Tem certeza que deseja excluir <strong>{char.name}</strong> e todos os seus vínculos
                sociais?
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="blood"
                  size="sm"
                  onClick={handleConfirmDelete}
                  disabled={deleteMutation.isPending}
                >
                  Confirmar Exclusão
                </Button>
                <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>
                  Cancelar
                </Button>
              </div>
            </AlertBanner>
          )}

          {mode === 'edit' ? (
            <PopulationEditForm
              detail={detail}
              locations={locations}
              isSaving={updateMutation.isPending}
              onCancel={() => setMode('view')}
              onSave={handleSaveEdit}
            />
          ) : (
            <div className="space-y-6">
              {/* Vitais e Dados da Espécie */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-xl border border-lead bg-obsidian px-3.5 py-2.5">
                  <span className="text-parchment-muted block">Vitalidade</span>
                  <span className="font-serif text-base font-bold text-parchment">
                    {char.healthMax ?? 0} pontos
                  </span>
                </div>
                <div className="rounded-xl border border-lead bg-obsidian px-3.5 py-2.5">
                  <span className="text-parchment-muted block">Força de Vontade</span>
                  <span className="font-serif text-base font-bold text-parchment">
                    {char.willpowerMax ?? 0} pontos
                  </span>
                </div>
                <div className="rounded-xl border border-lead bg-obsidian px-3.5 py-2.5">
                  <span className="text-parchment-muted block">Saldo</span>
                  <span className="font-serif text-base font-bold text-emerald-300">
                    {formatCurrencyBRL(char.money)}
                  </span>
                </div>
                <div className="rounded-xl border border-lead bg-obsidian px-3.5 py-2.5">
                  <span className="text-parchment-muted block">Experiência</span>
                  <span className="font-serif text-base font-bold text-gold-bright">
                    {char.experienceTotal ?? 0} XP
                  </span>
                </div>
              </div>

              {/* Bloco específico por espécie */}
              <div className="rounded-xl border border-lead bg-obsidian/90 p-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                {detail.species === 'VAMPIRE' && (
                  <>
                    <div>
                      <span className="text-xs text-parchment-muted block">Clã</span>
                      <strong className="text-gold-bright">
                        {char.DefinitionClan?.name ?? 'Caitiff'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">Geração & Senhor</span>
                      <strong className="text-parchment">
                        {char.generation}ª Ger. {char.sire ? `• Sire: ${char.sire}` : ''}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">
                        Fome / Humanidade / Potência
                      </span>
                      <strong className="text-parchment">
                        Fome {char.hunger} • Hum. {char.humanity} • BP{' '}
                        {char.DefinitionBloodPotency?.level ?? 1}
                      </strong>
                    </div>
                    {char.distinguishingFeatures && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <span className="text-xs text-parchment-muted block">
                          Ponto de Referência / Papel
                        </span>
                        <span className="text-parchment-warm">{char.distinguishingFeatures}</span>
                      </div>
                    )}
                  </>
                )}

                {detail.species === 'HUMAN' && (
                  <>
                    <div>
                      <span className="text-xs text-parchment-muted block">Ocupação</span>
                      <strong className="text-gold-bright">{char.occupation ?? 'Mortal'}</strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">
                        Riqueza / Consciência
                      </span>
                      <strong className="text-parchment">
                        Nível {char.wealthTier} • {char.supernaturalAwareness}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">
                        Carniçal & Ressonância
                      </span>
                      <strong className="text-parchment">
                        {char.isGhoul
                          ? `Carniçal de ${char.domitorVampire?.name ?? 'Vampiro'}`
                          : 'Humano Comum'}{' '}
                        {char.resonance?.name ? `• ${char.resonance.name}` : ''}
                      </strong>
                    </div>
                  </>
                )}

                {detail.species === 'HUNTER' && (
                  <>
                    <div>
                      <span className="text-xs text-parchment-muted block">Credo (H5)</span>
                      <strong className="text-gold-bright">
                        {char.creed?.name ?? 'Independente'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">Célula & Impulso</span>
                      <strong className="text-parchment">
                        {char.cellName ?? 'Sem célula'} • {char.drive}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">Desespero / Perigo</span>
                      <strong className="text-parchment">
                        Desespero {char.desperation} • Perigo {char.danger}
                      </strong>
                    </div>
                  </>
                )}

                {detail.species === 'WEREWOLF' && (
                  <>
                    <div>
                      <span className="text-xs text-parchment-muted block">Tribo & Augúrio</span>
                      <strong className="text-emerald-300">
                        {char.tribe?.name ?? '—'} • {char.auspice?.name ?? '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">Matilha & Forma</span>
                      <strong className="text-parchment">
                        {char.packName ?? 'Sem matilha'} ({char.currentForm})
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">Fúria & Renome</span>
                      <strong className="text-parchment">
                        Fúria {char.rage} • G:{char.renownGlory} H:{char.renownHonor} S:
                        {char.renownWisdom}
                      </strong>
                    </div>
                  </>
                )}

                {detail.species === 'MAGE' && (
                  <>
                    <div>
                      <span className="text-xs text-parchment-muted block">
                        Tradição / Convenção
                      </span>
                      <strong className="text-purple-300">
                        {char.tradition?.name ?? 'Desperto'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">Cabala & Essência</span>
                      <strong className="text-parchment">
                        {char.cabalName ?? 'Solitário'} • {char.essence}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-parchment-muted block">
                        Arete / Quintessência / Paradoxo
                      </span>
                      <strong className="text-parchment">
                        Arete {char.arete} • Quint. {char.quintessence} • Parad. {char.paradox}
                      </strong>
                    </div>
                  </>
                )}
              </div>

              {/* História e Aparência */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <section className="rounded-xl border border-lead bg-obsidian/90 p-5 space-y-2">
                  <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                    História & Ganchos de Quest
                  </h3>
                  <p className="gm-readable font-lore text-sm text-parchment leading-relaxed whitespace-pre-line">
                    {char.history || 'Sem história registrada.'}
                  </p>
                </section>

                <section className="rounded-xl border border-lead bg-obsidian/90 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                      Aparência (Para Gerar Retrato)
                    </h3>
                    {char.appearance && (
                      <Button variant="outline" size="sm" onClick={() => void handleCopyAppearance()}>
                        {copiedAppearance ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedAppearance ? 'Copiado!' : 'Copiar Descrição'}
                      </Button>
                    )}
                  </div>
                  <p className="gm-readable font-lore text-sm text-parchment-warm leading-relaxed whitespace-pre-line">
                    {char.appearance || 'Sem descrição visual registrada.'}
                  </p>
                </section>
              </div>

              {/* Atributos */}
              <section className="rounded-xl border border-lead bg-obsidian/90 p-5 space-y-4">
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                  Atributos ({normalizedStats.attributes.length})
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {['FISICO', 'SOCIAL', 'MENTAL', 'OUTROS'].map((groupKey) => {
                    const groupItems = normalizedStats.attributes.filter(
                      (a) => a.group === groupKey,
                    );
                    if (groupItems.length === 0) return null;
                    return (
                      <div key={groupKey} className="space-y-2">
                        <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-parchment-muted">
                          {ATTR_GROUP_LABELS[groupKey] ?? groupKey}
                        </h4>
                        <div className="space-y-1.5">
                          {groupItems.map((attr) => (
                            <div
                              key={attr.definitionId || attr.name}
                              className="flex items-center justify-between rounded-lg border border-lead/70 bg-charcoal px-3 py-1.5 text-sm"
                            >
                              <span className="text-parchment">{attr.name}</span>
                              <span className="font-mono text-gold-bright tracking-widest">
                                {formatDots(attr.value)} ({attr.value})
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Perícias */}
              <section className="rounded-xl border border-lead bg-obsidian/90 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                    Perícias
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowZeroSkills((p) => !p)}
                  >
                    {showZeroSkills ? 'Ocultar Perícias Zeradas' : 'Mostrar Todas as Perícias'}
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {['TALENTOS', 'PERICIAS', 'CONHECIMENTOS', 'GERAIS'].map((groupKey) => {
                    const groupItems = normalizedStats.skills.filter(
                      (s) => s.group === groupKey && (showZeroSkills || s.value > 0),
                    );
                    if (groupItems.length === 0) return null;
                    return (
                      <div key={groupKey} className="space-y-2">
                        <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-parchment-muted">
                          {SKILL_GROUP_LABELS[groupKey] ?? groupKey}
                        </h4>
                        <div className="space-y-1.5">
                          {groupItems.map((sk) => (
                            <div
                              key={sk.definitionId || sk.name}
                              className="flex items-center justify-between rounded-lg border border-lead/70 bg-charcoal px-3 py-1.5 text-sm"
                            >
                              <span className="text-parchment">{sk.name}</span>
                              <span className="font-mono text-gold-bright tracking-widest">
                                {formatDots(sk.value)} ({sk.value})
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Poderes da Espécie */}
              <section className="rounded-xl border border-lead bg-obsidian/90 p-5 space-y-3">
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Poderes, Disciplinas & Dons
                </h3>

                {detail.species === 'VAMPIRE' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {((char.CharacterVampireDisciplines ?? []) as Array<Record<string, any>>)
                        .filter((d) => Number(d.value ?? 0) > 0)
                        .map((d) => (
                          <Badge key={d.definitionDisciplineId} variant="blood">
                            {d.DefinitionDiscipline?.name ?? 'Disciplina'}:{' '}
                            {formatDots(d.value)} ({d.value})
                          </Badge>
                        ))}
                    </div>
                    {((char.CharacterVampirePowers ?? []) as Array<Record<string, any>>).length >
                      0 && (
                      <div className="flex flex-wrap gap-2">
                        {(char.CharacterVampirePowers as Array<Record<string, any>>).map((p) => (
                          <Badge key={p.definitionDisciplinePowerId} variant="muted">
                            {p.DefinitionDisciplinePower?.name} (Nível{' '}
                            {p.DefinitionDisciplinePower?.level})
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {detail.species === 'HUNTER' && (
                  <div className="flex flex-wrap gap-2">
                    {((char.edges ?? []) as Array<Record<string, any>>).map((e) => (
                      <Badge key={e.id || e.definitionHunterEdgeId} variant="gold">
                        {e.definitionEdge?.name ?? 'Trunfo'}
                      </Badge>
                    ))}
                  </div>
                )}

                {detail.species === 'WEREWOLF' && (
                  <div className="flex flex-wrap gap-2">
                    {((char.gifts ?? []) as Array<Record<string, any>>).map((g) => (
                      <Badge key={g.id || g.definitionWerewolfGiftId} variant="emerald">
                        Dom: {g.definitionGift?.name ?? 'Dom'}
                      </Badge>
                    ))}
                    {((char.rites ?? []) as Array<Record<string, any>>).map((r) => (
                      <Badge key={r.id || r.definitionWerewolfRiteId} variant="muted">
                        Rito: {r.definitionRite?.name ?? 'Rito'}
                      </Badge>
                    ))}
                  </div>
                )}

                {detail.species === 'MAGE' && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {((char.spheres ?? []) as Array<Record<string, any>>).map((s) => (
                        <Badge key={s.id || s.definitionMageSphereId} variant="active">
                          {s.definitionSphere?.name ?? 'Esfera'}: {formatDots(s.value)} ({s.value})
                        </Badge>
                      ))}
                    </div>
                    {((char.rotes ?? []) as Array<Record<string, any>>).length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {(char.rotes as Array<Record<string, any>>).map((r) => (
                          <Badge key={r.id || r.definitionMageRoteId} variant="muted">
                            Rotina: {r.definitionRote?.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {detail.species === 'HUMAN' && (
                  <p className="text-sm text-parchment-muted">
                    {char.isGhoul
                      ? `Humano Carniçal — disciplina herdada: ${char.ghoulDiscipline?.name ?? 'Potência'}`
                      : 'Humano mortal sem poderes sobrenaturais.'}
                  </p>
                )}
              </section>

              {/* Vínculos Sociais */}
              <PopulationRelationshipsPanel
                entitySpecies={detail.species}
                entityId={target!.id}
                entityName={String(char.name ?? 'Personagem')}
                relationships={detail.relationships ?? []}
                allPopulationItems={allPopulationItems}
                onSelectEntity={onSelectEntity}
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
