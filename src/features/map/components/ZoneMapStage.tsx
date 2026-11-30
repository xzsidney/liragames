import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Home, List, MapPin } from 'lucide-react';
import {
  getDistrictAttributes,
  getFactionBlipColor,
} from '@/features/character/model/radarMapping';
import type { RadarDistrictNode } from '@/features/character/types/characterDetail';
import { resolveDistrictPinCoords } from '@/features/map/data/nocturnaMapConfig';
import { computeZoneDiscoveryStats } from '@/features/map/model/mapHelpers';
import type { NocturnaZoneConfig } from '@/features/map/types/mapTypes';
import { cn } from '@/shared/lib/cn';

export type ZoneDistrictFilter = 'ALL' | 'DISCOVERED' | 'RUMOR';

export interface ZoneMapStageProps {
  characterId: string;
  zoneConfig: NocturnaZoneConfig;
  zoneName: string;
  zoneDescription?: string | null;
  districts: RadarDistrictNode[];
  selectedDistrictId: string | null;
  currentLocationId: string | null;
  havenLocationId: string | null;
  filter: ZoneDistrictFilter;
  onFilterChange: (filter: ZoneDistrictFilter) => void;
  onOpenListModal: () => void;
  onSelectDistrict: (districtId: string) => void;
  isPortrait: boolean;
  isLoading?: boolean;
}

export function ZoneMapStage({
  characterId,
  zoneConfig,
  zoneName,
  zoneDescription,
  districts,
  selectedDistrictId,
  currentLocationId,
  havenLocationId,
  filter,
  onFilterChange,
  onOpenListModal,
  onSelectDistrict,
  isPortrait,
  isLoading = false,
}: ZoneMapStageProps) {
  const stats = computeZoneDiscoveryStats({
    id: zoneConfig.id,
    name: zoneName,
    level: 2,
    parentId: null,
    children: districts,
  });

  const indexedDistricts = districts.map((district, index) => ({
    district,
    index,
  }));

  const visibleDistricts = indexedDistricts.filter(({ district }) => {
    if (filter === 'ALL') return true;
    return district.knownStatus === filter;
  });

  return (
    <>
      {/* Palco Fullscreen com <picture> desktop/portrait */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-obsidian">
        <AnimatePresence mode="wait">
          <motion.div
            key={zoneConfig.id}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <picture className="block h-full w-full">
              <source media="(orientation: portrait)" srcSet={zoneConfig.mobileImage} />
              <img
                src={zoneConfig.desktopImage}
                alt={`Mapa noturno de ${zoneName}`}
                draggable={false}
                className="h-full w-full object-cover object-center brightness-[0.88] contrast-[1.05] select-none"
              />
            </picture>
          </motion.div>
        </AnimatePresence>

        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 52%, rgba(4,6,12,0.58) 100%), linear-gradient(180deg, rgba(5,7,13,0.44) 0%, transparent 18%, transparent 74%, rgba(5,7,13,0.82) 100%)',
          }}
        />
      </div>

      {/* Chip/Toolbar discreto no topo esquerdo */}
      <div className="fixed top-16 left-3 sm:left-5 z-20 max-w-[calc(100vw-24px)] sm:max-w-[390px]">
        <div className="rounded-2xl border border-gold-antique/35 bg-obsidian/88 p-2.5 sm:px-3.5 sm:py-3 backdrop-blur-md shadow-[0_14px_34px_rgba(0,0,0,0.82)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                to={`/personagem/${characterId}/mapa`}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gold-antique/40 bg-charcoal/90 px-2 py-1 font-serif text-[10.5px] font-bold uppercase tracking-wider text-gold-bright hover:border-gold-bright hover:bg-obsidian transition-colors"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                5 Zonas
              </Link>

              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: zoneConfig.color,
                    boxShadow: `0 0 10px ${zoneConfig.color}`,
                  }}
                  aria-hidden="true"
                />
                <h1 className="font-serif text-xs sm:text-sm font-bold uppercase tracking-wider text-parchment truncate">
                  {zoneName}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenListModal}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-lead bg-charcoal px-2 py-1 font-mono text-[10px] font-bold uppercase text-parchment-warm hover:border-gold-antique/55 hover:text-gold-bright transition-colors cursor-pointer"
              title="Buscar ou navegar bairros em lista"
            >
              <List className="h-3 w-3" aria-hidden="true" />
              Lista
            </button>
          </div>

          {(zoneDescription || zoneConfig.description) && (
            <p className="hidden lg:block font-sans text-[11px] leading-snug text-parchment-muted line-clamp-2">
              {zoneDescription || zoneConfig.description}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-lead bg-charcoal/80 p-0.5 gap-0.5">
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
                    'rounded-md px-2 py-0.5 font-serif text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                    filter === item.id
                      ? 'bg-blood text-white'
                      : 'text-parchment-muted hover:text-gold-bright',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <span className="font-mono text-[10px] text-cyan-300">
              {isLoading ? '...' : `${stats.discovered}/${stats.total} mapeados`}
            </span>
          </div>
        </div>
      </div>

      {/* Camada de Pins dos Bairros */}
      <main
        aria-label={`Mapa de bairros — ${zoneName}`}
        className="fixed inset-0 z-10 pointer-events-none"
      >
        {visibleDistricts.map(({ district, index }) => {
          const pos = resolveDistrictPinCoords(
            zoneConfig.id,
            district.name,
            index,
            districts.length,
            isPortrait,
          );

          const isRumor = district.knownStatus === 'RUMOR';
          const isHere = Boolean(currentLocationId && district.id === currentLocationId);
          const isHaven = Boolean(havenLocationId && district.id === havenLocationId);
          const isSelected = selectedDistrictId === district.id;

          const attrs = getDistrictAttributes(district);
          const factionColor = getFactionBlipColor(attrs.dominio_faccao);

          return (
            <button
              key={district.id}
              type="button"
              onClick={() => onSelectDistrict(district.id)}
              aria-label={`Abrir bairro ${district.name}`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                borderColor: isSelected
                  ? '#ffffff'
                  : isHere
                    ? '#34d399'
                    : isHaven
                      ? '#38bdf8'
                      : isRumor
                        ? 'rgba(148, 148, 158, 0.55)'
                        : factionColor,
                boxShadow: isSelected
                  ? '0 0 24px rgba(242,238,227,0.55)'
                  : isRumor
                    ? '0 6px 16px rgba(0,0,0,0.72)'
                    : `0 6px 18px rgba(0,0,0,0.78), 0 0 12px ${factionColor}44`,
              }}
              className={cn(
                'group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 sm:px-3 sm:py-1.5 backdrop-blur-md transition-all duration-150 cursor-pointer whitespace-nowrap hover:-translate-y-[56%] hover:scale-105 hover:z-20',
                isSelected
                  ? 'z-20 bg-parchment text-obsidian'
                  : isRumor
                    ? 'border-dashed bg-obsidian/84 text-parchment-muted hover:text-parchment hover:bg-charcoal/95'
                    : 'bg-obsidian/88 text-parchment hover:bg-charcoal/95',
                (isHere || isHaven) && !isSelected && 'z-10 ring-1 ring-white/25',
              )}
            >
              {/* Badges no pin: VOCÊ e/ou REFÚGIO */}
              {(isHere || isHaven) && (
                <span className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 whitespace-nowrap">
                  {isHere && (
                    <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-400/80 bg-emerald-950/95 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-emerald-200 shadow-md">
                      <MapPin className="h-2.5 w-2.5" aria-hidden="true" />
                      VOCÊ
                    </span>
                  )}
                  {isHaven && (
                    <span className="inline-flex items-center gap-0.5 rounded-full border border-sky-400/80 bg-sky-950/95 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-sky-200 shadow-md">
                      <Home className="h-2.5 w-2.5" aria-hidden="true" />
                      REFÚGIO
                    </span>
                  )}
                </span>
              )}

              {/* Marcador visual do pin */}
              {isRumor ? (
                <span
                  className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-dashed font-mono text-[9px] font-bold',
                    isSelected
                      ? 'border-obsidian bg-obsidian/10 text-obsidian'
                      : 'border-parchment-muted/70 bg-charcoal text-parchment-warm',
                  )}
                >
                  ?
                </span>
              ) : (
                <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                  {isHere && (
                    <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-emerald-400/75" />
                  )}
                  <span
                    className="relative inline-flex h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: factionColor,
                      boxShadow: isSelected ? 'none' : `0 0 8px ${factionColor}`,
                    }}
                  />
                </span>
              )}

              <span className="max-w-[115px] sm:max-w-[175px] truncate font-serif text-[11px] sm:text-xs font-bold tracking-wide">
                {district.name}
              </span>
            </button>
          );
        })}
      </main>
    </>
  );
}
