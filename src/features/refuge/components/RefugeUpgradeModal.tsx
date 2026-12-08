import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Droplets,
  Eye,
  HeartPulse,
  Loader2,
  Lock,
  Shield,
  Users,
} from 'lucide-react';
import {
  calculateHavenUpgradeCost,
  formatCurrencyBRL,
  HAVEN_MAX_LEVEL,
  isRefugeTierUnlocked,
  REFUGE_VISUAL_TIERS,
  RETAINER_CATALOG,
  type RefugeVisualTier,
} from '@/features/character/model/refugeVisuals';
import type { CharacterDetail, HavenUpgradeType } from '@/features/character/types/characterDetail';
import {
  getHavenAttributeValue,
  REFUGE_ATTRIBUTES_CATALOG,
} from '@/features/refuge/model/refugeAttributes';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';

type UpgradeTab = 'structure' | 'fridge' | 'retainers';

export interface RefugeUpgradeModalProps {
  open: boolean;
  onClose: () => void;
  character: CharacterDetail;
  securityLevel: number;
  luxuryLevel: number;
  retainers: string[];
  activeVisualTier: RefugeVisualTier;
  hasSceneOverride: boolean;
  onSelectSceneOverride: (tierId: string | null) => void;
  onUpgradeHaven: (type: HavenUpgradeType) => void;
  onConsumeBloodBag: () => void;
  onHireRetainer: (retainerId: string, cost: number) => void;
  isUpgrading: boolean;
  isConsumingBlood: boolean;
  hiringRetainerId: string | null;
  errorMessage: string | null;
  successMessage: string | null;
}

export function RefugeUpgradeModal({
  open,
  onClose,
  character,
  securityLevel,
  luxuryLevel,
  retainers,
  activeVisualTier,
  hasSceneOverride,
  onSelectSceneOverride,
  onUpgradeHaven,
  onConsumeBloodBag,
  onHireRetainer,
  isUpgrading,
  isConsumingBlood,
  hiringRetainerId,
  errorMessage,
  successMessage,
}: RefugeUpgradeModalProps) {
  const [tab, setTab] = useState<UpgradeTab>('structure');

  if (!open) return null;

  const money = character.money ?? 0;
  const hasMedic = retainers.includes('ret_medic');

  return (
    <div className="space-y-4 py-1">
      {/* Cabeçalho inline padrão Arsenal */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-parchment-muted hover:text-gold-bright transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao Refúgio
          </button>
          <h1 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-wide text-gold-bright">
            Gestão &amp; Evolução do Refúgio
          </h1>
          <p className="font-sans text-xs text-parchment-muted">
            Fortaleça os 7 atributos estruturais, mantenha reservas de Vitae e contrate lacaios especializados.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Barra Saldo + Abas */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-lead pb-3">
          <div
            role="tablist"
            aria-label="Seções do Refúgio"
            className="grid grid-cols-3 gap-1.5 rounded-xl border border-lead bg-obsidian p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'structure'}
              onClick={() => setTab('structure')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-serif text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                tab === 'structure'
                  ? 'bg-blood text-white'
                  : 'text-parchment-muted hover:text-gold-bright',
              )}
            >
              <Shield className="h-3.5 w-3.5" />
              Estrutura
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'fridge'}
              onClick={() => setTab('fridge')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-serif text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                tab === 'fridge'
                  ? 'bg-blood text-white'
                  : 'text-parchment-muted hover:text-gold-bright',
              )}
            >
              <Droplets className="h-3.5 w-3.5" />
              Geladeira
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'retainers'}
              onClick={() => setTab('retainers')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-serif text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                tab === 'retainers'
                  ? 'bg-blood text-white'
                  : 'text-parchment-muted hover:text-gold-bright',
              )}
            >
              <Users className="h-3.5 w-3.5" />
              Lacaios ({retainers.length}/4)
            </button>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-gold-antique/35 bg-obsidian px-3 py-1.5 font-mono text-xs font-bold text-gold-bright">
            <Coins className="h-3.5 w-3.5" />
            <span>{formatCurrencyBRL(money)}</span>
          </div>
        </div>

        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}
        {successMessage && <AlertBanner variant="success">{successMessage}</AlertBanner>}

        {/* ABA 1: ESTRUTURA */}
        {tab === 'structure' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {REFUGE_ATTRIBUTES_CATALOG.map((attr) => {
                const level =
                  attr.key === 'security'
                    ? securityLevel
                    : attr.key === 'luxury'
                      ? luxuryLevel
                      : getHavenAttributeValue(character.Haven, attr.field);
                const cost = calculateHavenUpgradeCost(level);
                const isMax = level >= HAVEN_MAX_LEVEL;
                const pct = Math.min(100, Math.max(0, (level / HAVEN_MAX_LEVEL) * 100));

                return (
                  <div
                    key={attr.key}
                    className="rounded-xl border border-lead bg-obsidian/85 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn('font-serif text-sm font-bold', attr.iconColorClass)}>
                          {attr.label}
                        </span>
                        <Badge variant={attr.key === 'luxury' ? 'gold' : 'muted'}>
                          Nível {level} / {HAVEN_MAX_LEVEL}
                        </Badge>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cn('h-full rounded-full transition-all', attr.barColorClass)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <p className="font-sans text-[11px] text-parchment-muted leading-relaxed">
                        {attr.description}
                      </p>
                    </div>

                    {isMax ? (
                      <Button variant="outline" size="sm" disabled className="w-full">
                        ✓ Nível Máximo Atingido
                      </Button>
                    ) : (
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => onUpgradeHaven(attr.key)}
                        disabled={isUpgrading || money < cost}
                        className="w-full"
                      >
                        {isUpgrading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          `Evoluir p/ Nível ${level + 1} • ${formatCurrencyBRL(cost)}`
                        )}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Galeria de Cenários Desbloqueados */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                    Cenários de Moradia (Desbloqueio por Nível)
                  </h3>
                  <p className="font-sans text-[11px] text-parchment-muted">
                    Soma atual: Segurança + Conforto = {securityLevel + luxuryLevel}/10. Escolha
                    qualquer cenário desbloqueado como visualização do Refúgio.
                  </p>
                </div>

                {hasSceneOverride && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectSceneOverride(null)}
                    className="text-[10px]"
                  >
                    Restaurar Automático
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {REFUGE_VISUAL_TIERS.map((tier) => {
                  const unlocked = isRefugeTierUnlocked(tier, securityLevel, luxuryLevel);
                  const isActive = activeVisualTier.id === tier.id;

                  return (
                    <div
                      key={tier.id}
                      className={cn(
                        'overflow-hidden rounded-xl border bg-obsidian/90 flex flex-col justify-between transition-colors',
                        isActive
                          ? 'border-gold-bright shadow-[0_0_18px_rgba(240,208,128,0.22)]'
                          : unlocked
                            ? 'border-lead hover:border-gold-antique/50'
                            : 'border-lead/60 opacity-60',
                      )}
                    >
                      <div>
                        <div className="relative h-24 w-full overflow-hidden bg-charcoal">
                          <img
                            src={tier.image}
                            alt={tier.name}
                            className={cn(
                              'h-full w-full object-cover',
                              !unlocked && 'grayscale',
                            )}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
                          <span className="absolute top-2 right-2 rounded-full border border-lead bg-obsidian/90 px-2 py-0.5 font-mono text-[9px] text-parchment">
                            {tier.levelRangeLabel}
                          </span>
                        </div>

                        <div className="p-2.5">
                          <h4 className="font-serif text-xs font-bold text-parchment truncate">
                            {tier.name}
                          </h4>
                          <p className="mt-1 font-sans text-[10.5px] text-parchment-muted line-clamp-2">
                            {tier.description}
                          </p>
                        </div>
                      </div>

                      <div className="p-2.5 pt-0">
                        {isActive ? (
                          <Button variant="gold" size="sm" disabled className="w-full text-[10px] py-1.5">
                            <CheckCircle2 className="h-3 w-3" />
                            Em Uso
                          </Button>
                        ) : unlocked ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onSelectSceneOverride(tier.id)}
                            className="w-full text-[10px] py-1.5"
                          >
                            <Eye className="h-3 w-3" />
                            Visualizar
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled
                            className="w-full text-[10px] py-1.5"
                          >
                            <Lock className="h-3 w-3" />
                            Nível {tier.minScore}+
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ABA 2: GELADEIRA MÉDICA */}
        {tab === 'fridge' && (
          <div className="rounded-xl border border-lead bg-obsidian/85 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-base font-bold text-gold-bright">
                  Geladeira Médica (Bolsas Tipo O-)
                </h3>
                <p className="mt-1 font-sans text-xs text-parchment-muted">
                  Reserva refrigerada de hemoderivados para conter a Besta antes de sair às ruas.
                </p>
              </div>
              <Badge variant={hasMedic ? 'emerald' : 'muted'}>
                <HeartPulse className="h-3 w-3" />
                {hasMedic ? 'Médico Clandestino Ativo' : 'Reserva Básica do Abrigo'}
              </Badge>
            </div>

            <div className="rounded-xl border border-lead bg-charcoal/80 p-4 space-y-2">
              <div className="flex items-center justify-between font-sans text-xs">
                <span className="uppercase tracking-wider font-semibold text-red-300">
                  Nível Atual de Fome
                </span>
                <strong className="font-mono text-parchment">{character.hunger} / 5</strong>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <span
                    key={lvl}
                    className={cn(
                      'h-2.5 rounded-sm border',
                      lvl <= character.hunger
                        ? 'border-red-400/70 bg-blood shadow-[0_0_8px_rgba(184,15,10,0.45)]'
                        : 'border-lead bg-obsidian',
                    )}
                  />
                ))}
              </div>
            </div>

            {!hasMedic && (
              <AlertBanner variant="info">
                Contrate o <strong>Médico Clandestino</strong> na aba Lacaios para manter a
                cadeia de suprimento clandestino e suporte narrativo completo no seu Refúgio.
              </AlertBanner>
            )}

            <Button
              variant="blood"
              size="md"
              onClick={onConsumeBloodBag}
              disabled={isConsumingBlood || character.hunger <= 0}
              className="w-full"
            >
              {isConsumingBlood ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Consumindo Bolsa O-...
                </>
              ) : character.hunger <= 0 ? (
                'Fome Totalmente Saciada (0/5)'
              ) : (
                <>
                  <Droplets className="h-4 w-4" />
                  Consumir Bolsa de Sangue O- (-1 Fome)
                </>
              )}
            </Button>
          </div>
        )}

        {/* ABA 3: SINDICATO DE LACAIOS */}
        {tab === 'retainers' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {RETAINER_CATALOG.map((ret) => {
              const isHired = retainers.includes(ret.id);
              const canAfford = money >= ret.cost;
              const isHiringThis = hiringRetainerId === ret.id;

              return (
                <div
                  key={ret.id}
                  className={cn(
                    'flex flex-col justify-between rounded-xl border p-4 space-y-3',
                    isHired
                      ? 'border-emerald-500/45 bg-emerald-950/20'
                      : 'border-lead bg-obsidian/85',
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-gold-bright">
                          {ret.name}
                        </h4>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                          {ret.role}
                        </span>
                      </div>
                      <Badge variant={isHired ? 'emerald' : 'gold'}>
                        {isHired ? 'A Serviço' : formatCurrencyBRL(ret.cost)}
                      </Badge>
                    </div>

                    <p className="mt-2.5 font-sans text-xs text-parchment-warm leading-relaxed">
                      {ret.benefit}
                    </p>

                    {ret.highlight && (
                      <p className="mt-2 font-mono text-[10.5px] text-cyan-300">
                        ★ {ret.highlight}
                      </p>
                    )}
                  </div>

                  {isHired ? (
                    <Button variant="outline" size="sm" disabled className="w-full">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      Especialista Contratado
                    </Button>
                  ) : (
                    <Button
                      variant="gold"
                      size="sm"
                      onClick={() => onHireRetainer(ret.id, ret.cost)}
                      disabled={Boolean(hiringRetainerId) || !canAfford}
                      className="w-full"
                    >
                      {isHiringThis ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Contratando...
                        </>
                      ) : canAfford ? (
                        `Contratar • ${formatCurrencyBRL(ret.cost)}`
                      ) : (
                        `Saldo Insuficiente (${formatCurrencyBRL(ret.cost)})`
                      )}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
