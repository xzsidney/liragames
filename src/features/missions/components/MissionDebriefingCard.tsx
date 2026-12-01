import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Compass,
  FileText,
  Home,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { ResolveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { MissionStepsTimeline } from '@/features/missions/components/MissionStepsTimeline';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';

export interface MissionDebriefingCardProps {
  characterId: string;
  resolved: ResolveIdleMissionResponse;
}

export function MissionDebriefingCard({
  characterId,
  resolved,
}: MissionDebriefingCardProps) {
  const { success, report } = resolved;

  return (
    <div className="space-y-6">
      <section
        className={cn(
          'rounded-2xl border p-6 sm:p-8 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.88)] space-y-5',
          success
            ? 'border-emerald-500/55 bg-gradient-to-b from-emerald-950/45 to-obsidian/95'
            : 'border-red-500/60 bg-gradient-to-b from-blood-deep/55 to-obsidian/95',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-gold-antique">
            Debriefing Pós-Operação
          </span>
          <Badge variant={success ? 'emerald' : 'blood'}>
            {success ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Vitória nas Sombras
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Operação Fracassada
              </>
            )}
          </Badge>
        </div>

        <h1 className="font-decorative text-2xl sm:text-3xl font-bold text-gold-bright">
          {report.title}
        </h1>

        {report.finalChanges && report.finalChanges.length > 0 && (
          <div className="rounded-xl border border-lead/90 bg-obsidian/80 p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-gold-bright">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Recompensas &amp; Consequências Registradas
            </div>
            <ul className="space-y-1.5">
              {report.finalChanges.map((change, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 font-sans text-xs sm:text-sm text-parchment-warm"
                >
                  <span className="text-gold-bright font-bold">•</span>
                  <span>{change}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          <Link
            to={`/personagem/${characterId}`}
            className={buttonVariants({ variant: 'gold', size: 'md', className: 'w-full' })}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ir para o Refúgio
          </Link>
          <Link
            to={`/personagem/${characterId}/ficha`}
            className={buttonVariants({ variant: 'blood', size: 'md', className: 'w-full' })}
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
      </section>

      {report.steps && report.steps.length > 0 && (
        <MissionStepsTimeline steps={report.steps} />
      )}
    </div>
  );
}
