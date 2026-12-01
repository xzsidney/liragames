import { Link } from 'react-router-dom';
import { Crosshair, MapPin, Radio, Sparkles } from 'lucide-react';
import type { RadarLocationNode } from '@/features/character/types/characterDetail';
import {
  CHANNEL_META,
  findDistrictMapTarget,
  SEVERITY_META,
} from '@/features/rumors/model/rumorsHelpers';
import type { WorldNewsItem } from '@/features/rumors/types/rumors';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';

export interface NewsChannelCardProps {
  characterId: string;
  item: WorldNewsItem;
  zones: RadarLocationNode[];
}

export function NewsChannelCard({ characterId, item, zones }: NewsChannelCardProps) {
  const channelMeta = CHANNEL_META[item.channel];
  const severityMeta = SEVERITY_META[item.severity];
  const mapTarget = findDistrictMapTarget(zones, item.districtName, item.districtSlug);

  return (
    <article
      className={cn(
        'rounded-2xl border p-5 transition-all duration-200 hover:border-gold-antique/55',
        channelMeta.cardClass,
      )}
    >
      {/* Linha superior: Canal, Severidade, Eco, Timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold',
              channelMeta.badgeClass,
            )}
          >
            <span>{channelMeta.emoji}</span>
            {channelMeta.label}
          </span>

          <Badge variant={severityMeta.variant}>{severityMeta.label}</Badge>

          {item.sourceType === 'CHARACTER_ECHO' && (
            <Badge variant="gold" className="gap-1">
              <Sparkles className="h-3 w-3" />
              ECO DA SUA ATIVIDADE
            </Badge>
          )}
        </div>

        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-parchment-muted">
          <Radio className="h-3 w-3 opacity-75" />
          {item.timestampLabel}
        </span>
      </div>

      {/* Manchete */}
      <h2
        className={cn(
          'text-lg sm:text-xl font-bold leading-snug',
          channelMeta.isMonoTerminal
            ? 'font-mono text-emerald-200 tracking-tight'
            : item.channel === 'GAZETA'
              ? 'font-decorative text-gold-bright'
              : 'font-sans text-parchment',
        )}
      >
        {item.headline}
      </h2>

      {/* Corpo do Boletim */}
      <p
        className={cn(
          'mt-2.5 text-sm leading-relaxed',
          channelMeta.isMonoTerminal
            ? 'font-mono text-xs sm:text-[13px] text-emerald-100/85'
            : 'font-lore text-[15px] text-parchment/90',
        )}
      >
        {item.body}
      </p>

      {/* Rodapé: Tags + Bairro + Atalho para o Mapa */}
      <div className="mt-4 pt-3 border-t border-lead/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.districtName && (
            <span className="inline-flex items-center gap-1 rounded-md border border-lead bg-obsidian/80 px-2 py-0.5 font-mono text-[11px] text-parchment">
              <MapPin className="h-3 w-3 text-gold-antique" />
              {item.districtName}
            </span>
          )}
          {item.tags?.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-obsidian/60 px-2 py-0.5 font-mono text-[10px] text-parchment-muted"
            >
              #{tag}
            </span>
          ))}
        </div>

        {mapTarget && (
          <Link
            to={`/personagem/${characterId}/mapa/${mapTarget.zoneSlug}?d=${mapTarget.districtId}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/45 bg-obsidian/90 px-3 py-1.5 font-mono text-xs font-medium text-gold-bright hover:border-gold-bright hover:bg-gold-antique/15 transition-colors"
          >
            <Crosshair className="h-3.5 w-3.5" />
            Ver Bairro no Mapa →
          </Link>
        )}
      </div>
    </article>
  );
}
