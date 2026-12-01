import { TRAIT_MAX } from '@/features/sheet/model/sheetCalculations';

export interface ManuscriptDotsProps {
  value: number;
  max?: number;
  className?: string;
}

/** Trilha de 5 bolinhas do manuscrito (puramente visual). */
export function ManuscriptDots({ value, max = TRAIT_MAX, className = 'v2-dots' }: ManuscriptDotsProps) {
  return (
    <span className={className} aria-label={`${value} de ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < value ? 'v2-dot on' : 'v2-dot'} />
      ))}
    </span>
  );
}

export interface XpUpgradeButtonProps {
  value: number;
  cost: number;
  xpAvailable: number;
  isEditMode: boolean;
  isSaving: boolean;
  isCatalogued?: boolean;
  className?: string;
  label: string;
  onUpgrade: () => void;
}

/**
 * Botão `+XP` padronizado:
 * - fora do Modo Edição só aparece quando há XP suficiente;
 * - no Modo Edição sempre aparece, exibindo o custo (bloqueado se faltar XP).
 */
export function XpUpgradeButton({
  value,
  cost,
  xpAvailable,
  isEditMode,
  isSaving,
  isCatalogued = true,
  className = 'v2-xp-btn',
  label,
  onUpgrade,
}: XpUpgradeButtonProps) {
  if (value >= TRAIT_MAX) {
    return isEditMode ? <span className="v2-max-tag">MÁX</span> : null;
  }

  const affordable = xpAvailable >= cost && isCatalogued;
  if (!isEditMode && !affordable) return null;

  return (
    <button
      type="button"
      className={affordable ? className : `${className} locked`}
      disabled={!affordable || isSaving}
      onClick={onUpgrade}
      title={
        !isCatalogued
          ? `${label} ainda não está catalogado no servidor`
          : affordable
            ? `Evoluir ${label} para ${value + 1} por ${cost} XP`
            : `Necessário ${cost} XP (disponível: ${xpAvailable})`
      }
      aria-label={`Evoluir ${label} por ${cost} XP`}
    >
      +{cost}XP
    </button>
  );
}
