import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronUp,
  Compass,
  FileText,
  Home,
  Lock,
  MapPin,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import {
  getZoneColor,
  slugifyZoneName,
  sortRadarZones,
} from '@/features/character/model/radarMapping';
import type { RadarLocationNode } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';

export type GameShellTab = 'map' | 'refuge' | 'chronicles' | 'sheet' | 'rumors';

export interface GameBottomNavProps {
  characterId: string;
  activeTab: GameShellTab;
  zones: RadarLocationNode[];
  currentZoneId?: string | null;
  havenZoneId?: string | null;
  havenZoneSlug?: string | null;
  currentZoneSlug?: string | null;
  isAwayFromHaven?: boolean;
  compactDesktop?: boolean;
}

export function GameBottomNav({
  characterId,
  activeTab,
  zones,
  currentZoneId,
  havenZoneId,
  havenZoneSlug,
  currentZoneSlug,
  isAwayFromHaven = false,
  compactDesktop = false,
}: GameBottomNavProps) {
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const containerRef = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();

  const orderedZones = sortRadarZones(zones);
  const resolvedHavenZoneSlug =
    havenZoneSlug ??
    (havenZoneId
      ? (() => {
          const matched = orderedZones.find((z) => z.id === havenZoneId);
          return matched ? slugifyZoneName(matched.name) : null;
        })()
      : null);
  const havenTarget =
    isAwayFromHaven && resolvedHavenZoneSlug
      ? `/personagem/${characterId}/mapa/${resolvedHavenZoneSlug}?returnRefuge=1`
      : `/personagem/${characterId}`;

  useEffect(() => {
    if (!mapMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMapMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMapMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mapMenuOpen]);

  const handleNavigateMap = (to: string) => {
    setMapMenuOpen(false);
    navigate(to);
  };

  return (
    <nav
      ref={containerRef}
      aria-label="Navegação do Personagem"
      className={cn(
        'fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none sm:pb-3 sm:px-4',
        compactDesktop && 'lg:pb-5',
      )}
    >
      <div
        className={cn(
          'relative w-full max-w-2xl pointer-events-auto',
          compactDesktop && 'lg:max-w-[430px]',
        )}
      >
        {/* Drop-Up Menu do Mapa */}
        <AnimatePresence>
          {mapMenuOpen && (
            <motion.div
              key="map-dropup-menu"
              role="menu"
              aria-label="Navegação de Mapas de Nocturna"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="absolute left-2 sm:left-0 bottom-[calc(100%+10px)] w-[min(320px,calc(100vw-16px))] rounded-2xl border border-gold-antique/50 bg-obsidian/95 p-2 backdrop-blur-xl shadow-[0_22px_55px_rgba(0,0,0,0.92)]"
            >
              <div className="px-2.5 pt-1 pb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-antique">
                Navegação de Nocturna
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => handleNavigateMap(`/personagem/${characterId}/mapa`)}
                className={cn(
                  'w-full flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer',
                  activeTab === 'map' && !currentZoneSlug
                    ? 'border-gold-bright/50 bg-gold-antique/15'
                    : 'border-gold-antique/25 bg-gold-antique/5 hover:border-gold-antique/55 hover:bg-gold-antique/15',
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-gold-bright" />
                  <span className="min-w-0">
                    <span className="block font-serif text-xs font-bold text-parchment truncate">
                      Visão Macro — 5 Zonas
                    </span>
                    <span className="block font-sans text-[11px] text-parchment-muted">
                      Panorama estratégico de São Paulo
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-bright" />
              </button>

              <div className="my-2 h-px bg-lead/80" />

              <div className="px-2.5 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-parchment-muted">
                Zonas da Cidade ({orderedZones.length})
              </div>

              <div className="space-y-1 max-h-[45dvh] overflow-y-auto pr-0.5">
                {orderedZones.length === 0 ? (
                  <p className="px-3 py-2 font-sans text-xs text-parchment-muted">
                    Sincronizando setores de Nocturna...
                  </p>
                ) : (
                  orderedZones.map((zone) => {
                    const zoneSlug = slugifyZoneName(zone.name);
                    const zoneColor = getZoneColor(zone.name);
                    const districtCount = zone.children?.length ?? 0;
                    const isHere = Boolean(currentZoneId && zone.id === currentZoneId);
                    const isRefuge = Boolean(havenZoneId && zone.id === havenZoneId);
                    const isCurrentRoute =
                      activeTab === 'map' && currentZoneSlug === zoneSlug;

                    return (
                      <button
                        key={zone.id}
                        type="button"
                        role="menuitem"
                        onClick={() =>
                          handleNavigateMap(`/personagem/${characterId}/mapa/${zoneSlug}`)
                        }
                        className={cn(
                          'w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer',
                          isCurrentRoute
                            ? 'border-parchment/40 bg-surface'
                            : 'border-transparent hover:border-gold-antique/35 hover:bg-charcoal',
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                            style={{
                              backgroundColor: zoneColor,
                              boxShadow: `0 0 8px ${zoneColor}`,
                            }}
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block font-serif text-xs font-bold text-parchment truncate">
                              {zone.name}
                            </span>
                            <span className="block font-sans text-[10.5px] text-parchment-muted">
                              {districtCount} {districtCount === 1 ? 'bairro' : 'bairros'}
                            </span>
                          </span>
                        </span>

                        <span className="flex items-center gap-1 shrink-0">
                          {isHere && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-500/50 bg-emerald-950/75 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-emerald-300">
                              <MapPin className="h-2.5 w-2.5" />
                              Você
                            </span>
                          )}
                          {isRefuge && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-sky-400/45 bg-sky-950/70 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-sky-300">
                              <Home className="h-2.5 w-2.5" />
                              Refúgio
                            </span>
                          )}
                          {!isHere && !isRefuge && (
                            <ArrowRight className="h-3 w-3 text-parchment-muted" />
                          )}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Barra Inferior de 5 Abas */}
        <div className="grid grid-cols-5 border-t sm:border border-gold-antique/30 bg-obsidian/92 backdrop-blur-md sm:rounded-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.72)] overflow-hidden">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={mapMenuOpen}
            onClick={() => setMapMenuOpen((prev) => !prev)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2.5 px-1 font-serif text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
              mapMenuOpen || activeTab === 'map'
                ? 'bg-gold-antique/15 text-gold-bright'
                : 'text-parchment-muted hover:bg-charcoal/70 hover:text-parchment',
            )}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span className="inline-flex items-center gap-0.5">
              MAPA
              <ChevronUp
                className={cn(
                  'h-3 w-3 transition-transform duration-150',
                  mapMenuOpen && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </span>
          </button>

          <Link
            to={havenTarget}
            title={
              isAwayFromHaven
                ? 'Você está fora do bairro do Refúgio — traçar rota de volta'
                : 'Abrir seu Refúgio'
            }
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 font-serif text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors',
              activeTab === 'refuge'
                ? 'bg-blood/25 text-gold-bright border-t-2 border-gold-bright sm:border-t-0 sm:bg-blood/30'
                : 'text-parchment-muted hover:bg-charcoal/70 hover:text-parchment',
            )}
          >
            <span className="relative">
              <Home className="h-4 w-4" aria-hidden="true" />
              {isAwayFromHaven && (
                <span
                  title="Você está fora do bairro do seu Refúgio"
                  className="absolute -top-1.5 -right-2.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-amber-400/70 bg-obsidian text-amber-300"
                >
                  <Lock className="h-2 w-2" aria-hidden="true" />
                </span>
              )}
            </span>
            <span>REFÚGIO</span>
          </Link>

          <Link
            to={`/personagem/${characterId}/cronicas`}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2.5 px-1 font-serif text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors',
              activeTab === 'chronicles'
                ? 'bg-gold-antique/15 text-gold-bright'
                : 'text-parchment-muted hover:bg-charcoal/70 hover:text-parchment',
            )}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>CRÔNICAS</span>
          </Link>

          <Link
            to={`/personagem/${characterId}/ficha`}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2.5 px-1 font-serif text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors',
              activeTab === 'sheet'
                ? 'bg-gold-antique/15 text-gold-bright'
                : 'text-parchment-muted hover:bg-charcoal/70 hover:text-parchment',
            )}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>FICHA</span>
          </Link>

          <Link
            to={`/personagem/${characterId}/rumores`}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2.5 px-1 font-serif text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors',
              activeTab === 'rumors'
                ? 'bg-gold-antique/15 text-gold-bright'
                : 'text-parchment-muted hover:bg-charcoal/70 hover:text-parchment',
            )}
          >
            <Newspaper className="h-4 w-4" aria-hidden="true" />
            <span>RUMORES</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
