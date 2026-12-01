import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Droplets,
  Heart,
  Map as MapIcon,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type {
  CharacterDetail,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import type { CharacterStatusTag } from '@/features/rumors/types/rumors';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export interface RumorsSidebarProps {
  characterId: string;
  character: CharacterDetail | null;
  nightStatus: NightStatusResponse | null;
  statusTags: CharacterStatusTag[];
  threatLevelLabel: string;
  threatSummary: string;
  discoveredCount: number;
  totalDistricts: number;
}

export function RumorsSidebar({
  characterId,
  character,
  nightStatus,
  statusTags,
  threatLevelLabel,
  threatSummary,
  discoveredCount,
  totalDistricts,
}: RumorsSidebarProps) {
  const hunger = Math.max(0, Math.min(5, character?.hunger ?? 1));
  const humanity = Math.max(0, Math.min(10, character?.humanity ?? 7));
  const clockLabel = nightStatus?.currentHourFormatted ?? '20:00';
  const progressPct = totalDistricts > 0 ? Math.min(100, Math.round((discoveredCount / totalDistricts) * 100)) : 0;

  const hasCriticalOrHighTag = statusTags.some(
    (t) => t.severity === 'CRITICAL' || t.severity === 'HIGH',
  );

  return (
    <aside className="space-y-5">
      {/* Card 1 — Status de Exposição & Tags */}
      <Card className="p-5 border-lead bg-charcoal/95 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-lead/70 pb-3">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-widest text-gold-antique">
              Vigilância Pessoal
            </span>
            <h2 className="font-decorative text-base font-bold text-gold-bright">
              Status de Exposição & Tags
            </h2>
          </div>
          <ShieldAlert className="h-5 w-5 text-gold-antique" />
        </div>

        {/* Indicadores Reais */}
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-lead bg-obsidian/90 p-3 text-center">
          <div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-parchment-muted">
              <Droplets className="h-3 w-3 text-blood-neon" />
              Fome
            </span>
            <strong
              className={cn(
                'mt-0.5 block font-mono text-base',
                hunger >= 4 ? 'text-blood-neon' : 'text-parchment',
              )}
            >
              {hunger}/5
            </strong>
          </div>
          <div className="border-x border-lead/70">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-parchment-muted">
              <Heart className="h-3 w-3 text-gold-antique" />
              Human.
            </span>
            <strong className="mt-0.5 block font-mono text-base text-parchment">
              {humanity}/10
            </strong>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-parchment-muted">
              <Clock className="h-3 w-3 text-gold-bright" />
              Relógio
            </span>
            <strong className="mt-0.5 block font-mono text-base text-gold-bright">
              {clockLabel}
            </strong>
          </div>
        </div>

        {/* Bloco Marcas & Alertas Ativos */}
        <div className="space-y-2.5">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-parchment-muted">
            Marcas & Alertas Ativos
          </span>

          {!hasCriticalOrHighTag && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
              <div>
                <span className="block font-sans text-xs font-semibold text-emerald-200">
                  Máscara Intacta
                </span>
                <p className="mt-0.5 font-sans text-[11px] text-emerald-100/80 leading-relaxed">
                  Nenhum mandado policial ou caçada de sangue ativo contra você.
                </p>
              </div>
            </div>
          )}

          {statusTags.map((tag) => (
            <div
              key={tag.code}
              className={cn(
                'flex items-start gap-2.5 rounded-xl border p-3',
                tag.severity === 'CRITICAL' || tag.severity === 'HIGH'
                  ? 'border-blood-neon/55 bg-blood-dark/35'
                  : 'border-gold-antique/45 bg-gold-antique/10',
              )}
            >
              <AlertTriangle
                className={cn(
                  'h-4 w-4 shrink-0 mt-0.5',
                  tag.severity === 'CRITICAL' || tag.severity === 'HIGH'
                    ? 'text-blood-neon'
                    : 'text-gold-bright',
                )}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-parchment">
                    {tag.label}
                  </span>
                  <Badge
                    variant={
                      tag.severity === 'CRITICAL' || tag.severity === 'HIGH' ? 'blood' : 'gold'
                    }
                  >
                    {tag.code}
                  </Badge>
                </div>
                <p className="mt-1 font-sans text-[11px] text-parchment-muted leading-relaxed">
                  {tag.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Card 2 — Termômetro de Nocturna */}
      <Card className="p-5 border-lead bg-charcoal/95 space-y-4">
        <div className="border-b border-lead/70 pb-3">
          <span className="block font-mono text-[10px] uppercase tracking-widest text-gold-antique">
            Pulso da Cidade
          </span>
          <h2 className="font-decorative text-base font-bold text-gold-bright">
            Termômetro de Nocturna
          </h2>
        </div>

        {/* Progresso real de exploração */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-sans text-parchment-muted">Bairros Mapeados</span>
            <strong className="font-mono text-gold-bright">
              {discoveredCount} / {totalDistricts}
            </strong>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-obsidian border border-lead">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-antique to-gold-bright transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Clima político da cidade */}
        <div className="rounded-xl border border-gold-antique/30 bg-obsidian/90 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Ameaça SI
            </span>
            <Badge variant="blood">{threatLevelLabel}</Badge>
          </div>
          <p className="font-lore text-xs sm:text-[13px] text-parchment/90 leading-relaxed">
            {threatSummary}
          </p>
        </div>

        <Link
          to={`/personagem/${characterId}/mapa`}
          className={buttonVariants({ variant: 'gold', size: 'md', className: 'w-full' })}
        >
          <MapIcon className="h-4 w-4" />
          Abrir Mapa Macro
        </Link>
      </Card>
    </aside>
  );
}
