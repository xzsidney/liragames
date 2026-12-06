import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  Search,
  Swords,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { uploadGmImage } from '@/features/gm/api/gmApi';
import {
  SPECIES_LIST,
  SPECIES_META,
  type CombatEnemySeedRef,
  type CombatTriggerMode,
  type CompendiumLocation,
  type UnifiedPopulationItem,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import { buildLocationHierarchy } from '@/features/gm/utils/gmHelpers';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';

export interface CombatEncounterEditorProps {
  triggerCombatOn: CombatTriggerMode;
  onTriggerCombatOnChange: (value: CombatTriggerMode) => void;
  enemies: CombatEnemySeedRef[];
  onEnemiesChange: (next: CombatEnemySeedRef[]) => void;
  arenaBackdropUrl: string;
  onArenaBackdropUrlChange: (url: string) => void;
  populationItems: UnifiedPopulationItem[];
  locations: CompendiumLocation[];
  backdropPlaceholder?: string;
}

function normalizeSearch(value: string | null | undefined): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function CombatEncounterEditor({
  triggerCombatOn,
  onTriggerCombatOnChange,
  enemies,
  onEnemiesChange,
  arenaBackdropUrl,
  onArenaBackdropUrlChange,
  populationItems,
  locations,
  backdropPlaceholder = '/uploads/arenas/... (senão usa o fundo do bairro)',
}: CombatEncounterEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<WorldSpeciesType | 'ALL'>('ALL');
  const [districtFilter, setDistrictFilter] = useState('');
  const [uploadingBackdrop, setUploadingBackdrop] = useState(false);

  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const populationById = useMemo(() => {
    const map = new Map<string, UnifiedPopulationItem>();
    for (const item of populationItems) {
      map.set(item.id, item);
    }
    return map;
  }, [populationItems]);

  const addedIds = useMemo(() => new Set(enemies.map((e) => e.id)), [enemies]);

  const filteredNpcs = useMemo(() => {
    const q = normalizeSearch(searchTerm);
    return populationItems
      .filter((npc) => npc.status !== 'DEAD')
      .filter((npc) => (speciesFilter === 'ALL' ? true : npc.species === speciesFilter))
      .filter((npc) => {
        if (!districtFilter) return true;
        return (
          npc.currentLocationId === districtFilter || npc.homeLocationId === districtFilter
        );
      })
      .filter((npc) => {
        if (!q) return true;
        const locId = npc.currentLocationId || npc.homeLocationId;
        const districtLabel = locId ? hierarchy.getDistrictLabel(locId) : '';
        const haystack = normalizeSearch(
          [npc.name, npc.title, npc.concept, npc.faction, districtLabel].filter(Boolean).join(' '),
        );
        return haystack.includes(q);
      })
      .slice(0, 40);
  }, [populationItems, speciesFilter, districtFilter, searchTerm, hierarchy]);

  const handleAddNpc = (npc: UnifiedPopulationItem) => {
    if (addedIds.has(npc.id)) return;
    const entry: CombatEnemySeedRef = {
      id: npc.id,
      name: npc.name,
      species: npc.species,
      epithet: npc.title || npc.concept || undefined,
      clan: npc.species === 'VAMPIRE' && npc.faction ? npc.faction : undefined,
      threatTier: npc.threatTier,
      combatSpriteUrl: npc.combatSpriteUrl || null,
      spriteUrl: npc.combatSpriteUrl || null,
    };
    onEnemiesChange([...enemies, entry]);
    if (triggerCombatOn === 'NONE') {
      onTriggerCombatOnChange('ALWAYS');
    }
  };

  const handleRemoveEnemy = (index: number) => {
    onEnemiesChange(enemies.filter((_, idx) => idx !== index));
  };

  return (
    <div className="rounded-xl border border-red-900/45 bg-charcoal/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-red-400" />
          <h5 className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
            Arena Tática V5 (Combate)
          </h5>
        </div>
        {triggerCombatOn !== 'NONE' && (
          <Badge variant="blood">
            {triggerCombatOn === 'ALWAYS' ? 'Combate Obrigatório' : 'Combate em Falha'}
          </Badge>
        )}
      </div>

      {/* Gatilho de Combate + Fundo da Arena */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Disparar Combate (triggerCombatOn)
          </label>
          <select
            value={triggerCombatOn}
            onChange={(e) => onTriggerCombatOnChange(e.target.value as CombatTriggerMode)}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-2.5 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          >
            <option value="NONE">NONE — Sem combate automático</option>
            <option value="ALWAYS">ALWAYS — Sempre iniciar combate</option>
            <option value="ON_FAILURE">ON_FAILURE — Iniciar combate se falhar no teste</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Fundo da Arena (arenaBackdropUrl)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={arenaBackdropUrl}
              onChange={(e) => onArenaBackdropUrlChange(e.target.value)}
              placeholder={backdropPlaceholder}
              className="flex-1 min-w-0 rounded-xl border border-lead bg-obsidian px-3 py-2 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            />
            <label className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-gold-antique/60 bg-gold-antique/15 px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright cursor-pointer hover:bg-gold-antique/25">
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
                    onArenaBackdropUrlChange(url);
                  } finally {
                    setUploadingBackdrop(false);
                  }
                }}
              />
            </label>
          </div>
          {arenaBackdropUrl.trim() && (
            <div className="mt-1.5 flex items-center gap-2">
              <img
                src={arenaBackdropUrl}
                alt="Preview do fundo da arena"
                className="h-10 w-16 rounded-md border border-lead object-cover"
              />
              <span className="text-[11px] text-parchment-muted truncate">
                {arenaBackdropUrl}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Lista de Inimigos Selecionados */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Inimigos na Arena ({enemies.length})
          </span>
          <Button
            type="button"
            variant={pickerOpen ? 'outline' : 'gold'}
            size="sm"
            onClick={() => setPickerOpen((prev) => !prev)}
          >
            {pickerOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {pickerOpen ? 'Fechar Seletor' : '+ Adicionar NPC da População'}
          </Button>
        </div>

        {enemies.length === 0 ? (
          <p className="rounded-lg border border-dashed border-lead bg-obsidian/60 px-3 py-2.5 text-xs text-parchment-muted">
            Nenhum inimigo selecionado. Use &ldquo;+ Adicionar NPC da População&rdquo; para
            escolher NPCs reais do mundo (atributos e perícias serão carregados direto do MySQL).
          </p>
        ) : (
          <div className="space-y-2">
            {enemies.map((enemy, idx) => {
              const dbNpc = populationById.get(enemy.id);
              const speciesKey = (dbNpc?.species || enemy.species || 'VAMPIRE') as WorldSpeciesType;
              const speciesMeta = SPECIES_META[speciesKey];
              const threatTier = dbNpc?.threatTier ?? enemy.threatTier ?? enemy.level ?? 1;
              const sprite =
                dbNpc?.combatSpriteUrl || enemy.combatSpriteUrl || enemy.spriteUrl || null;
              const subLabel =
                enemy.epithet || dbNpc?.title || dbNpc?.concept || enemy.clan || dbNpc?.faction;

              return (
                <div
                  key={`${enemy.id}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-lead bg-obsidian px-3 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {sprite ? (
                      <img
                        src={sprite}
                        alt={enemy.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-gold-antique/50 bg-charcoal object-contain"
                      />
                    ) : (
                      <div
                        title="Sem combatSpriteUrl cadastrado"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-950/30 text-amber-300"
                      >
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-serif text-sm font-bold text-parchment truncate">
                          {dbNpc?.name || enemy.name}
                        </span>
                        {speciesMeta ? (
                          <Badge variant={speciesMeta.badgeVariant}>{speciesMeta.label}</Badge>
                        ) : (
                          enemy.species && <Badge variant="muted">{enemy.species}</Badge>
                        )}
                        <Badge variant="gold">Tier {threatTier}</Badge>
                        {!sprite && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            <AlertTriangle className="h-3 w-3" />
                            Sem sprite
                          </span>
                        )}
                        {!dbNpc && (
                          <Badge variant="muted">Inline</Badge>
                        )}
                      </div>
                      {subLabel && (
                        <p className="text-xs text-parchment-muted truncate">{subLabel}</p>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveEnemy(idx)}
                    title="Remover da lista"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {/* Seletor Pesquisável da População */}
        {pickerOpen && (
          <div className="rounded-xl border border-gold-antique/50 bg-obsidian p-3 space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-parchment-muted" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar nome, conceito, clã..."
                  className="w-full rounded-lg border border-lead bg-charcoal pl-8 pr-3 py-2 text-xs text-parchment focus:border-gold-antique focus:outline-none"
                />
              </div>

              <select
                value={speciesFilter}
                onChange={(e) => setSpeciesFilter(e.target.value as WorldSpeciesType | 'ALL')}
                className="rounded-lg border border-lead bg-charcoal px-2.5 py-2 text-xs text-parchment focus:border-gold-antique focus:outline-none"
              >
                <option value="ALL">Todas as Espécies</option>
                {SPECIES_LIST.map((sp) => (
                  <option key={sp} value={sp}>
                    {SPECIES_META[sp].label}
                  </option>
                ))}
              </select>

              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="rounded-lg border border-lead bg-charcoal px-2.5 py-2 text-xs text-parchment focus:border-gold-antique focus:outline-none"
              >
                <option value="">Todos os Bairros</option>
                {hierarchy.districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {hierarchy.getDistrictLabel(d.id)}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {filteredNpcs.length === 0 ? (
                <p className="py-4 text-center text-xs text-parchment-muted">
                  Nenhum NPC vivo encontrado com esses filtros.
                </p>
              ) : (
                filteredNpcs.map((npc) => {
                  const meta = SPECIES_META[npc.species];
                  const locId = npc.currentLocationId || npc.homeLocationId;
                  const districtName = locId ? hierarchy.getDistrictLabel(locId) : null;
                  const alreadyAdded = addedIds.has(npc.id);
                  const previewImg = npc.combatSpriteUrl || npc.avatarUrl;

                  return (
                    <button
                      key={npc.id}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAddNpc(npc)}
                      className="w-full flex items-center justify-between gap-2 rounded-lg border border-lead bg-charcoal/80 px-3 py-2 text-left transition-colors hover:border-gold-antique/70 hover:bg-charcoal disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {previewImg ? (
                          <img
                            src={previewImg}
                            alt={npc.name}
                            className="h-8 w-8 shrink-0 rounded-md border border-lead object-cover bg-obsidian"
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-lead bg-obsidian text-[10px] font-bold text-parchment-muted">
                            {npc.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-serif text-xs font-bold text-parchment truncate">
                              {npc.name}
                            </span>
                            <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                            <Badge variant="gold">Tier {npc.threatTier}</Badge>
                            {npc.combatSpriteUrl ? (
                              <span className="text-[10px] font-semibold text-emerald-400">
                                Sprite OK
                              </span>
                            ) : (
                              <span className="text-[10px] text-amber-300/80">Sem sprite</span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-parchment-muted">
                            {(npc.title || npc.concept) && (
                              <span className="truncate">{npc.title || npc.concept}</span>
                            )}
                            {districtName && (
                              <span className="inline-flex items-center gap-0.5 text-gold-bright/80">
                                <MapPin className="h-2.5 w-2.5" />
                                {districtName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="shrink-0 font-serif text-[11px] font-bold uppercase tracking-wider text-gold-bright">
                        {alreadyAdded ? 'Adicionado' : '+ Add'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
