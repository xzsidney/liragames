import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Columns,
  Eye,
  LayoutGrid,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  SCHEDULE_OPTIONS,
  SPECIES_LIST,
  SPECIES_META,
  STATUS_OPTIONS,
  type CompendiumLocation,
  type UnifiedPopulationItem,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import {
  buildLocationHierarchy,
  formatScheduleLabel,
  formatStatusLabel,
} from '@/features/gm/utils/gmHelpers';
import { cn } from '@/shared/lib/cn';
import { resolveMediaUrl } from '@/shared/lib/media';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface PopulationTabProps {
  items: UnifiedPopulationItem[];
  counts: Record<WorldSpeciesType, number>;
  isLoading: boolean;
  locations: CompendiumLocation[];
  speciesFilter: WorldSpeciesType | 'ALL';
  onSpeciesFilterChange: (species: WorldSpeciesType | 'ALL') => void;
  onSelectEntity: (species: WorldSpeciesType, id: string) => void;
  onOpenCreate: (defaultDistrictId?: string) => void;
}

const PAGE_SIZE = 15;

export function PopulationTab({
  items,
  counts,
  isLoading,
  locations,
  speciesFilter,
  onSpeciesFilterChange,
  onSelectEntity,
  onOpenCreate,
}: PopulationTabProps) {
  const [search, setSearch] = useState('');
  const [zoneId, setZoneId] = useState<string>('ALL');
  const [districtId, setDistrictId] = useState<string>('ALL');
  const [npcTypeFilter, setNpcTypeFilter] = useState<'ALL' | 'NPC' | 'PLAYER'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [scheduleFilter, setScheduleFilter] = useState<string>('ALL');
  const [columns, setColumns] = useState<1 | 2>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const districtsForZone = useMemo(() => {
    if (zoneId === 'ALL') return hierarchy.districts;
    return hierarchy.districts.filter((d) => d.parentId === zoneId);
  }, [hierarchy.districts, zoneId]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (speciesFilter !== 'ALL' && item.species !== speciesFilter) return false;
      if (npcTypeFilter === 'NPC' && !item.isNpc) return false;
      if (npcTypeFilter === 'PLAYER' && item.isNpc) return false;
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (scheduleFilter !== 'ALL' && item.activeSchedule !== scheduleFilter) return false;
      if (districtId !== 'ALL' && item.currentLocationId !== districtId) return false;
      if (zoneId !== 'ALL' && districtId === 'ALL') {
        const itemZoneId = hierarchy.getZoneIdForDistrict(item.currentLocationId);
        if (itemZoneId !== zoneId) return false;
      }
      if (q) {
        const locLabel = hierarchy.getDistrictLabel(item.currentLocationId).toLowerCase();
        const hay = [
          item.name,
          item.title ?? '',
          item.concept ?? '',
          item.faction ?? '',
          locLabel,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    items,
    speciesFilter,
    npcTypeFilter,
    statusFilter,
    scheduleFilter,
    districtId,
    zoneId,
    search,
    hierarchy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const handleZoneChange = (nextZone: string) => {
    setZoneId(nextZone);
    setDistrictId('ALL');
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    onSpeciesFilterChange('ALL');
    setSearch('');
    setZoneId('ALL');
    setDistrictId('ALL');
    setNpcTypeFilter('ALL');
    setStatusFilter('ALL');
    setScheduleFilter('ALL');
    setCurrentPage(1);
  };

  const totalCount =
    counts.VAMPIRE + counts.HUMAN + counts.HUNTER + counts.WEREWOLF + counts.MAGE;

  return (
    <div className="space-y-6">
      {/* Barra de Filtros */}
      <Card variant="gold" className="p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-decorative text-xl font-bold text-gold-bright">
              Fichas da População de Nocturna
            </h2>
            <p className="mt-1 gm-readable text-sm text-parchment-warm">
              Filtre por espécie, zona ou bairro e clique em qualquer ficha para ler, editar, criar
              vínculos ou subir foto.
            </p>
          </div>
          <Button
            variant="blood"
            size="md"
            onClick={() => onOpenCreate(districtId !== 'ALL' ? districtId : undefined)}
          >
            <Plus className="h-4 w-4" />
            Criar Novo NPC
          </Button>
        </div>

        {/* Botões de Espécie */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onSpeciesFilterChange('ALL');
              setCurrentPage(1);
            }}
            className={cn(
              'rounded-xl border px-3.5 py-2 font-sans text-xs font-bold transition-colors cursor-pointer',
              speciesFilter === 'ALL'
                ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                : 'border-lead bg-obsidian text-parchment hover:border-gold-antique/60',
            )}
          >
            Todos ({totalCount || items.length})
          </button>
          {SPECIES_LIST.map((sp) => {
            const meta = SPECIES_META[sp];
            const active = speciesFilter === sp;
            return (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  onSpeciesFilterChange(sp);
                  setCurrentPage(1);
                }}
                className={cn(
                  'rounded-xl border px-3.5 py-2 font-sans text-xs font-bold transition-colors cursor-pointer',
                  active
                    ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                    : 'border-lead bg-obsidian text-parchment hover:border-gold-antique/60',
                )}
              >
                {meta.pluralLabel} ({counts[sp] ?? 0})
              </button>
            );
          })}
        </div>

        {/* Busca & Selects */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Buscar Nome, Clã ou Bairro"
            placeholder="Ex: Lasombra, Mooca, Padre..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="gm-pop-zone"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Zona da Cidade
            </label>
            <select
              id="gm-pop-zone"
              value={zoneId}
              onChange={(e) => handleZoneChange(e.target.value)}
              className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todas as Zonas (5)</option>
              {hierarchy.zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gm-pop-district"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Bairro ({districtsForZone.length})
            </label>
            <select
              id="gm-pop-district"
              value={districtId}
              onChange={(e) => {
                setDistrictId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todos os Bairros</option>
              {districtsForZone.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gm-pop-type"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Origem / Status / Turno
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <select
                id="gm-pop-type"
                aria-label="Filtrar NPC ou Jogador"
                value={npcTypeFilter}
                onChange={(e) => {
                  setNpcTypeFilter(e.target.value as 'ALL' | 'NPC' | 'PLAYER');
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-lead bg-obsidian px-2 py-3 font-sans text-xs text-parchment focus:border-gold-antique focus:outline-none"
              >
                <option value="ALL">Todos</option>
                <option value="NPC">NPCs</option>
                <option value="PLAYER">Jogadores</option>
              </select>

              <select
                aria-label="Filtrar status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-lead bg-obsidian px-2 py-3 font-sans text-xs text-parchment focus:border-gold-antique focus:outline-none"
              >
                <option value="ALL">Status</option>
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar turno"
                value={scheduleFilter}
                onChange={(e) => {
                  setScheduleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-lead bg-obsidian px-2 py-3 font-sans text-xs text-parchment focus:border-gold-antique focus:outline-none"
              >
                <option value="ALL">Turno</option>
                {SCHEDULE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Rodapé de status + layout */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-lead">
          <p className="gm-readable text-sm font-semibold text-gold-bright" aria-live="polite">
            Página {safePage} de {totalPages} — Total: {filteredItems.length} habitantes
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={columns === 1 ? 'gold' : 'outline'}
              size="sm"
              onClick={() => setColumns(1)}
            >
              <Columns className="h-3.5 w-3.5" />
              1 Coluna
            </Button>
            <Button
              variant={columns === 2 ? 'gold' : 'outline'}
              size="sm"
              onClick={() => setColumns(2)}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              2 Colunas
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar Filtros
            </Button>
          </div>
        </div>
      </Card>

      {/* Lista */}
      {isLoading ? (
        <Card className="p-10 flex items-center justify-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-gold-bright" />
          <span className="gm-readable font-lore text-parchment-warm">
            Carregando população das 5 espécies...
          </span>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="gm-readable text-parchment-warm">
            Nenhum habitante encontrado com os filtros atuais.
          </p>
          <Button variant="gold" size="sm" onClick={handleResetFilters}>
            Mostrar Todos
          </Button>
        </Card>
      ) : (
        <>
          <div
            className={cn(
              'grid grid-cols-1 gap-4',
              columns === 2 ? 'lg:grid-cols-2' : 'max-w-5xl',
            )}
          >
            {visibleItems.map((item) => {
              const meta = SPECIES_META[item.species];
              const avatarSrc = resolveMediaUrl(item.avatarUrl);
              const districtLabel = hierarchy.getDistrictLabel(item.currentLocationId);
              return (
                <Card
                  key={`${item.species}-${item.id}`}
                  variant="gold"
                  className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between hover:border-gold-bright"
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl border border-gold-antique/50 object-cover bg-obsidian"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-lead bg-obsidian font-decorative text-xl font-bold text-gold-bright">
                        {item.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                        {!item.isNpc && <Badge variant="gold">Jogador</Badge>}
                        <Badge variant="muted">Tier {item.threatTier}</Badge>
                        {item.status !== 'ALIVE' && (
                          <Badge variant="blood">{formatStatusLabel(item.status)}</Badge>
                        )}
                      </div>

                      <h3 className="font-serif text-lg font-bold text-parchment leading-snug">
                        {item.name}
                      </h3>

                      <p className="gm-readable text-sm text-parchment-warm">
                        {[item.faction, item.title ?? item.concept].filter(Boolean).join(' • ') ||
                          'Sem título registrado'}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-parchment-muted">
                        <span className="inline-flex items-center gap-1 text-gold-bright">
                          <MapPin className="h-3.5 w-3.5" />
                          {districtLabel}
                        </span>
                        <span>Turno: {formatScheduleLabel(item.activeSchedule)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Button
                      variant="gold"
                      size="md"
                      onClick={() => onSelectEntity(item.species, item.id)}
                      className="w-full sm:w-auto"
                    >
                      <Eye className="h-4 w-4" />
                      Abrir Ficha
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card variant="gold" className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="gm-readable text-sm text-parchment-warm">
              Página {safePage} de {totalPages} — Total: {filteredItems.length}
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
          </Card>
        </>
      )}
    </div>
  );
}
