import { useMemo, useState } from 'react';
import { ArrowRight, Eye, HelpCircle, Home, MapPin, Search } from 'lucide-react';
import {
  getDistrictAttributes,
  getFactionBlipColor,
} from '@/features/character/model/radarMapping';
import { categorizeMission as categorizeOp } from '@/features/character/model/refugeVisuals';
import type { RadarDistrictNode } from '@/features/character/types/characterDetail';
import type { ZoneDistrictFilter } from '@/features/map/components/ZoneMapStage';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface ZoneDistrictListModalProps {
  open: boolean;
  onClose: () => void;
  zoneName: string;
  districts: RadarDistrictNode[];
  currentLocationId: string | null;
  havenLocationId: string | null;
  filter: ZoneDistrictFilter;
  onFilterChange: (filter: ZoneDistrictFilter) => void;
  onSelectDistrict: (districtId: string) => void;
}

export function ZoneDistrictListModal({
  open,
  onClose,
  zoneName,
  districts,
  currentLocationId,
  havenLocationId,
  filter,
  onFilterChange,
  onSelectDistrict,
}: ZoneDistrictListModalProps) {
  const [search, setSearch] = useState('');

  const filteredDistricts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...districts]
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
      .filter((district) => {
        if (filter !== 'ALL' && district.knownStatus !== filter) return false;
        if (!query) return true;
        const attrs = getDistrictAttributes(district);
        return (
          district.name.toLowerCase().includes(query) ||
          (attrs.dominio_faccao ?? '').toLowerCase().includes(query)
        );
      });
  }, [districts, filter, search]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Bairros • ${zoneName}`}
      description="Navegação tática em lista (ideal para celular e acesso rápido 4G)."
      className="max-w-xl"
      footer={
        <Button variant="outline" size="md" onClick={onClose}>
          Voltar ao Mapa
        </Button>
      }
    >
      <div className="space-y-3.5">
        {/* Busca */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-parchment-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por bairro ou facção..."
            className="w-full rounded-xl border border-lead bg-obsidian pl-9 pr-3 py-2.5 font-sans text-xs text-parchment placeholder:text-parchment-muted focus:border-gold-antique focus:outline-none"
          />
        </div>

        {/* Filtro Rápido */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-lead bg-obsidian p-0.5 gap-1">
            {(
              [
                { id: 'ALL', label: 'Todos' },
                { id: 'DISCOVERED', label: 'Mapeados' },
                { id: 'RUMOR', label: 'Boatos ?' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterChange(item.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-serif text-[10.5px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                  filter === item.id
                    ? 'bg-blood text-white'
                    : 'text-parchment-muted hover:text-gold-bright',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] text-parchment-muted">
            {filteredDistricts.length}{' '}
            {filteredDistricts.length === 1 ? 'bairro' : 'bairros'}
          </span>
        </div>

        {/* Lista */}
        <div className="space-y-2">
          {filteredDistricts.length === 0 ? (
            <div className="rounded-xl border border-lead bg-obsidian/70 p-6 text-center font-sans text-xs text-parchment-muted">
              Nenhum bairro encontrado com os filtros atuais.
            </div>
          ) : (
            filteredDistricts.map((district) => {
              const isRumor = district.knownStatus === 'RUMOR';
              const isHere = district.id === currentLocationId;
              const isHaven = district.id === havenLocationId;
              const attrs = getDistrictAttributes(district);
              const factionColor = getFactionBlipColor(attrs.dominio_faccao);
              const opsCount = (district.missions ?? []).filter(
                (m) => categorizeOp(m.category) !== 'RECON',
              ).length;

              return (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => {
                    onSelectDistrict(district.id);
                  }}
                  className="group w-full flex items-center justify-between gap-3 rounded-xl border border-lead bg-obsidian/85 p-3 text-left transition-colors hover:border-gold-antique/55 hover:bg-charcoal cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {isRumor ? (
                      <HelpCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-parchment-muted"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: factionColor,
                          boxShadow: `0 0 8px ${factionColor}`,
                        }}
                        aria-hidden="true"
                      />
                    )}

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-serif text-sm font-bold text-parchment group-hover:text-gold-bright transition-colors">
                          {district.name}
                        </span>

                        {isHere && (
                          <Badge variant="active" className="px-1.5 py-0.5 text-[9px]">
                            <MapPin className="h-2.5 w-2.5" />
                            Você
                          </Badge>
                        )}
                        {isHaven && (
                          <Badge variant="gold" className="px-1.5 py-0.5 text-[9px]">
                            <Home className="h-2.5 w-2.5" />
                            Refúgio
                          </Badge>
                        )}
                      </div>

                      <p className="font-sans text-[11.5px] text-parchment-muted truncate">
                        {isRumor
                          ? 'Território sob Névoa de Guerra • Enviar Reconhecimento'
                          : `${attrs.dominio_faccao ?? 'Setor mapeado'} • ${opsCount} ${opsCount === 1 ? 'operação' : 'operações'}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Badge
                      variant={isRumor ? 'muted' : 'emerald'}
                      className="hidden sm:inline-flex px-2 py-0.5 text-[9px]"
                    >
                      {isRumor ? (
                        'Boato ?'
                      ) : (
                        <>
                          <Eye className="h-2.5 w-2.5" />
                          Explorado
                        </>
                      )}
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-parchment-muted group-hover:text-gold-bright transition-colors" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}
