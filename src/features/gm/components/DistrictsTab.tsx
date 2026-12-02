import { useMemo, useState } from 'react';
import { Loader2, MapPin, Plus, Search, Shield } from 'lucide-react';
import {
  SPECIES_LIST,
  SPECIES_META,
  type CompendiumLocation,
  type UnifiedPopulationItem,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import {
  buildLocationHierarchy,
  parseLocationAttributes,
} from '@/features/gm/utils/gmHelpers';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export interface DistrictsTabProps {
  locations: CompendiumLocation[];
  populationItems: UnifiedPopulationItem[];
  isLoading: boolean;
  onSelectEntity: (species: WorldSpeciesType, id: string) => void;
  onOpenCreate: (districtId: string) => void;
}

export function DistrictsTab({
  locations,
  populationItems,
  isLoading,
  onSelectEntity,
  onOpenCreate,
}: DistrictsTabProps) {
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const residentsByDistrict = useMemo(() => {
    const map = new Map<string, UnifiedPopulationItem[]>();
    for (const item of populationItems) {
      if (!item.currentLocationId) continue;
      const list = map.get(item.currentLocationId) ?? [];
      list.push(item);
      map.set(item.currentLocationId, list);
    }
    return map;
  }, [populationItems]);

  const filteredDistricts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hierarchy.districts.filter((d) => {
      if (zoneFilter !== 'ALL' && d.parentId !== zoneFilter) return false;
      if (!q) return true;
      const meta = parseLocationAttributes(d.attributes);
      const residents = residentsByDistrict.get(d.id) ?? [];
      const hay = [
        d.name,
        d.description ?? '',
        meta.dominio_faccao ?? '',
        meta.seguranca_publica ?? '',
        meta.riqueza ?? '',
        ...residents.map((r) => r.name),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [hierarchy.districts, zoneFilter, search, residentsByDistrict]);

  if (isLoading) {
    return (
      <Card className="p-8 flex items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
        <span className="gm-readable font-lore text-parchment-warm">
          Mapeando as 5 zonas e 48 bairros...
        </span>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card variant="gold" className="p-5 space-y-4">
        <div>
          <h2 className="font-decorative text-xl font-bold text-gold-bright">
            Mapa Geográfico & Moradores por Bairro ({filteredDistricts.length} de{' '}
            {hierarchy.districts.length})
          </h2>
          <p className="mt-1 gm-readable text-sm text-parchment-warm">
            Consulte quem domina cada distrito, segurança, criminalidade e clique em qualquer NPC
            para abrir a ficha dele.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Input
            label="Buscar Bairro, Facção ou Nome de NPC"
            placeholder="Ex: Campo Limpo, Lasombra, Tatuapé..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="gm-dist-zone"
              className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm"
            >
              Filtrar por Zona
            </label>
            <select
              id="gm-dist-zone"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              <option value="ALL">Todas as Zonas ({hierarchy.zones.length})</option>
              {hierarchy.zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div className="space-y-5">
        {filteredDistricts.map((district) => {
          const zone = district.parentId ? hierarchy.byId.get(district.parentId) : undefined;
          const meta = parseLocationAttributes(district.attributes);
          const residents = residentsByDistrict.get(district.id) ?? [];

          return (
            <Card key={district.id} variant="gold" className="p-5 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="gold">
                      <MapPin className="h-3 w-3" />
                      {zone?.name ?? 'Nocturna'}
                    </Badge>
                    <Badge variant="active">{residents.length} habitantes</Badge>
                  </div>
                  <h3 className="font-decorative text-xl font-bold text-gold-bright">
                    {district.name}
                  </h3>
                  {meta.dominio_faccao && (
                    <p className="gm-readable text-sm font-semibold text-parchment">
                      Domínio: {meta.dominio_faccao}
                    </p>
                  )}
                </div>

                <Button variant="blood" size="sm" onClick={() => onOpenCreate(district.id)}>
                  <Plus className="h-3.5 w-3.5" />
                  Criar NPC aqui
                </Button>
              </div>

              {/* Métricas do Bairro */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                <div className="rounded-lg border border-lead bg-obsidian px-3 py-2">
                  <span className="text-parchment-muted block">Riqueza</span>
                  <span className="font-semibold text-parchment">{meta.riqueza ?? '—'}</span>
                </div>
                <div className="rounded-lg border border-lead bg-obsidian px-3 py-2">
                  <span className="text-parchment-muted block">Criminalidade</span>
                  <span className="font-semibold text-parchment">{meta.criminalidade ?? '—'}</span>
                </div>
                <div className="rounded-lg border border-lead bg-obsidian px-3 py-2">
                  <span className="text-parchment-muted block">Visibilidade Midiática</span>
                  <span className="font-semibold text-parchment">
                    {meta.visibilidade_midiatica ?? '—'}
                  </span>
                </div>
                <div className="rounded-lg border border-lead bg-obsidian px-3 py-2">
                  <span className="text-parchment-muted flex items-center gap-1">
                    <Shield className="h-3 w-3" /> Segurança
                  </span>
                  <span className="font-semibold text-parchment">
                    {meta.seguranca_publica ?? '—'}
                  </span>
                </div>
              </div>

              {/* Moradores agrupados por espécie */}
              <div className="space-y-2.5 pt-2 border-t border-lead">
                {residents.length === 0 ? (
                  <p className="text-xs text-parchment-muted">
                    Nenhum morador alocado neste distrito.
                  </p>
                ) : (
                  SPECIES_LIST.map((sp) => {
                    const list = residents.filter((r) => r.species === sp);
                    if (list.length === 0) return null;
                    const spMeta = SPECIES_META[sp];
                    return (
                      <div key={sp} className="space-y-1.5">
                        <span
                          className={cn(
                            'font-serif text-xs font-bold uppercase tracking-wider',
                            spMeta.accentClass,
                          )}
                        >
                          {spMeta.pluralLabel} ({list.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {list.map((npc) => (
                            <button
                              key={npc.id}
                              type="button"
                              onClick={() => onSelectEntity(sp, npc.id)}
                              className="rounded-lg border border-lead bg-obsidian px-3 py-1.5 text-left font-sans text-xs font-medium text-parchment hover:border-gold-bright hover:text-gold-bright transition-colors cursor-pointer"
                            >
                              {npc.name}
                              {npc.faction ? ` · ${npc.faction}` : ''}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
