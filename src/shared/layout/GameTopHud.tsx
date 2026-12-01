import { Link } from 'react-router-dom';
import { Crown, Menu, Moon, Skull, Sun } from 'lucide-react';
import { useMissionCountdown } from '@/features/character/hooks/useMissionCountdown';
import { formatCurrencyBRL } from '@/features/character/model/refugeVisuals';
import type { ActiveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';
import { useAuthStore } from '@/stores/authStore';

export interface GameTopHudProps {
  characterId: string;
  currentHourFormatted: string;
  isDaytime: boolean;
  isSunHazardActive: boolean;
  money: number;
  locationName?: string | null;
  zoneName?: string | null;
  zoneSlug?: string | null;
  activeMission?: ActiveIdleMissionResponse | null;
  isLoading?: boolean;
}

export function GameTopHud({
  characterId,
  currentHourFormatted,
  isDaytime,
  isSunHazardActive,
  money,
  locationName,
  zoneName,
  zoneSlug,
  activeMission = null,
  isLoading = false,
}: GameTopHudProps) {
  const user = useAuthStore((state) => state.user);
  const isNarratorOrAdmin = user?.role === 'MESTRE' || user?.role === 'ADMIN';
  const isSolarWarning = isDaytime || isSunHazardActive;
  const mapTarget = zoneSlug
    ? `/personagem/${characterId}/mapa/${zoneSlug}`
    : `/personagem/${characterId}/mapa`;

  const isMissionPaused = Boolean(activeMission?.isPausedBySunHazard);
  const missionCountdown = useMissionCountdown(
    activeMission?.expiresAt,
    isMissionPaused,
  );
  const isMissionReady =
    Boolean(activeMission?.readyToResolve) ||
    (!isMissionPaused && missionCountdown.isExpired);

  const locationDisplay = locationName
    ? zoneName
      ? `${locationName} • ${zoneName}`
      : locationName
    : 'Nocturna';

  return (
    <header
      aria-label="Status Noturno, Saldo e Localização"
      className="fixed top-3 left-1/2 z-30 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-2 sm:gap-3 rounded-full border border-gold-antique/30 bg-obsidian/85 px-2.5 sm:px-4 py-1.5 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.78)]"
    >
      {isNarratorOrAdmin ? (
        <div className="flex items-center gap-1 shrink-0">
          <Link
            to="/mestre"
            aria-label="Acessar GM Studio"
            title="GM Studio (/mestre)"
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 font-serif text-[11px] font-bold uppercase tracking-wider text-gold-bright hover:text-parchment transition-colors"
          >
            <Crown className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">GM Studio</span>
          </Link>
          <span className="h-3 w-px bg-lead/80" aria-hidden="true" />
          <Link
            to="/vampire"
            aria-label="Acessar Cripta"
            title="Cripta (/vampire)"
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 font-serif text-[11px] font-bold uppercase tracking-wider text-parchment-muted hover:text-gold-bright transition-colors"
          >
            <Skull className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Cripta</span>
          </Link>
        </div>
      ) : (
        <Link
          to="/dashboard"
          aria-label="Abrir Portal da Conta"
          title="Portal da Conta (/dashboard)"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-1.5 py-0.5 font-serif text-[11px] font-bold uppercase tracking-wider text-parchment-muted hover:text-gold-bright transition-colors"
        >
          <Menu className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Portal</span>
        </Link>
      )}

      <span className="h-3.5 w-px shrink-0 bg-lead" aria-hidden="true" />

      {/* Relógio Noturno */}
      <div
        title={
          isSunHazardActive
            ? 'Alerta Solar: retorne imediatamente para um abrigo!'
            : isDaytime
              ? 'Amanhecer (06:00) • Dia em Nocturna'
              : 'Ciclo Noturno de Nocturna (20:00–06:00)'
        }
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold',
          isSunHazardActive
            ? 'text-red-400 animate-pulse'
            : isSolarWarning
              ? 'text-amber-300'
              : 'text-parchment',
        )}
      >
        {isSolarWarning ? (
          <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Moon className="h-3.5 w-3.5 shrink-0 text-gold-bright" aria-hidden="true" />
        )}
        <span>{isLoading ? '--:--' : currentHourFormatted}</span>
        <span className="hidden sm:inline font-sans text-[11px] font-medium text-parchment-muted">
          • {isSunHazardActive ? 'Perigo Solar' : isDaytime ? 'Dia' : 'Nocturna'}
        </span>
      </div>

      <span className="h-3.5 w-px shrink-0 bg-lead" aria-hidden="true" />

      {/* Saldo */}
      <div className="shrink-0 font-mono text-xs font-bold text-gold-bright">
        {isLoading ? 'R$ ---' : formatCurrencyBRL(money)}
      </div>

      <span className="h-3.5 w-px shrink-0 bg-lead" aria-hidden="true" />

      {/* Bairro Atual • Zona */}
      <Link
        to={mapTarget}
        title="Abrir mapa da zona atual"
        className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-950/50 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-900/50 transition-colors"
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
          aria-hidden="true"
        />
        <span className="max-w-[115px] sm:max-w-[220px] truncate">{locationDisplay}</span>
      </Link>

      {/* Chip Global de Operação Ativa */}
      {activeMission && (
        <>
          <span className="h-3.5 w-px shrink-0 bg-lead" aria-hidden="true" />
          <Link
            to={`/personagem/${characterId}/missao-ativa`}
            title={
              isMissionPaused
                ? 'Operação paralisada pelo sol! Abrir Centro de Operação'
                : isMissionReady
                  ? 'Operação concluída! Clique para coletar recompensas'
                  : 'Acompanhar operação ativa'
            }
            className={cn(
              'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors',
              isMissionPaused
                ? 'border-red-500/70 bg-blood-deep/85 text-red-200 hover:bg-blood'
                : isMissionReady
                  ? 'border-gold-bright/80 bg-gold-antique/25 text-gold-bright animate-pulse hover:bg-gold-antique/35'
                  : 'border-cyan-500/50 bg-cyan-950/60 text-cyan-200 hover:border-cyan-400',
            )}
          >
            {isMissionPaused
              ? '☀ Paralisada!'
              : isMissionReady
                ? '✦ Coletar!'
                : `⏳ ${missionCountdown.formatted}`}
          </Link>
        </>
      )}
    </header>
  );
}
