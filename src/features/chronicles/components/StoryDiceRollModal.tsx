import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Coins,
  Dices,
  Droplets,
  Flame,
  Skull,
  Sparkles,
} from 'lucide-react';
import type {
  StoryRewards,
  StoryRollDetails,
  StoryVerdictType,
} from '@/features/chronicles/types/story';
import { cn } from '@/shared/lib/cn';

export interface StoryDiceRollModalProps {
  open: boolean;
  rollDetails: StoryRollDetails | null;
  rewards?: StoryRewards | null;
  onContinue: () => void;
}

const CHAMFER_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';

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
    container:
      'border-[rgba(240,208,128,0.65)] bg-[rgba(201,168,76,0.12)] shadow-[0_0_32px_-8px_rgba(240,208,128,0.4)]',
    badge: 'border-[#ecd28b]/50 bg-[#ecd28b]/15 text-[#ecd28b]',
    title: 'text-[#ecd28b]',
    label: 'Triunfo Crítico',
  },
  SUCCESS: {
    container: 'border-emerald-500/55 bg-emerald-950/30',
    badge: 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300',
    title: 'text-emerald-300',
    label: 'Sucesso',
  },
  MESSY_CRITICAL: {
    container:
      'border-red-500/70 bg-gradient-to-r from-[rgba(127,20,20,0.55)] via-[#15171e] to-[rgba(201,168,76,0.18)] shadow-[0_0_32px_-8px_rgba(220,38,38,0.5)]',
    badge: 'border-red-400/55 bg-red-950/70 text-[#ecd28b]',
    title: 'text-[#ecd28b]',
    label: 'Crítico Despudorado',
  },
  FAILURE: {
    container: 'border-amber-500/40 bg-[rgba(12,13,18,0.85)]',
    badge: 'border-white/15 bg-white/5 text-[#a1a4b0]',
    title: 'text-[#e7e4dc]',
    label: 'Falha',
  },
  BESTIAL_FAILURE: {
    container:
      'border-red-500/80 bg-[rgba(127,20,20,0.42)] shadow-[0_0_35px_-6px_rgba(239,68,68,0.6)]',
    badge: 'border-red-400/60 bg-red-500/20 text-red-300',
    title: 'text-red-300',
    label: 'Falha Bestial',
  },
};

function GothicCornerOrnaments() {
  const corners = [
    'top-[-1px] left-[-1px]',
    'top-[-1px] right-[-1px] -scale-x-100',
    'bottom-[-1px] left-[-1px] -scale-y-100',
    'bottom-[-1px] right-[-1px] -scale-100',
  ];

  return (
    <>
      {corners.map((posClass, idx) => (
        <svg
          key={idx}
          aria-hidden="true"
          viewBox="0 0 28 28"
          fill="none"
          className={cn(
            'pointer-events-none absolute z-[4] h-6 w-6 text-[rgba(190,196,208,0.7)]',
            posClass,
          )}
        >
          <path
            d="M2 24V6C2 3.8 3.8 2 6 2H24M6 12C6 8.5 8.5 6 12 6M2 2L9 9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="9.5" cy="9.5" r="1.4" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

function RegularD10Chip({ value, index }: { value: number; index: number }) {
  const isTen = value === 10;
  const isSuccess = value >= 6 && value < 10;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7, y: 6 }}
      animate={{ opacity: 1, scale: isTen ? 1.05 : 1, y: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index * 0.045, 0.36) }}
      className={cn(
        'relative flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-base font-bold',
        isTen &&
          'border-[#ecd28b] bg-[rgba(201,168,76,0.2)] text-[#ecd28b] shadow-[0_0_14px_rgba(240,208,128,0.42)]',
        isSuccess && 'border-emerald-500/70 bg-emerald-950/60 text-emerald-300',
        !isTen && !isSuccess && 'border-[#3c3f4a] bg-[#14161c] text-[#8f94a3]',
      )}
      title={isTen ? 'Crítico (10)' : isSuccess ? 'Sucesso (6+)' : 'Falha (<6)'}
    >
      {value}
      {isTen && (
        <Sparkles className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-[#ecd28b]" />
      )}
    </motion.div>
  );
}

function HungerD10Chip({ value, index }: { value: number; index: number }) {
  const isTen = value === 10;
  const isOne = value === 1;
  const isSuccess = value >= 6 && value < 10;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7, y: 6 }}
      animate={{ opacity: 1, scale: isTen || isOne ? 1.05 : 1, y: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index * 0.045, 0.42) }}
      className={cn(
        'relative flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-base font-bold',
        isTen &&
          'border-[#ecd28b] bg-gradient-to-br from-[#7f1414] to-[rgba(201,168,76,0.38)] text-[#ecd28b] shadow-[0_0_16px_rgba(220,38,38,0.58)]',
        isOne &&
          'border-red-500 bg-[rgba(127,20,20,0.85)] text-red-300 shadow-[0_0_16px_rgba(239,68,68,0.55)]',
        isSuccess && 'border-red-500/80 bg-[rgba(127,20,20,0.55)] text-red-100',
        !isTen &&
          !isOne &&
          !isSuccess &&
          'border-red-900/70 bg-[rgba(90,15,15,0.35)] text-red-300/65',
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
        <Skull className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-red-400" />
      )}
      {isTen && (
        <Flame className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-[#ecd28b]" />
      )}
    </motion.div>
  );
}

export function StoryDiceRollModal({
  open,
  rollDetails,
  rewards,
  onContinue,
}: StoryDiceRollModalProps) {
  useEffect(() => {
    if (!open || !rollDetails) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, rollDetails, onContinue]);

  const verdictStyle = rollDetails
    ? VERDICT_STYLES[rollDetails.verdictType] ?? VERDICT_STYLES.FAILURE
    : VERDICT_STYLES.FAILURE;

  const hasRewards = Boolean(
    rewards &&
      ((rewards.exp ?? 0) !== 0 ||
        (rewards.money ?? 0) !== 0 ||
        (rewards.hunger ?? 0) !== 0),
  );

  return (
    <AnimatePresence>
      {open && rollDetails && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Transição de Dados V5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/88 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
            className="relative w-full max-w-2xl border-[1.5px] border-[rgba(145,152,168,0.45)] bg-[rgba(15,16,21,0.96)] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.92),inset_0_0_46px_rgba(0,0,0,0.65)] sm:p-8"
          >
            {/* Moldura interna dupla */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[5px] border border-[rgba(164,173,189,0.16)]"
            />
            <GothicCornerOrnaments />

            <div className="relative z-[2] space-y-5">
              {/* Cabeçalho */}
              <div className="text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#cbb174]">
                  Veredito dos Dados V5
                </span>
                <h2 className="mt-1 font-serif text-xl font-bold uppercase tracking-[0.08em] text-[#ecd28b] sm:text-2xl">
                  {rollDetails.poolName}
                </h2>
              </div>

              {/* Placar Sucessos vs Dificuldade */}
              <div className="grid grid-cols-3 gap-3 border border-[rgba(164,173,189,0.22)] bg-[#0b0c10]/90 p-3.5 text-center">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#a1a4b0]">
                    Parada Total
                  </span>
                  <strong className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-lg text-[#e7e4dc]">
                    <Dices className="h-4 w-4 text-[#cbb174]" />
                    {rollDetails.totalDicePool}d10
                  </strong>
                </div>
                <div className="border-x border-[rgba(164,173,189,0.18)]">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#a1a4b0]">
                    Sucessos Obtidos
                  </span>
                  <strong
                    className={cn(
                      'mt-0.5 block font-mono text-xl',
                      rollDetails.isVictory ? 'text-emerald-300' : 'text-red-400',
                    )}
                  >
                    {rollDetails.totalSuccesses}
                  </strong>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#a1a4b0]">
                    Dificuldade
                  </span>
                  <strong className="mt-0.5 block font-mono text-lg text-[#ecd28b]">
                    {rollDetails.difficulty}
                  </strong>
                </div>
              </div>

              {/* Dados Regulares e Dados de Fome */}
              <div className="space-y-4">
                {rollDetails.regularDice.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-wider text-[#a1a4b0]">
                        Dados Regulares ({rollDetails.regularDice.length})
                      </span>
                      <span className="font-mono text-[11px] text-[#a1a4b0]/80">
                        6+ = Sucesso • 10 = Crítico
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rollDetails.regularDice.map((die, idx) => (
                        <RegularD10Chip
                          key={`reg-${idx}`}
                          value={die}
                          index={idx}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {rollDetails.hungerDice.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-red-300">
                        <Flame className="h-3.5 w-3.5 text-red-400" />
                        Dados de Fome ({rollDetails.hungerDice.length})
                      </span>
                      <span className="font-mono text-[11px] text-red-300/80">
                        1 = Bestial • 10 = Despudorado
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rollDetails.hungerDice.map((die, idx) => (
                        <HungerD10Chip
                          key={`hunger-${idx}`}
                          value={die}
                          index={rollDetails.regularDice.length + idx}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Banner Dramático do Veredito */}
              <div
                className={cn(
                  'border p-4 transition-all',
                  verdictStyle.container,
                )}
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                      verdictStyle.badge,
                    )}
                  >
                    {verdictStyle.label}
                  </span>
                  {rollDetails.critPairs > 0 && (
                    <span className="font-mono text-[11px] text-[#ecd28b]">
                      +{rollDetails.critPairs * 2} bônus por par de 10
                    </span>
                  )}
                </div>

                <h3
                  className={cn(
                    'font-serif text-lg font-bold sm:text-xl',
                    verdictStyle.title,
                  )}
                >
                  {rollDetails.verdictTitle}
                </h3>
                <p className="mt-1 font-sans text-sm leading-relaxed text-[#e7e4dc]/90">
                  {rollDetails.verdictSubtitle}
                </p>

                {/* Impactos imediatos de Recompensa / Fome */}
                {hasRewards && rewards && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                    {(rewards.exp ?? 0) !== 0 && (
                      <span className="inline-flex items-center gap-1 rounded border border-[rgba(201,168,76,0.45)] bg-black/45 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#ecd28b]">
                        <Sparkles className="h-3 w-3" />
                        {(rewards.exp ?? 0) > 0 ? `+${rewards.exp}` : rewards.exp}{' '}
                        XP
                      </span>
                    )}
                    {(rewards.money ?? 0) !== 0 && (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-black/45 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                        <Coins className="h-3 w-3" />
                        {(rewards.money ?? 0) > 0
                          ? `+R$ ${rewards.money}`
                          : `R$ ${rewards.money}`}
                      </span>
                    )}
                    {(rewards.hunger ?? 0) !== 0 && (
                      <span className="inline-flex items-center gap-1 rounded border border-red-500/45 bg-black/45 px-2.5 py-0.5 font-mono text-xs font-semibold text-red-200">
                        <Droplets className="h-3 w-3 text-red-400" />
                        {(rewards.hunger ?? 0) > 0
                          ? `+${rewards.hunger}`
                          : rewards.hunger}{' '}
                        Fome
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Botão Chanfrado Dourado para Avançar */}
              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onContinue}
                  style={{ clipPath: CHAMFER_CLIP }}
                  className="w-full cursor-pointer bg-gradient-to-r from-[#ecd28b] via-[#c9a84c] to-[#ecd28b] p-[1.5px] drop-shadow-[0_10px_22px_rgba(0,0,0,0.75)] transition-transform hover:-translate-y-[1px] sm:w-auto sm:min-w-[320px]"
                >
                  <span
                    style={{ clipPath: CHAMFER_CLIP }}
                    className="flex h-12 items-center justify-center gap-2.5 bg-gradient-to-b from-[#3d3017] to-[#1f1709] px-8 font-serif text-xs font-bold uppercase tracking-[0.12em] text-[#f7e5b0] transition-colors hover:from-[#4c3c1d] hover:to-[#291e0c]"
                  >
                    <span>AVANÇAR PARA A PRÓXIMA CENA</span>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#a1a4b0]">
                  Pressione Enter ou Espaço para continuar
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
