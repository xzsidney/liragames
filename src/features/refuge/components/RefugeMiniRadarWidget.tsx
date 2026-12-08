import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp, Compass, Eye, HelpCircle, Radar } from 'lucide-react';
import {
  findLocationContext,
  getDistrictAttributes,
  mapDistrictsToRadarBlips,
  slugifyZoneName,
  sortRadarZones,
} from '@/features/character/model/radarMapping';
import type { RadarLocationNode } from '@/features/character/types/characterDetail';
import { TacticalRadar, type TacticalRadarBlip } from '@/shared/components/TacticalRadar';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { useUiPreferencesStore } from '@/stores/uiPreferencesStore';

export interface RefugeMiniRadarWidgetProps {
  characterId: string;
  zones: RadarLocationNode[];
  currentLocationId?: string | null;
  havenLocationId?: string | null;
}

export function RefugeMiniRadarWidget({
  characterId,
  zones,
  currentLocationId,
  havenLocationId,
}: RefugeMiniRadarWidgetProps) {
  const expanded = useUiPreferencesStore((s) => s.radarWidgetExpanded);
  const toggleExpanded = useUiPreferencesStore((s) => s.toggleRadarWidgetExpanded);
  const [mobileOpen, setMobileOpen] = useState(false);

  const orderedZones = useMemo(() => sortRadarZones(zones), [zones]);

  const activeZone = useMemo(() => {
    const currentCtx = findLocationContext(orderedZones, currentLocationId);
    if (currentCtx) return currentCtx.zone;
    const havenCtx = findLocationContext(orderedZones, havenLocationId);
    if (havenCtx) return havenCtx.zone;
    return orderedZones[0] ?? null;
  }, [orderedZones, currentLocationId, havenLocationId]);

  const districts = useMemo(() => activeZone?.children ?? [], [activeZone]);
  const activeZoneSlug = activeZone ? slugifyZoneName(activeZone.name) : '';

  const blips = useMemo(
    () =>
      mapDistrictsToRadarBlips(districts, {
        currentLocationId,
        havenLocationId,
      }),
    [districts, currentLocationId, havenLocationId],
  );

  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);

  useEffect(() => {
    if (districts.length === 0) {
      setSelectedDistrictId(null);
      return;
    }
    if (selectedDistrictId && districts.some((d) => d.id === selectedDistrictId)) {
      return;
    }
    const preferred =
      districts.find((d) => d.id === currentLocationId) ??
      districts.find((d) => d.id === havenLocationId) ??
      districts[0];
    setSelectedDistrictId(preferred?.id ?? null);
  }, [districts, selectedDistrictId, currentLocationId, havenLocationId]);

  const selectedDistrict =
    districts.find((d) => d.id === selectedDistrictId) ?? districts[0] ?? null;

  const discoveredCount = districts.filter((d) => d.knownStatus === 'DISCOVERED').length;
  const totalCount = districts.length;
  const mapTarget = activeZoneSlug
    ? `/personagem/${characterId}/mapa/${activeZoneSlug}`
    : `/personagem/${characterId}/mapa`;
  const selectedMapTarget =
    activeZoneSlug && selectedDistrict
      ? `/personagem/${characterId}/mapa/${activeZoneSlug}?d=${encodeURIComponent(selectedDistrict.id)}`
      : mapTarget;

  const selectedAttrs = selectedDistrict ? getDistrictAttributes(selectedDistrict) : {};
  const isRumor = selectedDistrict?.knownStatus === 'RUMOR';
  const isSelectedHaven = Boolean(
    selectedDistrict && havenLocationId && selectedDistrict.id === havenLocationId,
  );
  const opsCount = selectedDistrict?.missions?.length ?? 0;

  const handleSelectBlip = (blip: TacticalRadarBlip) => {
    setSelectedDistrictId(blip.id);
  };

  return (
    <>
      {/* Desktop (lg+): Painel compacto alinhado à área segura (max-w-[1360px]) */}
      <aside
        aria-label="Mini Radar Tático Nocturna"
        className="hidden lg:block fixed top-16 right-4 xl:right-[max(16px,calc((100vw-1360px)/2+16px))] z-20 w-[276px] rounded-2xl border border-gold-antique/40 bg-obsidian/88 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.86)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-b border-lead/80 px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Radar className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200 truncate">
              NOCTURNA_RADAR // {activeZone?.name ?? 'Setor'}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleExpanded}
            aria-label={expanded ? 'Recolher Mini Radar' : 'Expandir Mini Radar'}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-lead bg-charcoal text-parchment-muted hover:border-gold-antique/50 hover:text-gold-bright transition-colors cursor-pointer"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {!expanded ? (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
            <span className="font-mono text-[11px] text-parchment-muted">
              {discoveredCount}/{totalCount} bairros mapeados
            </span>
            <Link
              to={mapTarget}
              className="inline-flex items-center gap-1 font-serif text-[10px] font-bold uppercase tracking-wider text-gold-bright hover:underline"
            >
              Mapa
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="p-3.5 space-y-3">
            <div className="flex flex-col items-center">
              {blips.length > 0 ? (
                <TacticalRadar
                  blips={blips}
                  selectedBlipId={selectedDistrict?.id ?? null}
                  onSelectBlip={handleSelectBlip}
                  size="sm"
                  showLabels={false}
                  quadrantLabels={null}
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-full border border-cyan-500/30 bg-charcoal/80 text-center font-mono text-[10px] text-parchment-muted px-3">
                  Sintonizando radar...
                </div>
              )}
            </div>

            {selectedDistrict && (
              <div className="rounded-xl border border-lead bg-charcoal/80 p-2.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-serif text-xs font-bold text-parchment leading-snug">
                    {selectedDistrict.name}
                  </span>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                    {isSelectedHaven && (
                      <Badge variant="gold" className="px-1.5 py-0.5 text-[8.5px]">
                        SEU REFÚGIO
                      </Badge>
                    )}
                    <Badge
                      variant={isRumor ? 'muted' : 'emerald'}
                      className="px-2 py-0.5 text-[9px]"
                    >
                      {isRumor ? 'Boato ?' : 'Explorado'}
                    </Badge>
                  </div>
                </div>

                <p className="font-sans text-[11px] text-parchment-muted line-clamp-1">
                  {isRumor
                    ? 'Território sob Névoa de Guerra'
                    : selectedAttrs.dominio_faccao ?? 'Setor Mapeado'}
                </p>

                <div className="flex items-center justify-between pt-1 text-[10.5px] font-mono text-parchment-muted">
                  <span>
                    {isRumor
                      ? 'Envie reconhecimento'
                      : `${opsCount} ${opsCount === 1 ? 'operação' : 'operações'}`}
                  </span>
                  <span className="text-cyan-300">
                    {discoveredCount}/{totalCount} visíveis
                  </span>
                </div>
              </div>
            )}

            <Link
              to={selectedMapTarget}
              className={buttonVariants({
                variant: 'gold',
                size: 'sm',
                className: 'w-full text-[10px] py-1.5',
              })}
            >
              <Compass className="h-3.5 w-3.5" />
              Abrir no Mapa →
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile/Tablet (<lg): Pílula compacta no canto superior direito que abre o Radar em Modal */}
      <div className="lg:hidden fixed top-16 right-3 z-20">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/45 bg-obsidian/90 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.75)] hover:border-cyan-300 transition-colors cursor-pointer"
        >
          <Radar className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          <span>
            Radar • {discoveredCount}/{totalCount} bairros
          </span>
        </button>
      </div>

      <Modal
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title={`Radar • ${activeZone?.name ?? 'Nocturna'}`}
        description="Toque em um blip colorido (explorado) ou ? (boato) para inspecionar."
        footer={
          <Link
            to={selectedMapTarget}
            onClick={() => setMobileOpen(false)}
            className={buttonVariants({ variant: 'gold', size: 'md', className: 'w-full' })}
          >
            <Compass className="h-4 w-4" />
            Abrir no Mapa →
          </Link>
        }
      >
        <div className="space-y-4">
          <div className="flex justify-center">
            <TacticalRadar
              blips={blips}
              selectedBlipId={selectedDistrict?.id ?? null}
              onSelectBlip={handleSelectBlip}
              size="md"
              showLabels={false}
              quadrantLabels={null}
            />
          </div>

          {selectedDistrict && (
            <div className="rounded-xl border border-lead bg-obsidian/90 p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-serif text-sm font-bold text-gold-bright leading-snug">
                  {selectedDistrict.name}
                </span>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  {isSelectedHaven && (
                    <Badge variant="gold" className="px-2 py-0.5 text-[9.5px]">
                      SEU REFÚGIO
                    </Badge>
                  )}
                  <Badge variant={isRumor ? 'muted' : 'emerald'}>
                    {isRumor ? (
                      <>
                        <HelpCircle className="h-3 w-3" />
                        Boato
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" />
                        Explorado
                      </>
                    )}
                  </Badge>
                </div>
              </div>
              <p className="font-sans text-xs text-parchment-warm">
                {isRumor
                  ? 'Boato captado pelas sombras. Abra o mapa da zona para iniciar reconhecimento.'
                  : `${selectedAttrs.dominio_faccao ?? 'Domínio ativo'} • ${opsCount} ${opsCount === 1 ? 'operação disponível' : 'operações disponíveis'}.`}
              </p>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
