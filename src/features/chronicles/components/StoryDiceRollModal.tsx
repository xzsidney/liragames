import { ArrowRight, Dices, Flame, Skull, Sparkles } from 'lucide-react';
import type { StoryRollDetails, StoryVerdictType } from '@/features/chronicles/types/story';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface StoryDiceRollModalProps {
  open: boolean;
  rollDetails: StoryRollDetails | null;
  onContinue: () => void;
}

const VERDICT_STYLES: Record<
  StoryVerdictType,
  {
    container: string;
    badge: string;
    title: string;
    label: string;
  }
> = {
  CRITICAL: {
    container: 'border-gold-bright/70 bg-gold-antique/15 shadow-[0_0_30px_-8px_rgba(240,208,128,0.45)]',
    badge: 'bg-gold-bright/20 text-gold-bright border-gold-bright/50',
    title: 'text-gold-bright',
    label: 'Triunfo Crítico',
  },
  SUCCESS: {
    container: 'border-emerald-500/60 bg-emerald-950/35',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    title: 'text-emerald-300',
    label: 'Sucesso',
  },
  MESSY_CRITICAL: {
    container:
      'border-blood-neon/75 bg-gradient-to-r from-blood-dark/60 via-charcoal to-gold-antique/20 shadow-[0_0_32px_-8px_rgba(220,38,38,0.55)]',
    badge: 'bg-blood-dark/70 text-gold-bright border-blood-neon/60',
    title: 'text-gold-bright',
    label: 'Crítico Despudorado',
  },
  FAILURE: {
    container: 'border-amber-600/45 bg-obsidian/90',
    badge: 'bg-lead/60 text-parchment-muted border-lead',
    title: 'text-parchment',
    label: 'Falha',
  },
  BESTIAL_FAILURE: {
    container:
      'border-blood-neon/80 bg-blood-dark/45 animate-pulse shadow-[0_0_35px_-6px_rgba(239,68,68,0.65)]',
    badge: 'bg-blood-neon/25 text-blood-neon border-blood-neon/60',
    title: 'text-blood-neon',
    label: 'Falha Bestial',
  },
};

function RegularD10Chip({ value }: { value: number }) {
  const isTen = value === 10;
  const isSuccess = value >= 6 && value < 10;

  return (
    <div
      className={cn(
        'relative flex h-11 w-11 items-center justify-center rounded-xl border font-mono text-base font-bold transition-transform',
        isTen &&
          'border-gold-bright bg-gold-antique/25 text-gold-bright shadow-[0_0_14px_rgba(240,208,128,0.45)] scale-105',
        isSuccess && 'border-emerald-500/70 bg-emerald-950/60 text-emerald-300',
        !isTen && !isSuccess && 'border-lead bg-obsidian text-parchment-muted/70',
      )}
      title={isTen ? 'Crítico (10)' : isSuccess ? 'Sucesso (6+)' : 'Falha (<6)'}
    >
      {value}
      {isTen && (
        <Sparkles className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-gold-bright" />
      )}
    </div>
  );
}

function HungerD10Chip({ value }: { value: number }) {
  const isTen = value === 10;
  const isOne = value === 1;
  const isSuccess = value >= 6 && value < 10;

  return (
    <div
      className={cn(
        'relative flex h-11 w-11 items-center justify-center rounded-xl border font-mono text-base font-bold transition-transform',
        isTen &&
          'border-gold-bright bg-gradient-to-br from-blood-dark to-gold-antique/40 text-gold-bright shadow-[0_0_16px_rgba(220,38,38,0.6)] scale-105',
        isOne &&
          'border-blood-neon bg-blood-dark/80 text-blood-neon shadow-[0_0_16px_rgba(239,68,68,0.55)]',
        isSuccess && 'border-red-500/80 bg-blood-dark/55 text-red-200',
        !isTen && !isOne && !isSuccess && 'border-red-900/70 bg-blood-dark/30 text-red-300/65',
      )}
      title={
        isOne
          ? 'Dado de Fome: 1 (Risco Bestial!)'
          : isTen
            ? 'Dado de Fome: 10 (Risco de Crítico Despudorado!)'
            : isSuccess
              ? 'Dado de Fome: Sucesso'
              : 'Dado de Fome: Falha'
      }
    >
      {value}
      {isOne && (
        <Skull className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-blood-neon" />
      )}
      {isTen && (
        <Flame className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-gold-bright" />
      )}
    </div>
  );
}

export function StoryDiceRollModal({
  open,
  rollDetails,
  onContinue,
}: StoryDiceRollModalProps) {
  if (!rollDetails) {
    return null;
  }

  const verdictStyle = VERDICT_STYLES[rollDetails.verdictType] ?? VERDICT_STYLES.FAILURE;

  return (
    <Modal
      open={open}
      onClose={onContinue}
      title="Veredito dos Dados V5"
      description={rollDetails.poolName}
      className="max-w-2xl"
      footer={
        <Button variant="gold" size="md" onClick={onContinue} className="w-full sm:w-auto">
          Avançar para a Próxima Cena
          <ArrowRight className="h-4 w-4" />
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Placar Sucessos vs Dificuldade */}
        <div className="grid grid-cols-3 gap-3 rounded-xl border border-lead bg-obsidian/90 p-3.5 text-center">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Parada Total
            </span>
            <strong className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-lg text-parchment">
              <Dices className="h-4 w-4 text-gold-antique" />
              {rollDetails.totalDicePool}d10
            </strong>
          </div>
          <div className="border-x border-lead/70">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Sucessos Obtidos
            </span>
            <strong
              className={cn(
                'mt-0.5 block font-mono text-xl',
                rollDetails.isVictory ? 'text-emerald-300' : 'text-blood-neon',
              )}
            >
              {rollDetails.totalSuccesses}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Dificuldade
            </span>
            <strong className="mt-0.5 block font-mono text-lg text-gold-bright">
              {rollDetails.difficulty}
            </strong>
          </div>
        </div>

        {/* Dados Regulares e Dados de Fome */}
        <div className="space-y-4">
          {rollDetails.regularDice.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-parchment-muted">
                  Dados Regulares ({rollDetails.regularDice.length})
                </span>
                <span className="font-mono text-[11px] text-parchment-muted/80">
                  6+ = Sucesso • 10 = Crítico
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {rollDetails.regularDice.map((die, idx) => (
                  <RegularD10Chip key={`reg-${idx}`} value={die} />
                ))}
              </div>
            </div>
          )}

          {rollDetails.hungerDice.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-red-300">
                  <Flame className="h-3.5 w-3.5 text-blood-neon" />
                  Dados de Fome ({rollDetails.hungerDice.length})
                </span>
                <span className="font-mono text-[11px] text-red-300/80">
                  1 = Bestial • 10 = Despudorado
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {rollDetails.hungerDice.map((die, idx) => (
                  <HungerD10Chip key={`hunger-${idx}`} value={die} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Banner de Veredito */}
        <div className={cn('rounded-xl border p-4 transition-all', verdictStyle.container)}>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                verdictStyle.badge,
              )}
            >
              {verdictStyle.label}
            </span>
            {rollDetails.critPairs > 0 && (
              <span className="font-mono text-[11px] text-gold-bright">
                +{rollDetails.critPairs * 2} bônus por par de 10
              </span>
            )}
          </div>

          <h3 className={cn('font-decorative text-lg sm:text-xl font-bold', verdictStyle.title)}>
            {rollDetails.verdictTitle}
          </h3>
          <p className="mt-1 font-lore text-sm text-parchment/90 leading-relaxed">
            {rollDetails.verdictSubtitle}
          </p>
        </div>
      </div>
    </Modal>
  );
}
