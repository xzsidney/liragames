import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  Dices,
  Flame,
  Home,
  Loader2,
  Moon,
  Rat,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Users,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { formatCurrencyBRL } from '@/features/character/model/refugeVisuals';
import type {
  AwakenNewNightResponse,
  CharacterDetail,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import { HOTEL_TIERS_CATALOG } from '@/features/map/data/nocturnaMapConfig';
import {
  useAwakenNewNightMutation,
  useBookHotelMutation,
  useEmergencyShelterMutation,
  useHuntSewerRatsMutation,
  useReturnToHavenMutation,
} from '@/features/map/hooks/useMapActions';
import { hasAllyNetwork } from '@/features/map/model/mapHelpers';
import type {
  BookHotelResponse,
  HotelTierStars,
  HuntSewerRatsResponse,
  TakeEmergencyShelterResponse,
} from '@/features/map/types/mapTypes';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

type ShelterTab = 'hotels' | 'sewers' | 'haven';

export interface TemporaryShelterModalProps {
  open: boolean;
  onClose: () => void;
  characterId: string;
  character: CharacterDetail;
  nightStatus: NightStatusResponse | null;
  currentDistrictName?: string | null;
  havenDistrictName?: string | null;
  isAwayFromHaven: boolean;
  onFeedback?: (feedback: {
    variant: 'success' | 'error' | 'info';
    message: string;
  }) => void;
}

export function TemporaryShelterModal({
  open,
  onClose,
  characterId,
  character,
  nightStatus,
  currentDistrictName,
  havenDistrictName,
  isAwayFromHaven,
  onFeedback,
}: TemporaryShelterModalProps) {
  const [activeTab, setActiveTab] = useState<ShelterTab>('hotels');
  const [bookingStars, setBookingStars] = useState<HotelTierStars | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [hotelResult, setHotelResult] = useState<BookHotelResponse | null>(null);
  const [ratsResult, setRatsResult] = useState<HuntSewerRatsResponse | null>(null);
  const [shelterResult, setShelterResult] =
    useState<TakeEmergencyShelterResponse | null>(null);
  const [havenReturnMessage, setHavenReturnMessage] = useState<string | null>(null);
  const [awakenResult, setAwakenResult] = useState<AwakenNewNightResponse | null>(null);

  const bookHotelMutation = useBookHotelMutation(characterId);
  const huntRatsMutation = useHuntSewerRatsMutation(characterId);
  const emergencyShelterMutation = useEmergencyShelterMutation(characterId);
  const returnHavenMutation = useReturnToHavenMutation(characterId);
  const awakenMutation = useAwakenNewNightMutation(characterId);

  const isAnyPending =
    bookHotelMutation.isPending ||
    huntRatsMutation.isPending ||
    emergencyShelterMutation.isPending ||
    returnHavenMutation.isPending ||
    awakenMutation.isPending;

  const isSunHazard = Boolean(nightStatus?.isSunHazardActive);
  const isDaytime = Boolean(nightStatus?.isDaytime);
  const isResting = Boolean(nightStatus?.isRestingInHaven);
  const money = character.money ?? 0;
  const hunger = character.hunger ?? 1;
  const wpDamage = character.willpowerDamageSuperficial ?? 0;
  const hasAllies = hasAllyNetwork(character);

  const clearFeedbackState = () => {
    setActionError(null);
    setAwakenResult(null);
  };

  const handleBookHotel = (stars: HotelTierStars) => {
    clearFeedbackState();
    setBookingStars(stars);
    bookHotelMutation.mutate(stars, {
      onSuccess: (res) => {
        setHotelResult(res);
        if (!res.success) {
          setActionError(res.message);
          return;
        }
        onFeedback?.({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setActionError(extractApiError(err, 'Erro ao reservar quarto blackout.'));
      },
      onSettled: () => {
        setBookingStars(null);
      },
    });
  };

  const handleBreachSewer = () => {
    clearFeedbackState();
    emergencyShelterMutation.mutate('BREACH_SEWER', {
      onSuccess: (res) => {
        setShelterResult(res);
        if (!res.success) {
          setActionError(res.message);
          return;
        }
        onFeedback?.({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setActionError(extractApiError(err, 'Erro ao forçar entrada nos esgotos.'));
      },
    });
  };

  const handleHuntRats = () => {
    clearFeedbackState();
    huntRatsMutation.mutate(undefined, {
      onSuccess: (res) => {
        setRatsResult(res);
        onFeedback?.({
          variant: res.success ? 'success' : 'info',
          message: res.message,
        });
      },
      onError: (err) => {
        setActionError(extractApiError(err, 'Erro ao caçar ratos nos esgotos.'));
      },
    });
  };

  const handleReturnToHaven = () => {
    clearFeedbackState();
    returnHavenMutation.mutate(undefined, {
      onSuccess: () => {
        const msg = `Retorno concluído ao Refúgio em ${havenDistrictName ?? 'Nocturna'}.`;
        setHavenReturnMessage(msg);
        onFeedback?.({ variant: 'success', message: msg });
      },
      onError: (err) => {
        setActionError(extractApiError(err, 'Erro ao retornar ao Refúgio.'));
      },
    });
  };

  const handleAllyHaven = () => {
    clearFeedbackState();
    emergencyShelterMutation.mutate('ALLY_HAVEN', {
      onSuccess: (res) => {
        setShelterResult(res);
        if (!res.success) {
          setActionError(res.message);
          return;
        }
        onFeedback?.({ variant: 'success', message: res.message });
      },
      onError: (err) => {
        setActionError(extractApiError(err, 'Erro ao contatar aliados por abrigo.'));
      },
    });
  };

  const handleAwakenNewNight = () => {
    setActionError(null);
    awakenMutation.mutate(undefined, {
      onSuccess: (res) => {
        setAwakenResult(res);
        onFeedback?.({
          variant: res.rouseSuccess ? 'success' : 'info',
          message: res.rouseSuccess
            ? `Nova noite iniciada às 20:00 (Rouse ${res.diceRoll}: Fome estável).`
            : `Nova noite iniciada às 20:00 (Rouse ${res.diceRoll}: +1 Fome).`,
        });
      },
      onError: (err) => {
        setActionError(extractApiError(err, 'Erro ao despertar para nova noite.'));
      },
    });
  };

  const hasShelteredAction = Boolean(
    isResting ||
      hotelResult?.success ||
      ratsResult ||
      shelterResult?.success ||
      havenReturnMessage,
  );

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!isAnyPending) onClose();
      }}
      title="Abrigos Temporários & Emergência Solar"
      description={
        currentDistrictName
          ? `Posição atual: ${currentDistrictName} • Proteja-se antes do amanhecer (06:00)`
          : 'Proteja-se contra a luz solar e recupere forças fora do Refúgio'
      }
      className="max-w-2xl"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose} disabled={isAnyPending}>
            Fechar
          </Button>
          {hasShelteredAction && (
            <Button
              variant="blood"
              size="md"
              onClick={handleAwakenNewNight}
              disabled={isAnyPending}
            >
              {awakenMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Rolando Rouse Check...
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  Despertar Nova Noite (Rouse Check)
                </>
              )}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {/* Barra de Vitais e Relógio */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-lead bg-obsidian/90 p-3 text-center">
          <div>
            <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
              Relógio
            </span>
            <strong
              className={cn(
                'mt-0.5 block font-mono text-sm',
                isSunHazard ? 'text-red-400' : isDaytime ? 'text-amber-300' : 'text-gold-bright',
              )}
            >
              {nightStatus?.currentHourFormatted ?? '20:00'}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
              Saldo
            </span>
            <strong className="mt-0.5 block font-mono text-sm text-gold-bright">
              {formatCurrencyBRL(money)}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
              Fome
            </span>
            <strong
              className={cn(
                'mt-0.5 block font-mono text-sm',
                hunger >= 5 ? 'text-red-400' : 'text-parchment',
              )}
            >
              {hunger}/5
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
              Dano Vontade
            </span>
            <strong className="mt-0.5 block font-mono text-sm text-parchment">
              {wpDamage} sup.
            </strong>
          </div>
        </div>

        {isSunHazard && (
          <AlertBanner variant="error" title="Perigo Solar Ativo (06:00)">
            Você está exposto nas ruas sob o sol de Nocturna. Reserve um quarto blackout,
            esconda-se nos esgotos ou acione sua rede imediatamente.
          </AlertBanner>
        )}

        {actionError && <AlertBanner variant="error">{actionError}</AlertBanner>}

        {/* Abas */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-lead bg-obsidian p-1">
          {(
            [
              { id: 'hotels', label: 'Hotéis Blackout', icon: BedDouble },
              { id: 'sewers', label: 'Esgotos Nosferatu', icon: Rat },
              { id: 'haven', label: 'Refúgio / Aliados', icon: Home },
            ] as const
          ).map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActionError(null);
                  setActiveTab(tab.id);
                }}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 font-serif text-[10.5px] sm:text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                  active
                    ? 'bg-blood text-white'
                    : 'text-parchment-muted hover:text-gold-bright',
                )}
              >
                <TabIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ABA 1: HOTÉIS & MOTÉIS BLACKOUT */}
        {activeTab === 'hotels' && (
          <div className="space-y-3">
            {hotelResult?.success && (
              <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/35 p-3.5 space-y-2">
                <div className="flex items-center gap-2 font-serif text-xs font-bold text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>{hotelResult.hotelName}</span>
                </div>
                <p className="font-sans text-xs text-parchment-warm">{hotelResult.message}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="muted">Pago: {formatCurrencyBRL(hotelResult.moneySpent)}</Badge>
                  {hotelResult.willpowerHealed > 0 && (
                    <Badge variant="gold">+{hotelResult.willpowerHealed} Vontade</Badge>
                  )}
                  {hotelResult.hungerReduced > 0 && (
                    <Badge variant="blood">-{hotelResult.hungerReduced} Fome</Badge>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {HOTEL_TIERS_CATALOG.map((tier) => {
                const canAfford = money >= tier.cost;
                const isBookingThis = bookingStars === tier.stars;

                return (
                  <div
                    key={tier.stars}
                    className={cn(
                      'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border bg-obsidian/85 p-3.5 transition-colors',
                      canAfford
                        ? 'border-lead hover:border-gold-antique/50'
                        : 'border-lead/60 opacity-70',
                    )}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-0.5 text-gold-bright">
                          {Array.from({ length: tier.stars }, (_, i) => (
                            <Star
                              key={i}
                              className="h-3 w-3 fill-gold-bright text-gold-bright"
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-parchment">
                          {tier.name}
                        </h4>
                      </div>

                      <p className="font-sans text-xs text-parchment-muted leading-relaxed">
                        {tier.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <Badge variant="gold">{formatCurrencyBRL(tier.cost)}</Badge>
                        <Badge variant="emerald">+{tier.willpowerHeal} Vontade</Badge>
                        {tier.hungerBonus > 0 && (
                          <Badge variant="blood">-{tier.hungerBonus} Fome</Badge>
                        )}
                      </div>
                    </div>

                    <Button
                      variant={canAfford ? 'gold' : 'outline'}
                      size="sm"
                      disabled={!canAfford || isAnyPending}
                      onClick={() => handleBookHotel(tier.stars)}
                      className="shrink-0 sm:min-w-[140px]"
                    >
                      {isBookingThis ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Reservando...
                        </>
                      ) : canAfford ? (
                        'Reservar Quarto'
                      ) : (
                        'Saldo Insuficiente'
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ABA 2: ESGOTOS NOSFERATU */}
        {activeTab === 'sewers' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-lead bg-obsidian/85 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-serif text-sm font-bold text-gold-bright">
                    Invadir Galerias Subterrâneas
                  </h4>
                  <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed">
                    Arranca a tampa de ferro para se ocultar do sol nos túneis úmidos. Teste no
                    servidor: <strong>Força + Ladroagem (Dif. 6)</strong>. Em caso de falha,
                    você sofre <strong>+1 Dano Agravado</strong> solar.
                  </p>
                </div>
                <Badge variant="emerald" className="shrink-0">
                  Gratuito
                </Badge>
              </div>

              <Button
                variant="outline"
                size="md"
                onClick={handleBreachSewer}
                disabled={isAnyPending}
                className="w-full"
              >
                {emergencyShelterMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Forçando bueiro...
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4 text-emerald-300" />
                    Invadir Galerias Subterrâneas
                  </>
                )}
              </Button>
            </div>

            <div className="rounded-xl border border-lead bg-obsidian/85 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-serif text-sm font-bold text-gold-bright">
                    Caçar Ratos no Lodo
                  </h4>
                  <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed">
                    Teste no servidor: <strong>Destreza + Furtividade</strong>. Ideal quando
                    a Fome atinge <strong>5/5</strong> (sangue animal aplaca o frenesi imediato
                    reduzindo para Fome 4) e abriga o vampiro nas galerias.
                  </p>
                </div>
                <Badge variant={hunger >= 5 ? 'blood' : 'muted'} className="shrink-0">
                  Fome {hunger}/5
                </Badge>
              </div>

              <Button
                variant="blood"
                size="md"
                onClick={handleHuntRats}
                disabled={isAnyPending}
                className="w-full"
              >
                {huntRatsMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Rastreando no escuro...
                  </>
                ) : (
                  <>
                    <Rat className="h-4 w-4" />
                    Caçar Ratos no Lodo
                  </>
                )}
              </Button>

              {ratsResult && (
                <div
                  className={cn(
                    'rounded-xl border p-3.5 space-y-2.5',
                    ratsResult.success
                      ? 'border-emerald-500/45 bg-emerald-950/30'
                      : 'border-red-500/45 bg-blood-deep/40',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-serif text-xs font-bold text-parchment">
                      <Dices className="h-4 w-4 text-gold-bright" />
                      Rolagem: {ratsResult.successes}{' '}
                      {ratsResult.successes === 1 ? 'sucesso' : 'sucessos'}
                    </span>
                    {ratsResult.hungerReduced && (
                      <Badge variant="emerald">Fome reduzida para 4/5</Badge>
                    )}
                  </div>

                  {ratsResult.diceRolls.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {ratsResult.diceRolls.map((roll, idx) => {
                        const hit = roll >= 6;
                        return (
                          <span
                            key={idx}
                            className={cn(
                              'inline-flex h-7 w-7 items-center justify-center rounded-md border font-mono text-xs font-bold',
                              hit
                                ? 'border-emerald-400/70 bg-emerald-950/80 text-emerald-200'
                                : 'border-lead bg-charcoal text-parchment-muted',
                            )}
                          >
                            {roll}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <p className="font-sans text-xs text-parchment-warm">{ratsResult.message}</p>
                </div>
              )}
            </div>

            {shelterResult && (
              <AlertBanner variant={shelterResult.success ? 'success' : 'error'}>
                {shelterResult.message}
              </AlertBanner>
            )}
          </div>
        )}

        {/* ABA 3: REFÚGIO / ALIADOS */}
        {activeTab === 'haven' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-lead bg-obsidian/85 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-serif text-sm font-bold text-gold-bright">
                    Retornar ao Refúgio
                  </h4>
                  <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed">
                    Recuar fisicamente para o seu Refúgio em{' '}
                    <strong>{havenDistrictName ?? 'Nocturna'}</strong>.
                  </p>
                </div>
                <Badge variant={isAwayFromHaven ? 'gold' : 'emerald'}>
                  {isAwayFromHaven ? 'Fora de Casa' : 'No Refúgio'}
                </Badge>
              </div>

              {(isSunHazard || isDaytime) && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/60 bg-blood-deep/65 px-3 py-2 text-xs text-red-100">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <span>
                    <strong>Penalidade Solar ao Retornar de Dia:</strong> atravessar Nocturna
                    após as 06:00 causa <strong>+1 Dano Agravado</strong>,{' '}
                    <strong>+1 Fome</strong> e <strong>+1 Dano Superficial em Vontade</strong>.
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant={isSunHazard ? 'blood' : 'gold'}
                  size="md"
                  onClick={handleReturnToHaven}
                  disabled={isAnyPending}
                  className="flex-1"
                >
                  {returnHavenMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Retornando...
                    </>
                  ) : (
                    <>
                      <Home className="h-4 w-4" />
                      Retornar ao Refúgio
                    </>
                  )}
                </Button>

                <Link
                  to={`/personagem/${characterId}`}
                  onClick={onClose}
                  className={buttonVariants({ variant: 'outline', size: 'md' })}
                >
                  Abrir Tela do Refúgio
                </Link>
              </div>

              {havenReturnMessage && (
                <AlertBanner variant="success">{havenReturnMessage}</AlertBanner>
              )}
            </div>

            <div className="rounded-xl border border-lead bg-obsidian/85 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-serif text-sm font-bold text-gold-bright">
                    Pedir Abrigo a Aliados
                  </h4>
                  <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed">
                    Solicita refúgio diurno temporário em um porão seguro de sua rede de{' '}
                    <strong>Aliados, Mentor ou Contatos</strong>.
                  </p>
                </div>
                <Badge variant={hasAllies ? 'emerald' : 'muted'}>
                  {hasAllies ? 'Rede Disponível' : 'Sem Contatos'}
                </Badge>
              </div>

              <Button
                variant="outline"
                size="md"
                onClick={handleAllyHaven}
                disabled={isAnyPending}
                className="w-full"
              >
                {emergencyShelterMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Acionando rede...
                  </>
                ) : (
                  <>
                    <Users className="h-4 w-4 text-sky-300" />
                    Pedir Abrigo a Aliados
                  </>
                )}
              </Button>

              {shelterResult && (
                <AlertBanner variant={shelterResult.success ? 'success' : 'error'}>
                  {shelterResult.message}
                </AlertBanner>
              )}
            </div>
          </div>
        )}

        {/* RESULTADO DO ROUSE CHECK AO DESPERTAR */}
        {awakenResult && (
          <div
            className={
              awakenResult.rouseSuccess
                ? 'rounded-xl border border-emerald-500/50 bg-emerald-950/40 p-4 space-y-2'
                : 'rounded-xl border border-red-500/55 bg-blood-deep/55 p-4 space-y-2'
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-serif text-sm font-bold text-parchment">
                {awakenResult.rouseSuccess ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Flame className="h-4 w-4 text-red-400" />
                )}
                <span>
                  {awakenResult.rouseSuccess
                    ? 'Despertar Bem-Sucedido!'
                    : 'A Besta Despertou Faminta'}
                </span>
              </div>

              <Badge variant={awakenResult.rouseSuccess ? 'emerald' : 'blood'}>
                <Dices className="h-3 w-3" />
                1d10 = {awakenResult.diceRoll}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant={awakenResult.hungerIncreased ? 'blood' : 'muted'}>
                {awakenResult.hungerIncreased
                  ? `Fome +1 (Atual: ${awakenResult.character.hunger}/5)`
                  : `Fome estável (${awakenResult.character.hunger}/5)`}
              </Badge>
              {awakenResult.willpowerHealed > 0 && (
                <Badge variant="gold">
                  <Sparkles className="h-3 w-3" />+{awakenResult.willpowerHealed} Vontade
                </Badge>
              )}
              <Badge variant="muted">
                <Sun className="h-3 w-3" />
                Ciclo resetado: 20:00
              </Badge>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
