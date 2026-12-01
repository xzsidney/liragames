import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Coins,
  Compass,
  Home,
  Loader2,
  Lock,
  MapPin,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useCharacterDetailQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import {
  getDistrictAttributes,
  getFactionBlipColor,
  slugifyZoneName,
} from '@/features/character/model/radarMapping';
import {
  formatCurrencyBRL,
  INITIAL_REFUGE_OPTIONS,
  isNatureDistrict,
  type InitialRefugeOption,
} from '@/features/character/model/refugeVisuals';
import type { RadarDistrictNode } from '@/features/character/types/characterDetail';
import {
  getZoneConfig,
  NOCTURNA_MACRO_ART,
  NOCTURNA_ZONES,
  resolveDistrictPinCoords,
} from '@/features/map/data/nocturnaMapConfig';
import { useIsPortrait } from '@/features/map/hooks/useIsPortrait';
import { useEstablishInitialHavenMutation } from '@/features/refuge/api/refugeSetupApi';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function resolveCompatibility(
  faction: string | null | undefined,
  clanName: string | undefined,
): { label: 'Aliado' | 'Neutro' | 'Hostil'; badgeVariant: 'active' | 'gold' | 'blood' } {
  const f = (faction ?? '').toLowerCase();
  const c = (clanName ?? '').toLowerCase();
  if (!f || f.includes('disput') || f.includes('neutr')) {
    return { label: 'Neutro', badgeVariant: 'gold' };
  }
  if (f.includes('sabá') || f.includes('saba') || f.includes('inquisição') || f.includes('inquisicao')) {
    return { label: 'Hostil', badgeVariant: 'blood' };
  }
  if (f.includes('camarilla') && (c.includes('ventrue') || c.includes('toreador') || c.includes('tremere'))) {
    return { label: 'Aliado', badgeVariant: 'active' };
  }
  if (f.includes('anarch') && (c.includes('brujah') || c.includes('gangrel'))) {
    return { label: 'Aliado', badgeVariant: 'active' };
  }
  return { label: 'Neutro', badgeVariant: 'gold' };
}

export default function RefugeSetupPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isPortrait = useIsPortrait();

  const [selectedZoneSlug, setSelectedZoneSlug] = useState<string | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [selectedRefugeId, setSelectedRefugeId] = useState<InitialRefugeOption['id']>('kitnet');
  const [showIntroBanner, setShowIntroBanner] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const establishMutation = useEstablishInitialHavenMutation(characterId);

  const character = characterQuery.data ?? null;
  const zones = radarQuery.data ?? [];

  const activeZoneConfig = useMemo(
    () => (selectedZoneSlug ? getZoneConfig(selectedZoneSlug) : null),
    [selectedZoneSlug],
  );

  const activeRadarZone = useMemo(() => {
    if (!activeZoneConfig) return null;
    return (
      zones.find((z) => slugifyZoneName(z.name) === activeZoneConfig.id) ??
      zones.find((z) => z.id === activeZoneConfig.id) ??
      null
    );
  }, [zones, activeZoneConfig]);

  const districts: RadarDistrictNode[] = activeRadarZone?.children ?? [];
  const selectedDistrict = useMemo(
    () => districts.find((d) => d.id === selectedDistrictId) ?? null,
    [districts, selectedDistrictId],
  );

  const selectedRefuge = useMemo(
    () => INITIAL_REFUGE_OPTIONS.find((r) => r.id === selectedRefugeId) ?? INITIAL_REFUGE_OPTIONS[0],
    [selectedRefugeId],
  );

  if (characterQuery.isLoading || radarQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Mapeando Nocturna para seu Primeiro Refúgio...
        </p>
      </div>
    );
  }

  if (character?.Haven) {
    return <Navigate to={`/personagem/${characterId}`} replace />;
  }

  const currentMoney = character?.money ?? 500;
  const remainingMoney = currentMoney - selectedRefuge.cost;
  const districtIsNature = isNatureDistrict(selectedDistrict?.name);
  const districtAttrs = selectedDistrict ? getDistrictAttributes(selectedDistrict) : {};
  const factionLabel =
    typeof districtAttrs.dominioFaccao === 'string' ? districtAttrs.dominioFaccao : undefined;
  const compatibility = resolveCompatibility(
    factionLabel,
    character?.DefinitionClan?.name,
  );

  const isSelectedRefugeInvalid =
    remainingMoney < 0 || (selectedRefuge.natureOnly && !districtIsNature);

  const handleSelectDistrict = (district: RadarDistrictNode) => {
    setErrorMsg(null);
    setSelectedDistrictId(district.id);
    if (selectedRefugeId === 'mata' && !isNatureDistrict(district.name)) {
      setSelectedRefugeId('rua');
    } else if (currentMoney < selectedRefuge.cost) {
      setSelectedRefugeId('rua');
    }
  };

  const handleConfirmHaven = () => {
    if (!selectedDistrict || isSelectedRefugeInvalid) return;
    setErrorMsg(null);
    establishMutation.mutate(
      {
        locationId: selectedDistrict.id,
        refugeTypeId: selectedRefuge.id,
      },
      {
        onSuccess: () => {
          navigate(`/personagem/${characterId}`, { replace: true });
        },
        onError: (err) => {
          setErrorMsg(extractApiError(err, 'Não foi possível estabelecer seu Refúgio.'));
        },
      },
    );
  };

  const stepNumber = activeZoneConfig ? 2 : 1;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-obsidian text-parchment select-none">
      {/* Fundo do Mapa Macro (Passo 1) ou Mapa da Zona (Passo 2) */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-obsidian">
        {stepNumber === 1 ? (
          <picture className="block h-full w-full">
            <source media="(orientation: portrait)" srcSet={NOCTURNA_MACRO_ART.mobile} />
            <img
              src={NOCTURNA_MACRO_ART.desktop}
              alt="Mapa Macro de Nocturna"
              draggable={false}
              className="h-full w-full object-cover object-center brightness-[0.84] contrast-[1.06]"
            />
          </picture>
        ) : (
          activeZoneConfig && (
            <picture className="block h-full w-full">
              <source media="(orientation: portrait)" srcSet={activeZoneConfig.mobileImage} />
              <img
                src={activeZoneConfig.desktopImage}
                alt={`Mapa de ${activeZoneConfig.name}`}
                draggable={false}
                className="h-full w-full object-cover object-center brightness-[0.86] contrast-[1.06]"
              />
            </picture>
          )
        )}
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_48%,rgba(6,5,5,0.78)_100%)]" />
      </div>

      {/* Barra Superior Limpa de Onboarding (Sem GameBottomNav) */}
      <header className="fixed top-3 left-1/2 z-30 flex w-[min(960px,calc(100vw-24px))] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-gold-antique/40 bg-obsidian/90 px-4 py-2.5 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-3 min-w-0">
          {stepNumber === 2 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedZoneSlug(null);
                setSelectedDistrictId(null);
                setErrorMsg(null);
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Trocar Zona
            </Button>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant="blood">Setup de Refúgio • Passo {stepNumber}/2</Badge>
              <span className="hidden sm:inline font-serif text-xs font-bold text-gold-bright truncate">
                {character?.name}
              </span>
            </div>
            <p className="font-sans text-[11px] text-parchment-muted truncate">
              {stepNumber === 1
                ? 'Clique em uma das 5 Zonas de São Paulo para escolher seu bairro.'
                : `${activeZoneConfig?.name} — Clique em um bairro para estabelecer seu Refúgio.`}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2 rounded-full border border-gold-antique/45 bg-charcoal/90 px-3 py-1 font-mono text-xs font-bold text-gold-bright">
          <Coins className="h-3.5 w-3.5 text-emerald-400" />
          {formatCurrencyBRL(currentMoney)}
        </div>
      </header>

      {/* Banner de Boas-Vindas Dispensável */}
      {showIntroBanner && (
        <div className="fixed top-20 left-1/2 z-30 w-[min(680px,calc(100vw-24px))] -translate-x-1/2">
          <AlertBanner variant="info" onDismiss={() => setShowIntroBanner(false)}>
            Você despertou em Nocturna com <strong>{formatCurrencyBRL(currentMoney)}</strong>.
            Escolha uma Zona e estabeleça seu primeiro Refúgio antes do amanhecer (06:00).
          </AlertBanner>
        </div>
      )}

      {/* Pins Interativos — Passo 1 (Zonas) */}
      {stepNumber === 1 && (
        <div className="fixed inset-0 z-10 pointer-events-none">
          {NOCTURNA_ZONES.map((zone) => {
            const coords = isPortrait ? zone.macro.mobile : zone.macro.desktop;
            const radarZone = zones.find((z) => slugifyZoneName(z.name) === zone.id);
            const districtCount = radarZone?.children?.length ?? 0;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  setSelectedZoneSlug(zone.id);
                  setSelectedDistrictId(null);
                  setErrorMsg(null);
                }}
                style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-1 focus:outline-none"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-gold-bright bg-obsidian/90 text-gold-bright shadow-[0_0_20px_rgba(201,160,80,0.45)] transition-transform group-hover:scale-110 group-hover:bg-blood">
                  <Compass className="h-5 w-5" />
                </span>
                <span className="rounded-lg border border-gold-antique/50 bg-obsidian/90 px-2.5 py-1 text-center backdrop-blur-sm shadow-lg">
                  <span className="block font-serif text-xs font-bold text-gold-bright whitespace-nowrap">
                    {zone.name}
                  </span>
                  <span className="block font-mono text-[10px] text-parchment-muted">
                    {districtCount} bairros
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Pins Interativos — Passo 2 (Bairros da Zona) */}
      {stepNumber === 2 && activeZoneConfig && (
        <div className="fixed inset-0 z-10 pointer-events-none">
          {districts.map((district, index) => {
            const coords = resolveDistrictPinCoords(
              activeZoneConfig.id,
              district.name,
              index,
              districts.length,
              isPortrait,
            );
            const attrs = getDistrictAttributes(district);
            const blipColor = getFactionBlipColor(
              typeof attrs.dominioFaccao === 'string' ? attrs.dominioFaccao : undefined,
            );
            const isSelected = district.id === selectedDistrictId;

            return (
              <button
                key={district.id}
                type="button"
                onClick={() => handleSelectDistrict(district)}
                style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-1 focus:outline-none"
              >
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform group-hover:scale-115',
                    isSelected
                      ? 'scale-125 border-gold-bright bg-blood text-gold-bright shadow-[0_0_22px_rgba(201,160,80,0.85)]'
                      : 'border-parchment/70 bg-obsidian/90 text-parchment shadow-md',
                  )}
                  style={!isSelected ? { borderColor: blipColor } : undefined}
                >
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <span
                  className={cn(
                    'rounded-md border px-2 py-0.5 font-sans text-[11px] font-semibold whitespace-nowrap backdrop-blur-sm shadow',
                    isSelected
                      ? 'border-gold-bright bg-obsidian text-gold-bright'
                      : 'border-lead/80 bg-obsidian/85 text-parchment',
                  )}
                >
                  {district.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Banner Inferior Fixo de Progresso */}
      {!selectedDistrict && (
        <div className="fixed bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-gold-antique/40 bg-obsidian/90 px-5 py-2 backdrop-blur-md shadow-xl">
          <p className="font-serif text-xs uppercase tracking-[0.18em] text-gold-bright whitespace-nowrap">
            {stepNumber === 1
              ? 'PASSO 1/2 • Selecione uma Zona no Mapa'
              : 'PASSO 2/2 • Selecione um Bairro para seu Refúgio'}
          </p>
        </div>
      )}

      {/* Drawer Lateral / Bottom-Sheet de Estabelecimento de Refúgio */}
      <AnimatePresence>
        {selectedDistrict && (
          <motion.aside
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="fixed right-0 top-0 bottom-0 z-40 w-full max-w-md overflow-y-auto border-l border-gold-antique/45 bg-obsidian/95 p-5 sm:p-6 backdrop-blur-xl shadow-[-16px_0_48px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-lead pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge variant={compatibility.badgeVariant}>
                    {compatibility.label}
                  </Badge>
                  {factionLabel && (
                    <Badge variant="muted">{factionLabel}</Badge>
                  )}
                </div>
                <h2 className="font-decorative text-xl font-bold text-gold-bright">
                  {selectedDistrict.name}
                </h2>
                <p className="mt-1 font-lore text-xs text-parchment-warm leading-relaxed">
                  {selectedDistrict.description ||
                    'Bairro estratégico da noite paulistana disponível para estabelecimento inicial.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Fechar seleção de bairro"
                onClick={() => setSelectedDistrictId(null)}
                className="rounded-lg border border-lead p-1.5 text-parchment-muted hover:text-gold-bright"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4">
                <AlertBanner variant="error" onDismiss={() => setErrorMsg(null)}>
                  {errorMsg}
                </AlertBanner>
              </div>
            )}

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xs font-bold uppercase tracking-widest text-gold-bright">
                  Escolha sua Moradia Inicial
                </h3>
                <span className="font-mono text-xs text-parchment-muted">
                  Saldo: {formatCurrencyBRL(currentMoney)}
                </span>
              </div>

              <div className="space-y-2.5">
                {INITIAL_REFUGE_OPTIONS.map((option) => {
                  const lockedByNature = Boolean(option.natureOnly && !districtIsNature);
                  const lockedByCost = currentMoney < option.cost;
                  const disabled = lockedByNature || lockedByCost;
                  const isChosen = selectedRefugeId === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedRefugeId(option.id)}
                      className={cn(
                        'w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-all',
                        disabled
                          ? 'border-lead/50 bg-charcoal/40 opacity-50 cursor-not-allowed'
                          : isChosen
                            ? 'border-gold-bright bg-blood/25 shadow-[0_0_16px_rgba(201,160,80,0.22)]'
                            : 'border-lead bg-charcoal/70 hover:border-gold-antique/55',
                      )}
                    >
                      <img
                        src={option.image}
                        alt={option.name}
                        className="h-16 w-20 shrink-0 rounded-lg object-cover border border-lead/80"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-sm font-bold text-gold-bright truncate">
                            {option.name}
                          </span>
                          <Badge variant={option.cost === 0 ? 'active' : 'gold'}>
                            {option.cost === 0 ? 'Grátis' : formatCurrencyBRL(option.cost)}
                          </Badge>
                        </div>
                        <p className="mt-1 font-lore text-[11px] text-parchment-warm leading-snug">
                          {option.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-parchment-muted">
                          <span className="inline-flex items-center gap-1">
                            <Shield className="h-3 w-3 text-gold-bright" />
                            Seg {option.securityLevel}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-gold-bright" />
                            Conf {option.luxuryLevel}
                          </span>
                          {lockedByNature && (
                            <span className="inline-flex items-center gap-1 text-red-300">
                              <Lock className="h-3 w-3" />
                              Apenas bairros de mata
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <Card variant="default" className="mt-5 p-4 space-y-3 border-gold-antique/35 bg-charcoal/80">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-parchment-muted">Saldo após escolha:</span>
                <span
                  className={cn(
                    'font-bold',
                    remainingMoney >= 0 ? 'text-emerald-300' : 'text-red-400',
                  )}
                >
                  {formatCurrencyBRL(remainingMoney)}
                </span>
              </div>

              <Button
                variant="blood"
                size="lg"
                className="w-full"
                disabled={isSelectedRefugeInvalid || establishMutation.isPending}
                onClick={handleConfirmHaven}
              >
                {establishMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Estabelecendo Refúgio...
                  </>
                ) : (
                  <>
                    <Home className="h-4 w-4" />
                    Estabelecer Refúgio Aqui
                  </>
                )}
              </Button>
            </Card>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
