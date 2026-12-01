import { useEffect, useState } from 'react';
import { Dices, Flame, Sparkles } from 'lucide-react';
import { rollV5Pool, V5_VERDICT_COPY } from '@/features/sheet/model/sheetCalculations';
import type {
  SheetAttribute,
  SheetDiscipline,
  SheetSkill,
  V5RollResult,
} from '@/features/sheet/types/sheetTypes';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface QuickDiceRollModalProps {
  open: boolean;
  onClose: () => void;
  attributes: SheetAttribute[];
  skills: SheetSkill[];
  disciplines: SheetDiscipline[];
  hunger: number;
}

export function QuickDiceRollModal({
  open,
  onClose,
  attributes,
  skills,
  disciplines,
  hunger,
}: QuickDiceRollModalProps) {
  const [attrKey, setAttrKey] = useState<string>(attributes[0]?.key ?? 'forca');
  const [secondMode, setSecondMode] = useState<'skill' | 'discipline'>('skill');
  const [skillKey, setSkillKey] = useState<string>(skills[0]?.key ?? '');
  const [disciplineId, setDisciplineId] = useState<string>(
    disciplines[0]?.definitionDisciplineId ?? '',
  );
  const [difficulty, setDifficulty] = useState<number>(2);
  const [result, setResult] = useState<V5RollResult | null>(null);

  useEffect(() => {
    if (open) {
      setResult(null);
      if (disciplines.length > 0 && !disciplineId) {
        setDisciplineId(disciplines[0].definitionDisciplineId);
      }
    }
  }, [open, disciplines, disciplineId]);

  const selectedAttr = attributes.find((a) => a.key === attrKey) ?? attributes[0];
  const selectedSkill = skills.find((s) => s.key === skillKey) ?? skills[0];
  const selectedDiscipline =
    disciplines.find((d) => d.definitionDisciplineId === disciplineId) ?? disciplines[0];

  const primaryPool = selectedAttr?.value ?? 1;
  const secondaryPool =
    secondMode === 'discipline' && selectedDiscipline
      ? selectedDiscipline.value
      : (selectedSkill?.value ?? 0);
  const totalPool = Math.max(1, primaryPool + secondaryPool);

  const handleRoll = () => {
    setResult(rollV5Pool(totalPool, hunger, difficulty));
  };

  const verdictInfo = result ? V5_VERDICT_COPY[result.verdict] : null;

  const toneBorder: Record<'gold' | 'green' | 'red' | 'crimson' | 'muted', string> = {
    gold: 'border-gold-bright/70 bg-gold-antique/15 text-gold-bright',
    green: 'border-emerald-500/60 bg-emerald-950/45 text-emerald-200',
    red: 'border-red-500/70 bg-blood-deep/70 text-red-100',
    crimson: 'border-red-400/70 bg-blood/35 text-amber-100',
    muted: 'border-lead bg-obsidian/80 text-parchment-warm',
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rolagem Rápida D10 (V5)"
      description="Combine Atributo com Perícia ou Disciplina. Sua Fome atual substitui dados normais por Dados de Fome automaticamente."
      className="max-w-xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="qr-attr" className="block font-serif text-xs uppercase tracking-wider text-parchment-warm">
              Atributo
            </label>
            <select
              id="qr-attr"
              value={attrKey}
              onChange={(e) => setAttrKey(e.target.value)}
              className="w-full rounded-lg border border-lead bg-obsidian px-3 py-2 text-sm text-parchment focus:border-gold-bright focus:outline-none"
            >
              {attributes.map((a) => (
                <option key={a.key} value={a.key}>
                  {a.label} ({a.value})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="qr-secondary" className="font-serif text-xs uppercase tracking-wider text-parchment-warm">
                {secondMode === 'skill' ? 'Perícia' : 'Disciplina'}
              </label>
              {disciplines.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setSecondMode((m) => (m === 'skill' ? 'discipline' : 'skill'))
                  }
                  className="font-serif text-[10px] uppercase tracking-wider text-gold-bright hover:underline cursor-pointer"
                >
                  Trocar p/ {secondMode === 'skill' ? 'Disciplina' : 'Perícia'}
                </button>
              )}
            </div>

            {secondMode === 'skill' ? (
              <select
                id="qr-secondary"
                value={skillKey}
                onChange={(e) => setSkillKey(e.target.value)}
                className="w-full rounded-lg border border-lead bg-obsidian px-3 py-2 text-sm text-parchment focus:border-gold-bright focus:outline-none"
              >
                {skills.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label} ({s.value})
                  </option>
                ))}
              </select>
            ) : (
              <select
                id="qr-secondary"
                value={disciplineId}
                onChange={(e) => setDisciplineId(e.target.value)}
                className="w-full rounded-lg border border-lead bg-obsidian px-3 py-2 text-sm text-parchment focus:border-gold-bright focus:outline-none"
              >
                {disciplines.map((d) => (
                  <option key={d.definitionDisciplineId} value={d.definitionDisciplineId}>
                    {d.name} ({d.value})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lead bg-obsidian/70 px-4 py-3">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="block font-serif uppercase tracking-wider text-parchment-muted">
                Parada Total
              </span>
              <strong className="font-mono text-base text-gold-bright">{totalPool}d10</strong>
            </div>
            <div className="h-7 w-px bg-lead" />
            <div>
              <span className="flex items-center gap-1 font-serif uppercase tracking-wider text-red-300">
                <Flame className="h-3 w-3" /> Dados de Fome
              </span>
              <strong className="font-mono text-base text-red-400">
                {Math.min(totalPool, Math.max(0, hunger))}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="qr-diff" className="font-serif text-xs uppercase tracking-wider text-parchment-warm">
              Dificuldade
            </label>
            <select
              id="qr-diff"
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="rounded-lg border border-lead bg-charcoal px-2.5 py-1.5 font-mono text-sm text-parchment focus:border-gold-bright focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button variant="blood" size="lg" className="w-full" onClick={handleRoll}>
          <Dices className="h-4 w-4" />
          Rolar {totalPool}d10 (Dificuldade {difficulty})
        </Button>

        {result && verdictInfo && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap justify-center gap-2 rounded-xl border border-lead bg-obsidian/90 p-3.5">
              {result.dice.map((die, idx) => {
                const isCrit = die.face === 10;
                const isBestial = die.isHunger && die.face === 1;

                return (
                  <div
                    key={idx}
                    title={
                      die.isHunger
                        ? `Dado de Fome: ${die.face}`
                        : `Dado Normal: ${die.face}`
                    }
                    className={cn(
                      'flex h-11 w-11 flex-col items-center justify-center rounded-lg border font-mono text-sm font-bold transition-transform',
                      die.isHunger
                        ? 'border-red-500/80 bg-blood-deep/90 text-red-100 shadow-[0_0_12px_rgba(185,28,28,0.35)]'
                        : 'border-lead bg-charcoal text-parchment',
                      die.isSuccess && !isCrit && 'ring-2 ring-emerald-400/70',
                      isCrit && 'ring-2 ring-gold-bright text-gold-bright',
                      isBestial && 'ring-2 ring-red-400',
                    )}
                  >
                    <span>{die.face}</span>
                    <span className="text-[9px] leading-none opacity-80">
                      {isCrit ? '✦' : die.isSuccess ? '✓' : isBestial ? '!' : '·'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className={cn('rounded-xl border p-4', toneBorder[verdictInfo.tone])}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-decorative text-base font-bold">
                  {result.isCritical && <Sparkles className="h-4 w-4" />}
                  {verdictInfo.title}
                </h3>
                <span className="font-mono text-sm font-bold">
                  {result.totalSuccesses} sucesso{result.totalSuccesses === 1 ? '' : 's'}
                  {result.criticalPairs > 0 ? ` (+${result.criticalPairs * 2} crít.)` : ''}
                </span>
              </div>
              <p className="mt-1 font-lore text-xs sm:text-sm opacity-90">
                {verdictInfo.description}
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
