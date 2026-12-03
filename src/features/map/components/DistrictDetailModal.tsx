import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BedDouble,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Eye,
  HelpCircle,
  Home,
  Loader2,
  MapPin,
  Navigation,
  Search,
  Sun,
} from 'lucide-react';
import {
  getDistrictAttributes,
  getFactionBlipColor,
} from '@/features/character/model/radarMapping';
import type {
  ActiveIdleMissionResponse,
  NightStatusResponse,
  RadarDistrictNode,
} from '@/features/character/types/characterDetail';
import { useTransitQuery } from '@/features/map/hooks/useMapActions';
import { parseDistrictDifficultyEntries } from '@/features/map/model/mapHelpers';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface DistrictDetailModalProps {
  open: boolean;
  onClose: () => void;
  characterId: string;
  zoneName: string;
  district: RadarDistrictNode | null;
  currentLocationId: string | null;
  havenLocationId: string | null;
  nightStatus: NightStatusResponse | null;
  activeMission: ActiveIdleMissionResponse | null;
  isStartingExplore: boolean;
  justDispatchedTitle: string | null;
  errorMessage: string | null;
  onStartExploreRun: (districtId: string) => void;
  onOpenOperations: () => void;
  onOpenShelter: () => void;
}

export function DistrictDetailModal({
  open,
  onClose,
  characterId,
  zoneName,
  district,
  currentLocationId,
  havenLocationId,
  nightStatus,
  activeMission,
  isStartingExplore,
  justDispatchedTitle,
  errorMessage,
  onStartExploreRun,
  onOpenOperations,
  onOpenShelter,
}: DistrictDetailModalProps) {
  const isHere = Boolean(district && currentLocationId && district.id === currentLocationId);
  const isHaven = Boolean(district && havenLocationId && district.id === havenLocationId);
  const isRumor = district?.knownStatus === 'RUMOR';

  const isDaytime = Boolean(nightStatus?.isDaytime);
  const isSunHazard = Boolean(nightStatus?.isSunHazardActive);
  const hoursRemaining = nightStatus?.hoursRemaining ?? 10;
  const isLowNightTime = hoursRemaining <= 2 || isSunHazard || isDaytime;

  const transitQuery = useTransitQuery(
    currentLocationId,
    district?.id,
    characterId,
    open && Boolean(district) && !isHere,
  );

  const attrs = useMemo(
    () => (district ? getDistrictAttributes(district) : {}),
    [district],
  );
  const factionColor = getFactionBlipColor(attrs.dominio_faccao);
  const difficultyEntries = useMemo(
    () => parseDistrictDifficultyEntries(attrs.dificuldades),
    [attrs.dificuldades],
  );

  if (!district) return null;

  const transitData = transitQuery.data;
  const estimatedNightMinutesAfterTransit =
    (nightStatus?.nightMinutesSpent ?? 0) + (transitData?.transitMinutesInGame ?? 0);
  const willReachDawnOnTransit =
    !isDaytime && Boolean(transitData) && estimatedNightMinutesAfterTransit >= 600;

  const catalogMissionsCount = (district.missions ?? []).filter(
    (m) => m.category !== 'RECON' && m.category !== 'EXPLORE',
  ).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={district.name}
      description={`${zoneName} • Dossiê Territorial & Ações de Campo`}
      className="max-w-4xl"
      footer={
        <Button variant="outline" size="md" onClick={onClose}>
          ← Voltar ao Mapa
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Badges do Cabeçalho */}
        <div className="flex flex-wrap items-center gap-2">
          {isHere && (
            <Badge variant="active" pulseDot>
              <MapPin className="h-3 w-3" />
              Você Está Aqui
            </Badge>
          )}
          {isHaven && (
            <Badge variant="gold">
              <Home className="h-3 w-3" />
              Seu Refúgio
            </Badge>
          )}
          <Badge variant={isRumor ? 'muted' : 'emerald'}>
            {isRumor ? (
              <>
                <HelpCircle className="h-3 w-3" />
                Névoa de Guerra
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" />
                Explorado
              </>
            )}
          </Badge>
          {!isRumor && district.worldState && district.worldState.heatLevel > 0 && (
            <Badge variant="blood">
              <AlertTriangle className="h-3 w-3" />
              Alerta Policial (Heat {district.worldState.heatLevel}/5) • +{district.worldState.difficultyPenalty} Dif.
            </Badge>
          )}
          <span className="ml-auto font-mono text-[11px] text-parchment-muted">
            Relógio:{' '}
            <strong className="text-gold-bright">
              {nightStatus?.currentHourFormatted ?? '20:00'}
            </strong>
          </span>
        </div>

        {/* Barra de Previsão de Trânsito */}
        <div
          className={cn(
            'rounded-xl border px-3.5 py-2.5 text-xs',
            isHere
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100'
              : willReachDawnOnTransit
                ? 'border-amber-400/55 bg-amber-950/35 text-amber-100'
                : 'border-cyan-500/35 bg-obsidian/90 text-parchment-warm',
          )}
        >
          {isHere ? (
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                Você já se encontra em <strong>{district.name}</strong> (deslocamento local em
                rondas: +10 min no Relógio Noturno).
              </span>
            </div>
          ) : transitQuery.isLoading ? (
            <div className="flex items-center gap-2 text-parchment-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
              <span>Calculando rota de deslocamento noturno...</span>
            </div>
          ) : transitQuery.isError ? (
            <div className="flex items-center gap-2 text-parchment-muted">
              <Compass className="h-4 w-4 shrink-0 text-parchment-muted" />
              <span>Previsão de trânsito indisponível no momento.</span>
            </div>
          ) : transitData ? (
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Navigation className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span>
                  Deslocamento estimado a partir de{' '}
                  <strong>{transitData.fromLocationName}</strong>:{' '}
                  <strong className="font-mono text-gold-bright">
                    +{transitData.transitMinutesInGame} min
                  </strong>{' '}
                  no Relógio Noturno (
                  {transitData.isSameDistrict
                    ? 'Mesmo Bairro'
                    : transitData.isSameZone
                      ? 'Mesma Zona'
                      : 'Outra Zona'}
                  ).
                </span>
              </div>
              {willReachDawnOnTransit && (
                <p className="font-sans text-[11px] text-amber-200 pl-6">
                  ⚠ Atenção: somando a ronda após o trajeto, o ciclo pode atingir o amanhecer
                  (06:00).
                </p>
              )}
            </div>
          ) : null}
        </div>

        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}

        {/* Banner de confirmação pós-despacho */}
        {justDispatchedTitle && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-500/50 bg-emerald-950/35 p-3.5">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-serif text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Ronda Iniciada
                </p>
                <p className="font-sans text-xs text-parchment-warm">
                  <strong>{justDispatchedTitle}</strong> está em execução nas sombras.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button variant="gold" size="sm" onClick={onOpenOperations}>
                <Clock className="h-3.5 w-3.5" />
                Acompanhar Agora
              </Button>
            </div>
          </div>
        )}

        {/* LAYOUT 2 COLUNAS PC-FIRST */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* COLUNA ESQUERDA: DOSSIÊ TERRITORIAL */}
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-xl border border-lead bg-obsidian/90 p-4 space-y-3">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
                Dossiê Territorial
              </span>

              {/* Domínio de Facção */}
              <div className="flex items-center gap-2.5 rounded-xl border border-lead bg-charcoal/85 px-3 py-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: factionColor,
                    boxShadow: `0 0 10px ${factionColor}`,
                  }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                    Domínio de Facção
                  </span>
                  <strong className="block font-serif text-xs sm:text-sm text-parchment leading-snug">
                    {attrs.dominio_faccao ?? (isRumor ? 'Desconhecido (Boato)' : 'Setor Não Reivindicado')}
                  </strong>
                </div>
              </div>

              {/* Grid 2x2 */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                  <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                    Riqueza
                  </span>
                  <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment">
                    {attrs.riqueza ?? (isRumor ? '???' : '—')}
                  </strong>
                </div>
                <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                  <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                    Criminalidade
                  </span>
                  <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment">
                    {attrs.criminalidade ?? (isRumor ? '???' : '—')}
                  </strong>
                </div>
                <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                  <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                    Segurança Pública
                  </span>
                  <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment leading-snug">
                    {attrs.seguranca_publica ?? attrs.presenca_policial ?? (isRumor ? '???' : '—')}
                  </strong>
                </div>
                <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                  <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                    Visibilidade Midiática
                  </span>
                  <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment">
                    {attrs.visibilidade_midiatica ?? (isRumor ? '???' : '—')}
                  </strong>
                </div>
              </div>

              {/* Dificuldades */}
              {difficultyEntries.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-parchment-muted">
                    Dificuldades Locais
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {difficultyEntries.map((item) => (
                      <span
                        key={item.key}
                        className="inline-flex items-center gap-1 rounded-md border border-gold-antique/30 bg-charcoal px-2 py-0.5 font-mono text-[10px] text-parchment-warm"
                      >
                        <span>{item.label}:</span>
                        <strong className="text-gold-bright">{item.value}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Descrição */}
              <div className="border-t border-lead/80 pt-2.5">
                <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-parchment-muted mb-1">
                  Atmosfera &amp; Notas
                </span>
                <p className="font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                  {attrs.descricao ??
                    attrs.clima_narrativo ??
                    district.description ??
                    `Distrito de ${zoneName}. Ruas vigiadas pelas forças locais.`}
                </p>
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA: AÇÕES DE CAMPO LIMPAS */}
          <div className="lg:col-span-7 space-y-3">
            {/* Ação Principal: Ronda Surpresa */}
            <div className="rounded-xl border border-gold-antique/45 bg-gradient-to-br from-blood-deep/35 via-obsidian to-obsidian p-5 space-y-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-bright">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  Ação de Campo • Ronda Imprevisível
                </span>
                <h3 className="font-serif text-lg font-bold text-parchment">
                  Explorar {district.name}
                </h3>
                <p className="font-lore text-sm text-parchment-warm leading-relaxed">
                  Caminhe pelas ruas, converse com informantes e vasculhe prédios. Você não sabe
                  o que vai encontrar: novas pistas, aliados, dinheiro e itens — ou emboscadas e
                  prejuízos.
                </p>
                {isRumor && (
                  <p className="rounded-lg border border-cyan-500/35 bg-cyan-950/25 px-3 py-2 font-sans text-xs text-cyan-100">
                    ✦ Explorar com sucesso também remove a <strong>Névoa de Guerra</strong>{' '}
                    deste distrito e libera seus contratos no Quadro Tático.
                  </p>
                )}
                <p className="font-mono text-[11px] text-parchment-muted">
                  Duração: ~2 min reais • Avança +2h no Relógio Noturno (+ trânsito)
                </p>
              </div>

              {(isDaytime || isSunHazard) && (
                <AlertBanner variant="error" title="Sol Ativo (06:00)">
                  Não é possível sair às ruas durante o dia. Utilize um abrigo temporário abaixo.
                </AlertBanner>
              )}

              {activeMission && !isDaytime && !isSunHazard && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/45 bg-cyan-950/25 px-3.5 py-2.5 text-xs">
                  <span className="text-cyan-100">
                    Operação em curso:{' '}
                    <strong>
                      {activeMission.currentReport?.title ??
                        activeMission.DefinitionMissionIdle?.title}
                    </strong>
                  </span>
                  <Button variant="gold" size="sm" onClick={onOpenOperations}>
                    <Clock className="h-3.5 w-3.5" />
                    Acompanhar
                  </Button>
                </div>
              )}

              <Button
                variant="blood"
                size="lg"
                onClick={() => onStartExploreRun(district.id)}
                disabled={
                  isStartingExplore || Boolean(activeMission) || isDaytime || isSunHazard
                }
                className="w-full"
              >
                {isStartingExplore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saindo às Ruas...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    🔍 Explorar Bairro (Ronda Surpresa)
                  </>
                )}
              </Button>
            </div>

            {/* Resumo Discreto de Contratos do Bairro */}
            {!isRumor && (
              <div className="rounded-xl border border-lead bg-obsidian/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
                    Contratos Catalogados
                  </span>
                  <p className="font-sans text-xs text-parchment-warm">
                    <strong className="text-gold-bright">{catalogMissionsCount}</strong>{' '}
                    {catalogMissionsCount === 1 ? 'missão planejada' : 'missões planejadas'}{' '}
                    catalogada{catalogMissionsCount === 1 ? '' : 's'} nos Graus I–IV para este
                    território.
                  </p>
                </div>
                <Link
                  to={`/personagem/${characterId}/operacoes?district=${district.id}`}
                  onClick={onClose}
                  className={buttonVariants({
                    variant: 'gold',
                    size: 'sm',
                    className: 'shrink-0',
                  })}
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  📋 Planejar no Refúgio
                </Link>
              </div>
            )}

            {/* Ações Secundárias Limpas */}
            <div className="rounded-xl border border-lead bg-obsidian/90 p-4 space-y-2.5">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
                Ações Secundárias
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Link
                  to={`/personagem/${characterId}/cronicas`}
                  onClick={onClose}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'md',
                    className: 'w-full',
                  })}
                >
                  <BookOpen className="h-4 w-4" />
                  ◈ Crônica Solo
                </Link>

                <button
                  type="button"
                  onClick={onOpenShelter}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-serif text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                    isLowNightTime
                      ? 'border-amber-400/75 bg-blood-deep/85 text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.28)] hover:bg-blood'
                      : 'border-gold-antique/50 bg-charcoal text-gold-bright hover:border-gold-bright hover:bg-surface',
                  )}
                >
                  {isLowNightTime ? (
                    <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  ) : (
                    <BedDouble className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Abrigo</span>
                  {isLowNightTime && (
                    <Sun className="h-3.5 w-3.5 text-red-300" aria-hidden="true" />
                  )}
                </button>

                <Link
                  to={`/personagem/${characterId}`}
                  onClick={onClose}
                  className={buttonVariants({
                    variant: isHaven ? 'gold' : 'outline',
                    size: 'md',
                    className: 'w-full',
                  })}
                >
                  <Home className="h-4 w-4" />
                  Refúgio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
