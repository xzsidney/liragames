import { AlertTriangle, Droplet, Loader2, MapPin, Navigation, Sparkles, Sun } from 'lucide-react';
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
  embedded?: boolean;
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
      <div className="mb-1 flex items-center justify-between font-sans text-[11px] font-semibold uppercase tracking-wider text-parchment-warm">
        <span>{label}</span>
        <strong className="font-mono text-xs text-white">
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
                'h-2 rounded-sm transition-colors',
                active
                  ? tone === 'cyan'
                    ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]'
                    : 'bg-gold-bright shadow-[0_0_8px_rgba(240,208,128,0.5)]'
                  : 'bg-white/15',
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
  embedded = false,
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
        embedded
          ? 'space-y-2.5'
          : 'rounded-2xl border border-gold-antique/35 bg-obsidian/85 p-4 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-3',
        className,
      )}
    >
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-antique truncate">
            {havenZoneName.toUpperCase()} • {character.name} ({character.DefinitionClan?.name ?? 'Sem Clã'})
          </span>
          <h1 className="mt-0.5 font-decorative text-lg font-bold leading-tight text-gold-bright truncate">
            {visualTier.name}
          </h1>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-400/50 bg-sky-950/75 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-100">
          <MapPin className="h-3 w-3" aria-hidden="true" />
          {havenDistrictName}
        </span>
      </div>

      {/* Barras de Segurança e Conforto */}
      <div className="grid grid-cols-2 gap-3">
        <SegmentedMeter label="Segurança" value={securityLevel} tone="cyan" />
        <SegmentedMeter label="Conforto" value={luxuryLevel} tone="gold" />
      </div>

      {/* Vitais V5 de Alto Contraste */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-md border border-red-500/45 bg-red-950/60 px-2 py-1 font-sans text-xs text-red-100">
          Vitalidade{' '}
          <strong className="font-mono text-white">
            {healthRemaining}/{healthMax}
          </strong>
        </span>
        <span className="rounded-md border border-sky-500/45 bg-sky-950/60 px-2 py-1 font-sans text-xs text-sky-100">
          Vontade{' '}
          <strong className="font-mono text-white">
            {willpowerRemaining}/{willpowerMax}
          </strong>
        </span>
        <span
          title={`Fome: ${hunger}/5`}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-sans text-xs',
            hunger >= 4
              ? 'border-red-400 bg-blood-deep/85 text-white'
              : 'border-white/15 bg-charcoal/95 text-parchment-warm',
          )}
        >
          <span>Fome</span>
          <span className="inline-flex items-center gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Droplet
                key={i}
                className={cn(
                  'h-3 w-3',
                  i < hunger
                    ? 'fill-red-500 text-red-400 drop-shadow-[0_0_4px_rgba(239,68,68,0.85)]'
                    : 'text-zinc-600',
                )}
                aria-hidden="true"
              />
            ))}
          </span>
          <strong className="font-mono text-white">{hunger}/5</strong>
        </span>
        <span className="rounded-md border border-white/15 bg-charcoal/95 px-2 py-1 font-sans text-xs text-parchment-warm">
          Humanidade <strong className="font-mono text-white">{humanity}/10</strong>
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-gold-antique/50 bg-gold-antique/15 px-2 py-1 font-sans text-xs text-gold-bright">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
