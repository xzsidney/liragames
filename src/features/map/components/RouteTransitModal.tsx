import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Bike,
  Bus,
  Car,
  Clock,
  Eye,
  Footprints,
  HelpCircle,
  Home,
  Loader2,
  Lock,
  Navigation,
  Shield,
  Sun,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { formatCurrencyBRL } from '@/features/character/model/refugeVisuals';
import type {
  ActiveIdleMissionResponse,
  NightStatusResponse,
  RadarDistrictNode,
} from '@/features/character/types/characterDetail';
import {
  useTransitQuery,
  useTravelMutation,
} from '@/features/map/hooks/useMapActions';
import type {
  ExecuteTravelResponse,
  TransitModeId,
  TransitModeOption,
} from '@/features/map/types/mapTypes';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface RouteTransitModalProps {
  open: boolean;
  onClose: () => void;
  characterId: string;
  characterMoney: number;
  zoneName: string;
  targetDistrict: RadarDistrictNode | null;
  currentLocationId: string | null;
  currentLocationName?: string | null;
  havenLocationId: string | null;
  nightStatus: NightStatusResponse | null;
  activeMission: ActiveIdleMissionResponse | null;
  intent?: 'district' | 'return-refuge';
  onConfirmTravelSuccess: (response: ExecuteTravelResponse) => void;
  onOpenOperations: () => void;
  onOpenShelter: () => void;
}

function getModeIcon(modeId: TransitModeId) {
  switch (modeId) {
    case 'walk':
      return Footprints;
    case 'bike':
      return Bike;
    case 'transit':
      return Bus;
    case 'rideshare':
      return Car;
    case 'vehicle':
      return Shield;
  }
}

function formatDistanceLabel(km?: number): string {
  if (typeof km !== 'number') return '— km';
  return `${km.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`;
}

function formatMinutesLabel(minutes: number): string {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `+${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `+${h}h` : `+${h}h ${String(m).padStart(2, '0')}m`;
}

export function RouteTransitModal({
  open,
  onClose,
  characterId,
  characterMoney,
  zoneName,
  targetDistrict,
  currentLocationId,
  currentLocationName,
  havenLocationId,
  nightStatus,
  activeMission,
  intent = 'district',
  onConfirmTravelSuccess,
  onOpenOperations,
  onOpenShelter,
}: RouteTransitModalProps) {
  const [selectedModeId, setSelectedModeId] = useState<TransitModeId>('walk');
  const [travelError, setTravelError] = useState<string | null>(null);

  const transitQuery = useTransitQuery(
    currentLocationId,
    targetDistrict?.id,
    characterId,
    open && Boolean(targetDistrict),
  );

  const travelMutation = useTravelMutation(characterId);

  const modes: TransitModeOption[] = useMemo(
    () => transitQuery.data?.modes ?? [],
    [transitQuery.data?.modes],
  );

  useEffect(() => {
    if (!open) {
      setTravelError(null);
      return;
    }
    if (modes.length === 0) return;

    const recommended = transitQuery.data?.recommendedModeId ?? 'walk';
    const recMode = modes.find(
      (m) => m.id === recommended && m.unlocked && characterMoney >= m.cost,
    );
    const fallbackWalk = modes.find(
      (m) => m.id === 'walk' && m.unlocked && characterMoney >= m.cost,
    );
    const firstValid = modes.find((m) => m.unlocked && characterMoney >= m.cost);

    setSelectedModeId(
      recMode?.id ?? fallbackWalk?.id ?? firstValid?.id ?? 'walk',
    );
  }, [open, targetDistrict?.id, transitQuery.data?.recommendedModeId, modes, characterMoney]);

  if (!targetDistrict) return null;

  const isRumor = targetDistrict.knownStatus === 'RUMOR';
  const isTargetHaven = Boolean(havenLocationId && targetDistrict.id === havenLocationId);
  const isReturnRefuge = intent === 'return-refuge';
  const isDaytime = Boolean(nightStatus?.isDaytime);
  const isSunHazard = Boolean(nightStatus?.isSunHazardActive);
  const hasActiveMission = Boolean(activeMission);

  const selectedMode =
    modes.find((m) => m.id === selectedModeId) ?? modes[0] ?? null;
  const canAffordSelected = selectedMode
    ? characterMoney >= selectedMode.cost
    : true;
  const isTravelBlockedByState = isDaytime || isSunHazard || hasActiveMission;
  const canConfirmTravel = Boolean(
    selectedMode &&
      selectedMode.unlocked &&
      canAffordSelected &&
      !isTravelBlockedByState &&
      !transitQuery.isLoading &&
      !travelMutation.isPending,
  );

  const originLabel =
    transitQuery.data?.fromLocationName ?? currentLocationName ?? 'Posição Atual';
  const destinationLabel =
    transitQuery.data?.toLocationName ?? targetDistrict.name;

  const lockedVehicleMode = modes.find((m) => m.id === 'vehicle' && !m.unlocked);

  const handleConfirm = () => {
    if (!selectedMode || !canConfirmTravel) return;
    setTravelError(null);
    travelMutation.mutate(
      { toLocationId: targetDistrict.id, modeId: selectedMode.id },
      {
        onSuccess: (res) => {
          onConfirmTravelSuccess(res);
        },
        onError: (err) => {
          setTravelError(extractApiError(err, 'Erro ao executar deslocamento.'));
        },
      },
    );
  };

  const costText = selectedMode
    ? selectedMode.cost === 0
      ? 'Grátis'
      : formatCurrencyBRL(selectedMode.cost)
    : '—';

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!travelMutation.isPending) onClose();
      }}
      title={isReturnRefuge ? `Retorno ao Refúgio • ${targetDistrict.name}` : targetDistrict.name}
      description={
        isReturnRefuge
          ? `${zoneName} • Traçar rota de volta para seu Refúgio`
          : `${zoneName} • Planejamento de Rota Noturna`
      }
      className="max-w-2xl"
      footer={
        <>
          <Button
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={travelMutation.isPending}
          >
            Voltar
          </Button>

          <Button
            variant="blood"
            size="md"
            onClick={handleConfirm}
            disabled={!canConfirmTravel}
            className="flex-1 sm:flex-initial"
          >
            {travelMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Viajando...
              </>
            ) : isReturnRefuge ? (
              <>
                <Home className="h-4 w-4" />
                ➔ Viajar e Voltar ao Refúgio
              </>
            ) : (
              <>
                <Navigation className="h-4 w-4" />
                ➔ Viajar e Entrar no Bairro
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Badges do destino */}
        <div className="flex flex-wrap items-center gap-2">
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

          {isTargetHaven && (
            <Badge variant="gold">
              <Home className="h-3 w-3" />
              Seu Refúgio
            </Badge>
          )}

          <span className="ml-auto font-mono text-[11px] text-parchment-muted">
            Saldo: <strong className="text-gold-bright">{formatCurrencyBRL(characterMoney)}</strong>
          </span>
        </div>

        {/* Barra de Trajeto De -> Para + Distância */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-antique/35 bg-obsidian/90 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-parchment-warm min-w-0">
            <span className="text-parchment-muted">
              De: <strong className="text-parchment">{originLabel}</strong>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-bright" aria-hidden="true" />
            <span className="text-parchment-muted">
              Para: <strong className="text-gold-bright">{destinationLabel}</strong>
            </span>
          </div>

          <span className="shrink-0 rounded-full border border-cyan-500/40 bg-cyan-950/50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-cyan-200">
            {transitQuery.isLoading
              ? '... km'
              : formatDistanceLabel(transitQuery.data?.distanceKm)}
          </span>
        </div>

        {/* Seletor dos 5 Meios de Transporte */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
              Escolha o Meio de Transporte
            </span>
            <span className="font-mono text-[10px] text-parchment-muted">
              Relógio atual: {transitQuery.data?.currentHourFormatted ?? nightStatus?.currentHourFormatted ?? '20:00'}
            </span>
          </div>

          {transitQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-lead bg-obsidian/80 py-8 text-xs text-parchment-muted">
              <Loader2 className="h-4 w-4 animate-spin text-gold-bright" />
              Calculando rotas noturnas...
            </div>
          ) : transitQuery.isError ? (
            <AlertBanner variant="error">
              {extractApiError(
                transitQuery.error,
                'Não foi possível calcular os modais de transporte.',
              )}
            </AlertBanner>
          ) : (
            <div
              role="radiogroup"
              aria-label="Meios de transporte para o deslocamento"
              className="grid grid-cols-2 sm:grid-cols-5 gap-2"
            >
              {modes.map((mode) => {
                const Icon = getModeIcon(mode.id);
                const canAfford = characterMoney >= mode.cost;
                const isSelected = selectedMode?.id === mode.id;
                const isDisabled = !mode.unlocked || !canAfford || travelMutation.isPending;

                const tooltip = !mode.unlocked
                  ? mode.lockedReason ?? 'Meio de transporte bloqueado'
                  : !canAfford
                    ? `Saldo insuficiente (requer ${formatCurrencyBRL(mode.cost)})`
                    : `${mode.label} • ${formatMinutesLabel(mode.minutes)} • ${mode.cost === 0 ? 'Grátis' : formatCurrencyBRL(mode.cost)}`;

                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isDisabled}
                    title={tooltip}
                    onClick={() => {
                      setTravelError(null);
                      setSelectedModeId(mode.id);
                    }}
                    className={cn(
                      'relative flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center transition-all',
                      isDisabled
                        ? 'border-lead/60 bg-obsidian/60 opacity-50 cursor-not-allowed'
                        : isSelected
                          ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_16px_rgba(34,211,238,0.22)] cursor-pointer'
                          : 'border-lead bg-obsidian/85 hover:border-gold-antique/55 hover:bg-charcoal cursor-pointer',
                      !canAfford && mode.unlocked && 'border-red-500/45',
                    )}
                  >
                    {!mode.unlocked && (
                      <Lock
                        className="absolute top-1.5 right-1.5 h-3 w-3 text-amber-300"
                        aria-hidden="true"
                      />
                    )}

                    <Icon
                      className={cn(
                        'h-4 w-4',
                        isSelected
                          ? 'text-cyan-300'
                          : !mode.unlocked
                            ? 'text-parchment-muted'
                            : 'text-gold-bright',
                      )}
                      aria-hidden="true"
                    />

                    <span className="font-serif text-[10.5px] font-bold text-parchment leading-tight">
                      {mode.label}
                    </span>

                    <span className="font-mono text-[10px] font-bold text-cyan-200">
                      {formatMinutesLabel(mode.minutes)}
                    </span>

                    <span
                      className={cn(
                        'font-mono text-[9.5px]',
                        !mode.unlocked
                          ? 'text-amber-300'
                          : !canAfford
                            ? 'text-red-300'
                            : mode.cost === 0
                              ? 'text-emerald-300'
                              : 'text-gold-bright',
                      )}
                    >
                      {!mode.unlocked
                        ? 'Bloqueado'
                        : !canAfford
                          ? 'Saldo insuf.'
                          : mode.cost === 0
                            ? 'Grátis'
                            : formatCurrencyBRL(mode.cost)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {lockedVehicleMode?.lockedReason && (
            <p className="flex items-center gap-1.5 font-sans text-[11px] text-parchment-muted">
              <Lock className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{lockedVehicleMode.lockedReason}.</span>
            </p>
          )}
        </div>

        {/* Resumo em 3 Colunas */}
        {selectedMode && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-lead bg-obsidian/90 p-3">
                <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                  Tempo Gasto
                </span>
                <strong className="mt-1 block font-serif text-sm sm:text-base font-bold text-parchment">
                  {formatMinutesLabel(selectedMode.minutes)}
                </strong>
              </div>

              <div className="rounded-xl border border-lead bg-obsidian/90 p-3">
                <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                  Chegada Prevista
                </span>
                <strong
                  className={cn(
                    'mt-1 block font-mono text-sm sm:text-base font-bold',
                    selectedMode.crossesSunrise ? 'text-red-300' : 'text-cyan-200',
                  )}
                >
                  {selectedMode.arrivalHourFormatted}
                </strong>
              </div>

              <div className="rounded-xl border border-lead bg-obsidian/90 p-3">
                <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                  Custo
                </span>
                <strong
                  className={cn(
                    'mt-1 block font-mono text-sm sm:text-base font-bold',
                    canAffordSelected ? 'text-gold-bright' : 'text-red-400',
                  )}
                >
                  {costText}
                </strong>
              </div>
            </div>

            {/* Nota Contextual */}
            <div className="rounded-xl border border-lead/80 bg-obsidian/75 px-3.5 py-2.5 text-xs text-parchment-warm leading-relaxed">
              {selectedMode.note}
            </div>

            {selectedMode.crossesSunrise && !isDaytime && !isSunHazard && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-400/60 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  <strong>Atenção Solar:</strong> este deslocamento atinge as{' '}
                  <strong>06:00</strong> (amanhecer). Ao chegar, busque abrigo imediatamente!
                </span>
              </div>
            )}
          </>
        )}

        {/* Alertas bloqueantes */}
        {(isDaytime || isSunHazard) && (
          <AlertBanner variant="error" title="Sol Ativo em Nocturna (06:00)">
            <div className="space-y-2">
              <p>
                {isSunHazard
                  ? 'Você está exposto ao sol nas ruas. Não é possível realizar deslocamentos comuns — procure um abrigo imediatamente.'
                  : 'Ainda é dia em Nocturna. Desperte para uma Nova Noite antes de sair às ruas.'}
              </p>
              <Button variant="gold" size="sm" onClick={onOpenShelter}>
                <BedDouble className="h-3.5 w-3.5" />
                Abrir Abrigos Temporários
              </Button>
            </div>
          </AlertBanner>
        )}

        {hasActiveMission && !isDaytime && !isSunHazard && (
          <AlertBanner variant="info" title="Operação em Curso">
            <div className="space-y-2">
              <p>
                Seu Membro está realizando{' '}
                <strong>
                  {activeMission?.currentReport?.title ??
                    activeMission?.DefinitionMissionIdle?.title ??
                    'uma operação'}
                </strong>
                . Conclua ou aborte a operação antes de viajar.
              </p>
              <Button variant="gold" size="sm" onClick={onOpenOperations}>
                <Clock className="h-3.5 w-3.5" />
                Ver Operação Ativa
              </Button>
            </div>
          </AlertBanner>
        )}

        {travelError && <AlertBanner variant="error">{travelError}</AlertBanner>}

        {isSunHazard && (
          <div className="flex items-center gap-2 text-[11px] font-mono text-red-300">
            <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Dica: use Abrigo Temporário ou Retorno de Emergência ao Refúgio.</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
