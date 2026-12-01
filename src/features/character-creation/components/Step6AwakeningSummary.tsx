import { Coins, Droplets, Heart, Shield, User } from 'lucide-react';
import type { ComputedVampirePreview } from '@/features/character-creation/model/buildVampirePayload';
import type {
  DefinitionClan,
  WizardFormState,
} from '@/features/character-creation/types/creationTypes';
import { resolveMediaUrl } from '@/shared/lib/media';
import { Badge } from '@/shared/ui/Badge';

interface Step6Props {
  form: WizardFormState;
  clan?: DefinitionClan | null;
  preview: ComputedVampirePreview;
}

export function Step6AwakeningSummary({ form, clan, preview }: Step6Props) {
  const portraitSrc = resolveMediaUrl(form.avatarUrl);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright">
          6. Resumo do Despertar
        </h2>
        <p className="mt-1 font-lore text-sm text-parchment-warm">
          Confira os atributos calculados do seu neófito antes de despertar em Nocturna e escolher
          seu Refúgio inicial.
        </p>
      </div>

      {/* Cabeçalho do Neófito */}
      <div className="flex flex-col gap-5 rounded-2xl border border-gold-antique/45 bg-obsidian/80 p-5 sm:flex-row sm:items-center">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-gold-bright/70 bg-charcoal flex items-center justify-center">
          {portraitSrc ? (
            <img src={portraitSrc} alt={form.name} className="h-full w-full object-cover" />
          ) : (
            <User className="h-10 w-10 text-parchment-muted/60" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-decorative text-2xl font-bold text-gold-bright">
              {form.name || 'Neófito Sem Nome'}
            </h3>
            <Badge variant="blood">12ª Geração</Badge>
            <Badge variant="gold">{clan?.name ?? 'Caitiff'}</Badge>
          </div>
          <p className="font-lore text-sm text-parchment-warm">
            {form.concept || 'Sem conceito definido'} • Senhor: {form.sire || 'Desconhecido'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/60 bg-blood/20 px-2.5 py-1 text-red-200">
              <Heart className="h-3.5 w-3.5 text-red-400" />
              Vitalidade: {preview.healthMax}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/45 bg-charcoal px-2.5 py-1 text-gold-bright">
              <Shield className="h-3.5 w-3.5" />
              Vontade: {preview.willpowerMax}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/50 bg-emerald-950/40 px-2.5 py-1 text-emerald-200">
              <Coins className="h-3.5 w-3.5 text-emerald-400" />
              R$ 500 iniciais
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-lead bg-charcoal px-2.5 py-1 text-parchment-warm">
              <Droplets className="h-3.5 w-3.5 text-red-400" />
              Predador: {preview.resolvedPredatorName}
            </span>
          </div>
        </div>
      </div>

      {/* Atributos & Perícias */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-lead bg-obsidian/70 p-4 space-y-3">
          <h4 className="font-serif text-xs font-bold uppercase tracking-widest text-gold-bright">
            Atributos Calculados
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {preview.attributes.map((attr) => (
              <div
                key={attr.id}
                className="flex items-center justify-between rounded-lg border border-lead/60 bg-charcoal/70 px-3 py-1.5 text-xs"
              >
                <span className="text-parchment-warm truncate">{attr.name}</span>
                <span className="font-mono font-bold text-gold-bright">{attr.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-lead bg-obsidian/70 p-4 space-y-3">
          <h4 className="font-serif text-xs font-bold uppercase tracking-widest text-gold-bright">
            Perícias &amp; Disciplinas Iniciais
          </h4>
          <div className="flex flex-wrap gap-2">
            {preview.clanDisciplinesPreview.map((d) => (
              <Badge key={d.name} variant="blood">
                {d.name} {d.value}
              </Badge>
            ))}
            {preview.skills.map((s) => (
              <Badge key={s.id} variant="muted">
                {s.name} {s.value}
              </Badge>
            ))}
          </div>

          {preview.backgrounds.length > 0 && (
            <div className="pt-2 border-t border-lead/60">
              <p className="font-sans text-[11px] uppercase tracking-wider text-parchment-muted mb-1.5">
                Antecedentes
              </p>
              <div className="flex flex-wrap gap-1.5">
                {preview.backgrounds.map((b) => (
                  <Badge key={b.id} variant="gold">
                    {b.name} {b.value}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
