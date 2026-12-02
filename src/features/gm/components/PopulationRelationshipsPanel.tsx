import { useMemo, useState } from 'react';
import { ArrowRight, Link2, Plus, Search, Trash2 } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useCreateRelationshipMutation,
  useDeleteRelationshipMutation,
} from '@/features/gm/api/gmApi';
import {
  RELATION_LABELS,
  RELATION_TYPES,
  SPECIES_META,
  type EnrichedWorldRelationship,
  type UnifiedPopulationItem,
  type WorldRelationType,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';

export interface PopulationRelationshipsPanelProps {
  entitySpecies: WorldSpeciesType;
  entityId: string;
  entityName: string;
  relationships: EnrichedWorldRelationship[];
  allPopulationItems: UnifiedPopulationItem[];
  onSelectEntity: (species: WorldSpeciesType, id: string) => void;
}

export function PopulationRelationshipsPanel({
  entitySpecies,
  entityId,
  entityName,
  relationships,
  allPopulationItems,
  onSelectEntity,
}: PopulationRelationshipsPanelProps) {
  const createRelMutation = useCreateRelationshipMutation();
  const deleteRelMutation = useDeleteRelationshipMutation();

  const [showAddForm, setShowAddForm] = useState(false);
  const [targetSearch, setTargetSearch] = useState('');
  const [selectedTargetKey, setSelectedTargetKey] = useState('');
  const [relationType, setRelationType] = useState<WorldRelationType>('CONTACT');
  const [affinity, setAffinity] = useState<number>(1);
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const populationMap = useMemo(() => {
    const map = new Map<string, UnifiedPopulationItem>();
    for (const item of allPopulationItems) {
      map.set(`${item.species}:${item.id}`, item);
    }
    return map;
  }, [allPopulationItems]);

  const candidateTargets = useMemo(() => {
    const q = targetSearch.trim().toLowerCase();
    return allPopulationItems
      .filter((item) => {
        if (item.species === entitySpecies && item.id === entityId) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.faction ?? '').toLowerCase().includes(q)
        );
      })
      .slice(0, 60);
  }, [allPopulationItems, entitySpecies, entityId, targetSearch]);

  const effectiveTargetKey =
    selectedTargetKey ||
    (candidateTargets[0] ? `${candidateTargets[0].species}:${candidateTargets[0].id}` : '');

  const handleCreate = () => {
    if (!effectiveTargetKey) {
      setErrorMsg('Selecione um personagem alvo para o vínculo.');
      return;
    }
    const [targetSpecies, targetId] = effectiveTargetKey.split(':') as [
      WorldSpeciesType,
      string,
    ];
    setErrorMsg(null);
    createRelMutation.mutate(
      {
        sourceType: entitySpecies,
        sourceId: entityId,
        targetType: targetSpecies,
        targetId,
        relationType,
        affinity: Number(affinity) || 0,
        notesJson: note.trim() ? { note: note.trim() } : null,
      },
      {
        onSuccess: () => {
          setNote('');
          setShowAddForm(false);
        },
        onError: (err) => {
          setErrorMsg(extractApiError(err, 'Não foi possível criar o vínculo.'));
        },
      },
    );
  };

  const handleDelete = (relId: string) => {
    setErrorMsg(null);
    deleteRelMutation.mutate(
      { relationshipId: relId, species: entitySpecies, entityId },
      {
        onError: (err) => {
          setErrorMsg(extractApiError(err, 'Erro ao excluir vínculo.'));
        },
      },
    );
  };

  return (
    <section className="space-y-4 rounded-xl border border-lead bg-obsidian/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
          <Link2 className="h-4 w-4" />
          Vínculos Sociais ({relationships.length})
        </h3>
        <Button
          variant="gold"
          size="sm"
          onClick={() => setShowAddForm((prev) => !prev)}
        >
          <Plus className="h-3.5 w-3.5" />
          {showAddForm ? 'Fechar Formulário' : 'Novo Vínculo'}
        </Button>
      </div>

      {errorMsg && (
        <AlertBanner variant="error" onDismiss={() => setErrorMsg(null)}>
          {errorMsg}
        </AlertBanner>
      )}

      {showAddForm && (
        <div className="rounded-xl border border-gold-antique/45 bg-charcoal p-4 space-y-3">
          <p className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
            Conectar {entityName} com outro habitante
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Buscar Alvo"
              placeholder="Digite nome ou clã/facção..."
              value={targetSearch}
              onChange={(e) => {
                setTargetSearch(e.target.value);
                setSelectedTargetKey('');
              }}
              leftIcon={<Search className="h-4 w-4" />}
            />

            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Personagem Alvo
              </label>
              <select
                value={effectiveTargetKey}
                onChange={(e) => setSelectedTargetKey(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
              >
                {candidateTargets.length === 0 ? (
                  <option value="">Nenhum resultado</option>
                ) : (
                  candidateTargets.map((cand) => (
                    <option key={`${cand.species}:${cand.id}`} value={`${cand.species}:${cand.id}`}>
                      [{SPECIES_META[cand.species].label}] {cand.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Tipo de Vínculo
              </label>
              <select
                value={relationType}
                onChange={(e) => setRelationType(e.target.value as WorldRelationType)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
              >
                {RELATION_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {RELATION_LABELS[rt]}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Afinidade (-5 a +5)"
              type="number"
              min={-5}
              max={5}
              value={String(affinity)}
              onChange={(e) => setAffinity(Number(e.target.value))}
            />

            <Input
              label="Observação da Trama"
              placeholder="Ex: Paga propina na delegacia"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button
              variant="blood"
              size="sm"
              onClick={handleCreate}
              disabled={createRelMutation.isPending || !effectiveTargetKey}
            >
              Salvar Vínculo
            </Button>
          </div>
        </div>
      )}

      {relationships.length === 0 ? (
        <p className="gm-readable text-sm text-parchment-muted">
          Nenhum vínculo registrado ainda para este personagem.
        </p>
      ) : (
        <div className="space-y-2.5">
          {relationships.map((rel) => {
            const isSourceSelf =
              rel.sourceType === entitySpecies && rel.sourceId === entityId;
            const otherSpecies = isSourceSelf ? rel.targetType : rel.sourceType;
            const otherId = isSourceSelf ? rel.targetId : rel.sourceId;
            const fallbackOther = populationMap.get(`${otherSpecies}:${otherId}`);
            const otherName =
              (isSourceSelf ? rel.targetName : rel.sourceName) ??
              fallbackOther?.name ??
              otherId;
            const otherMeta = SPECIES_META[otherSpecies];
            const relNote =
              rel.notesJson && typeof rel.notesJson === 'object' && 'note' in rel.notesJson
                ? String((rel.notesJson as { note?: string }).note ?? '')
                : '';

            return (
              <div
                key={rel.id}
                className="rounded-xl border border-lead bg-charcoal p-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="gold">
                      {RELATION_LABELS[rel.relationType] ?? rel.relationType}
                    </Badge>
                    <Badge variant={otherMeta.badgeVariant}>{otherMeta.label}</Badge>
                    <Badge variant={rel.affinity >= 0 ? 'emerald' : 'blood'}>
                      Afinidade: {rel.affinity >= 0 ? `+${rel.affinity}` : rel.affinity}
                    </Badge>
                    <span className="text-xs text-parchment-muted">
                      ({isSourceSelf ? 'Origem → Alvo' : 'Alvo ← Origem'})
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectEntity(otherSpecies, otherId)}
                    className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-gold-bright hover:underline cursor-pointer"
                  >
                    {otherName}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  {relNote && (
                    <p className="gm-readable text-xs text-parchment-warm">{relNote}</p>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(rel.id)}
                  disabled={deleteRelMutation.isPending}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  Remover
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
