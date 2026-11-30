import { AlertTriangle, Loader2, MapPin, Navigation, Sparkles, Sun } from 'lucide-react';
import type { RefugeVisualTier } from '@/features/character/model/refugeVisuals';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';

export interface RefugeInfoCardProps {
  character: CharacterDetail;
  visualTier: RefugeVisualTier;
  securityLevel: number;
  luxuryLevel: number;
  havenDistrictName: string;
  havenZoneName: string;
  currentDistrictName?: string | null;
  isAwayFromHaven: boolean;
  isSunHazardActive: boolean;
  isDaytime: boolean;
  isReturningToHaven: boolean;
  onReturnToHaven: () => void;
  className?: string;
}

function SegmentedMeter({
  label,
  value,
  max = 5,
  tone,
}: {
  label: string;
  value: number;
  max?: number;
  tone: 'cyan' | 'gold';
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between font-sans text-[10px] font-semibold uppercase tracking-wider text-parchment-muted">
        <span>{label}</span>
        <strong className="font-mono text-parchment">
          {value}/{max}
        </strong>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {Array.from({ length: max }, (_, idx) => {
          const active = idx < value;
          return (
            <span
              key={idx}
              className={cn(
                'h-1.5 rounded-sm transition-colors',
                active
                  ? tone === 'cyan'
                    ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.45)]'
                    : 'bg-gold-bright shadow-[0_0_8px_rgba(240,208,128,0.45)]'
                  : 'bg-white/10',
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

export function RefugeInfoCard({
  character,
  visualTier,
  securityLevel,
  luxuryLevel,
  havenDistrictName,
  havenZoneName,
  currentDistrictName,
  isAwayFromHaven,
  isSunHazardActive,
  isDaytime,
  isReturningToHaven,
  onReturnToHaven,
  className,
}: RefugeInfoCardProps) {
  const healthMax = Math.max(1, character.healthMax ?? 3);
  const healthDmg =
    (character.healthDamageSuperficial ?? 0) + (character.healthDamageAggravated ?? 0);
  const healthRemaining = Math.max(0, healthMax - healthDmg);

  const willpowerMax = Math.max(1, character.willpowerMax ?? 3);
  const willpowerDmg =
    (character.willpowerDamageSuperficial ?? 0) + (character.willpowerDamageAggravated ?? 0);
  const willpowerRemaining = Math.max(0, willpowerMax - willpowerDmg);

  const hunger = Math.min(5, Math.max(0, character.hunger ?? 1));
  const humanity = Math.min(10, Math.max(0, character.humanity ?? 7));
  const xpAvailable = Math.max(
    0,
    (character.experienceTotal ?? 0) - (character.experienceSpent ?? 0),
  );

  return (
    <section
      aria-label="Resumo do Refúgio e Vitais"
      className={cn(
        'rounded-2xl border border-gold-antique/35 bg-obsidian/85 p-4 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-3',
        className,
      )}
    >
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-antique truncate">
            SEU REFÚGIO • {havenZoneName.toUpperCase()}
          </span>
          <h1 className="mt-0.5 font-decorative text-lg sm:text-xl font-bold leading-tight text-gold-bright truncate">
            {visualTier.name}
          </h1>
          <p className="mt-0.5 font-sans text-[11px] text-parchment-muted truncate">
            {character.name} • {character.DefinitionClan?.name ?? 'Sem Clã'}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-400/40 bg-sky-950/60 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-200">
          <MapPin className="h-3 w-3" aria-hidden="true" />
          {havenDistrictName}
        </span>
      </div>

      {/* Barras de Segurança e Conforto */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <SegmentedMeter label="Segurança" value={securityLevel} tone="cyan" />
        <SegmentedMeter label="Conforto" value={luxuryLevel} tone="gold" />
      </div>

      {/* Chips de Vitais V5 */}
      <div className="flex flex-wrap gap-1.5">
        <span className="rounded-md border border-lead bg-charcoal/85 px-2 py-1 font-sans text-[11px] text-parchment-muted">
          Vitalidade{' '}
          <strong className="font-mono text-parchment">
            {healthRemaining}/{healthMax}
          </strong>
        </span>
        <span className="rounded-md border border-lead bg-charcoal/85 px-2 py-1 font-sans text-[11px] text-parchment-muted">
          Vontade{' '}
          <strong className="font-mono text-parchment">
            {willpowerRemaining}/{willpowerMax}
          </strong>
        </span>
        <span
          className={cn(
            'rounded-md border px-2 py-1 font-sans text-[11px]',
            hunger >= 4
              ? 'border-red-500/60 bg-blood-deep/65 text-red-200'
              : 'border-lead bg-charcoal/85 text-parchment-muted',
          )}
        >
          Fome <strong className="font-mono text-parchment">{hunger}/5</strong>
        </span>
        <span className="rounded-md border border-lead bg-charcoal/85 px-2 py-1 font-sans text-[11px] text-parchment-muted">
          Humanidade <strong className="font-mono text-parchment">{humanity}/10</strong>
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-gold-antique/35 bg-gold-antique/10 px-2 py-1 font-sans text-[11px] text-gold-bright">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <strong className="font-mono">{xpAvailable} XP</strong>
        </span>
      </div>

      {/* Alerta Solar Crítico */}
      {isSunHazardActive && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/70 bg-blood-deep/80 px-3 py-2 text-xs text-red-100 animate-pulse"
        >
          <Sun className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
          <p className="font-sans leading-snug">
            <strong>Perigo Solar Ativo (06:00)!</strong> Você está exposto fora de um abrigo.
            Retorne imediatamente ao Refúgio ou inicie uma nova noite.
          </p>
        </div>
      )}

      {/* Alerta Tático quando fora do bairro do Refúgio */}
      {isAwayFromHaven && (
        <div className="space-y-2 rounded-xl border border-amber-400/45 bg-amber-950/35 px-3 py-2.5 text-xs text-amber-100">
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <p className="font-sans leading-snug">
              Posição atual em <strong>{currentDistrictName ?? 'outro bairro'}</strong> (fora de{' '}
              <strong>{havenDistrictName}</strong>).
              {isDaytime && ' Atenção: retornar sob a luz do dia causa penalidade solar.'}
            </p>
          </div>
          <Button
            variant="gold"
            size="sm"
            onClick={onReturnToHaven}
            disabled={isReturningToHaven}
            className="w-full"
          >
            {isReturningToHaven ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Retornando...
              </>
            ) : (
              <>
                <Navigation className="h-3.5 w-3.5" />
                Retornar ao Refúgio
              </>
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
