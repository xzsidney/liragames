import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Compass,
  Droplet,
  FileText,
  Home,
  Moon,
  Siren,
  XCircle,
} from 'lucide-react';
import { formatCurrencyBRL } from '@/features/character/model/refugeVisuals';
import type {
  NightStatusResponse,
  ResolveIdleMissionResponse,
} from '@/features/character/types/characterDetail';
import { MissionCheckpointsGrid } from '@/features/missions/components/MissionCheckpointsGrid';
import { cn } from '@/shared/lib/cn';
import { buttonVariants } from '@/shared/ui/Button';

export interface MissionDebriefingCardProps {
  characterId: string;
  resolved: ResolveIdleMissionResponse;
  nightStatus?: NightStatusResponse | null;
}

function parseFinalChangesMetrics(finalChanges: string[] = []): {
  xpLabel: string | null;
  moneyLabel: string | null;
  summaryText: string;
} {
  let xpLabel: string | null = null;
  let moneyLabel: string | null = null;

  for (const line of finalChanges) {
    const xpMatch = line.match(/([+-]?\d+)\s*XP/i);
    if (xpMatch && !xpLabel) {
      const val = Number(xpMatch[1]);
      xpLabel = `${val >= 0 ? '+' : ''}${val} XP`;
    }
    const moneyMatch = line.match(/R\$\s*([\d.,]+)/i);
    if (moneyMatch && !moneyLabel) {
      moneyLabel = `+R$ ${moneyMatch[1]}`;
    }
  }

  return {
    xpLabel,
    moneyLabel,
    summaryText: finalChanges.join(' • '),
  };
}

function DebriefingArtwork({ success }: { success: boolean }) {
  return (
    <div
      className={cn(
        'relative h-36 sm:h-40 w-full overflow-hidden border-b border-lead/80',
        success
          ? 'bg-gradient-to-b from-[#0b1815] via-[#131d19] to-[#0b0d10]'
          : 'bg-gradient-to-b from-[#24090d] via-[#180a0d] to-[#0b0a0c]',
      )}
    >
      <svg
        viewBox="0 0 800 180"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Lua ou Brilho Carmesim */}
        <circle
          cx="580"
          cy="52"
          r="22"
          fill={success ? 'rgba(229, 199, 107, 0.35)' : 'rgba(239, 68, 68, 0.25)'}
        />

        {/* Skyline de Nocturna */}
        <rect x="35" y="75" width="70" height="90" fill="#090b0f" />
        <rect x="120" y="55" width="85" height="110" fill="#0b0d12" />
        <rect x="225" y="70" width="60" height="95" fill="#080a0e" />
        <rect x="305" y="60" width="90" height="105" fill="#0b0d12" />
        <rect x="415" y="80" width="75" height="85" fill="#080a0e" />
        <rect x="510" y="65" width="80" height="100" fill="#0a0c11" />
        <rect x="610" y="50" width="70" height="115" fill="#0b0d12" />
        <rect x="695" y="78" width="75" height="87" fill="#080a0e" />

        {/* Linha do chão */}
        <line
          x1="0"
          y1="164"
          x2="800"
          y2="164"
          stroke={success ? 'rgba(201, 168, 76, 0.45)' : 'rgba(239, 68, 68, 0.45)'}
          strokeWidth="1.5"
        />

        {success ? (
          <>
            {/* Partículas douradas */}
            <circle cx="240" cy="48" r="2.5" fill="#e5c76b" fillOpacity="0.6" />
            <circle cx="310" cy="95" r="2" fill="#e5c76b" fillOpacity="0.5" />
            <circle cx="465" cy="42" r="2.5" fill="#e5c76b" fillOpacity="0.65" />
            <circle cx="520" cy="112" r="2" fill="#e5c76b" fillOpacity="0.45" />
            <circle cx="640" cy="84" r="2.5" fill="#e5c76b" fillOpacity="0.55" />
            <circle cx="170" cy="120" r="2" fill="#e5c76b" fillOpacity="0.45" />

            {/* Círculo de vitória */}
            <ellipse
              cx="350"
              cy="164"
              rx="28"
              ry="6"
              fill="none"
              stroke="#c9a84c"
              strokeOpacity="0.7"
              strokeWidth="1.2"
            />
          </>
        ) : (
          <>
            {/* Chuva intensa */}
            <line x1="120" y1="20" x2="114" y2="38" stroke="#94a3b8" strokeOpacity="0.35" />
            <line x1="210" y1="60" x2="204" y2="78" stroke="#94a3b8" strokeOpacity="0.35" />
            <line x1="340" y1="30" x2="334" y2="48" stroke="#94a3b8" strokeOpacity="0.35" />
            <line x1="460" y1="80" x2="454" y2="98" stroke="#94a3b8" strokeOpacity="0.35" />
            <line x1="560" y1="45" x2="554" y2="63" stroke="#94a3b8" strokeOpacity="0.35" />
            <line x1="670" y1="90" x2="664" y2="108" stroke="#94a3b8" strokeOpacity="0.35" />
          </>
        )}

        {/* Silhueta do Vampiro no palco */}
        <path d="M346 116 L326 154 L352 152 Z" fill="#6b0f17" />
        <rect x="344" y="118" width="12" height="28" fill="#141418" />
        <rect x="345" y="146" width="4" height="18" fill="#141418" />
        <rect x="351" y="146" width="4" height="18" fill="#141418" />
        <circle cx="350" cy="108" r="8" fill="#f3efe6" />
      </svg>
    </div>
  );
}

export function MissionDebriefingCard({
  characterId,
  resolved,
  nightStatus,
}: MissionDebriefingCardProps) {
  const [showSteps, setShowSteps] = useState(false);
  const { success, report, character } = resolved;

  const metrics = useMemo(
    () => parseFinalChangesMetrics(report.finalChanges),
    [report.finalChanges],
  );

  const hourLabel = nightStatus?.currentHourFormatted ?? '02:00';
  const healthMax = character.healthMax ?? 8;
  const healthCurrent =
    healthMax -
    (character.healthDamageAggravated ?? 0) -
    (character.healthDamageSuperficial ?? 0);
  const availableXp = Math.max(
    0,
    (character.experienceTotal ?? 0) - (character.experienceSpent ?? 0),
  );
  const hungerVal = character.hunger ?? 1;

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-gold-antique/40 bg-obsidian/95 shadow-[0_26px_70px_rgba(0,0,0,0.92)]">
        {/* Topo Ilustrado + Badges */}
        <div className="relative">
          <DebriefingArtwork success={success} />

          <div className="absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-serif text-[10.5px] font-bold uppercase tracking-wider backdrop-blur-md',
                success
                  ? 'border-emerald-500/55 bg-emerald-950/85 text-emerald-200'
                  : 'border-red-500/60 bg-blood-deep/90 text-red-200',
              )}
            >
              {success ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Operação Concluída • Máscara Preservada
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Operação Comprometida • Rastros Deixados
                </>
              )}
            </span>

            {success ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-antique/45 bg-obsidian/85 px-3 py-1 font-mono text-xs font-bold text-gold-bright backdrop-blur-md">
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                {hourLabel}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/55 bg-blood-deep/85 px-3 py-1 font-serif text-[10.5px] font-bold uppercase tracking-wider text-red-200 backdrop-blur-md">
                <Siren className="h-3.5 w-3.5" aria-hidden="true" />
                Alerta no Bairro
              </span>
            )}
          </div>
        </div>

        {/* Faixa de Título */}
        <div
          className={cn(
            'px-5 sm:px-7 py-5 border-b border-lead/80',
            success
              ? 'bg-gradient-to-r from-emerald-950/45 via-obsidian to-obsidian'
              : 'bg-gradient-to-r from-blood-deep/65 via-obsidian to-obsidian',
          )}
        >
          <h1
            className={cn(
              'font-decorative text-xl sm:text-2xl font-bold uppercase tracking-wide',
              success ? 'text-gold-bright' : 'text-red-200',
            )}
          >
            {success ? report.title : `Falha em ${report.title}`}
          </h1>
          <p className="mt-1 font-sans text-xs sm:text-sm text-parchment-warm">
            {success
              ? 'Seu personagem cumpriu os objetivos nas sombras e retornou em segurança.'
              : 'A incursão sofreu reveses em campo. Verifique suas condições e rastros antes da próxima ação.'}
          </p>
        </div>

        {/* Corpo do Debriefing */}
        <div className="p-5 sm:p-7 space-y-5">
          {/* 3 Cards de Métricas */}
          {success ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-lead bg-charcoal/70 p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                  Experiência
                </span>
                <strong className="mt-1 block font-serif text-lg font-bold text-gold-bright">
                  {metrics.xpLabel ?? `${availableXp} XP livre`}
                </strong>
              </div>
              <div className="rounded-xl border border-lead bg-charcoal/70 p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                  Recursos
                </span>
                <strong className="mt-1 block font-serif text-lg font-bold text-parchment">
                  {metrics.moneyLabel ?? formatCurrencyBRL(character.money ?? 0)}
                </strong>
              </div>
              <div className="rounded-xl border border-lead bg-charcoal/70 p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                  Fome Atual
                </span>
                <strong className="mt-1 inline-flex items-center gap-1.5 font-serif text-lg font-bold text-red-300">
                  <Droplet className="h-4 w-4 text-red-400" aria-hidden="true" />
                  {hungerVal}/5
                </strong>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-red-500/35 bg-blood-deep/25 p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                  Vitalidade Atual
                </span>
                <strong className="mt-1 block font-serif text-lg font-bold text-red-200">
                  {Math.max(0, healthCurrent)}/{healthMax}
                </strong>
              </div>
              <div className="rounded-xl border border-red-500/35 bg-blood-deep/25 p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                  Fome da Besta
                </span>
                <strong className="mt-1 inline-flex items-center gap-1.5 font-serif text-lg font-bold text-red-300">
                  <Droplet className="h-4 w-4 text-red-400" aria-hidden="true" />
                  {hungerVal}/5
                </strong>
              </div>
              <div className="rounded-xl border border-red-500/35 bg-blood-deep/25 p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                  Saldo Atual
                </span>
                <strong className="mt-1 block font-serif text-lg font-bold text-parchment">
                  {formatCurrencyBRL(character.money ?? 0)}
                </strong>
              </div>
            </div>
          )}

          {/* Boletim SchreckNET / Plantão TV com as mudanças reais */}
          <div
            className={cn(
              'rounded-xl border p-4 space-y-2 border-l-4',
              success
                ? 'border-lead border-l-sky-500 bg-charcoal/55'
                : 'border-red-500/35 border-l-red-500 bg-blood-deep/25',
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'rounded px-2 py-0.5 font-serif text-[10px] font-bold uppercase tracking-wider',
                  success
                    ? 'bg-sky-950/90 text-sky-300 border border-sky-500/40'
                    : 'bg-blood text-white',
                )}
              >
                {success ? '🕸️ SCHRECKNET' : '📺 PLANTÃO TV'}
              </span>
              <span className="font-mono text-[10.5px] text-parchment-muted">
                {success ? 'DIRETOR DE MUNDO' : 'REPERCUSSÃO NA MÍDIA'} • {hourLabel}
              </span>
            </div>

            {report.finalChanges && report.finalChanges.length > 0 ? (
              <ul className="space-y-1 font-sans text-xs sm:text-sm text-parchment-warm">
                {report.finalChanges.map((change, idx) => (
                  <li key={idx}>{change}</li>
                ))}
              </ul>
            ) : (
              <p className="font-sans text-xs sm:text-sm text-parchment-warm">
                {success
                  ? `Operação "${report.title}" concluída sem quebra da Máscara.`
                  : `Confronto registrado após tentativa frustrada em "${report.title}".`}
              </p>
            )}
          </div>

          {/* Acordeão para revisar checkpoints */}
          {report.steps && report.steps.length > 0 && (
            <div className="rounded-xl border border-lead/80 bg-charcoal/45 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSteps((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-2.5 font-sans text-xs text-parchment-warm hover:text-gold-bright transition-colors cursor-pointer"
              >
                <span>Revisar checkpoints da operação ({report.steps.length})</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    showSteps && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
              {showSteps && (
                <div className="border-t border-lead/70 p-3">
                  <MissionCheckpointsGrid
                    steps={report.steps}
                    selectedOrder={null}
                    onSelectStep={() => {}}
                  />
                </div>
              )}
            </div>
          )}

          {/* Botões de Saída */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <Link
              to={`/personagem/${characterId}`}
              className={buttonVariants({
                variant: 'gold',
                size: 'md',
                className: 'w-full',
              })}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Ir para o Refúgio
            </Link>
            <Link
              to={`/personagem/${characterId}/ficha`}
              className={buttonVariants({
                variant: 'blood',
                size: 'md',
                className: 'w-full',
              })}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Gastar XP na Ficha
            </Link>
            <Link
              to={`/personagem/${characterId}/mapa`}
              className={buttonVariants({
                variant: 'outline',
                size: 'md',
                className: 'w-full',
              })}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Voltar ao Mapa
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
