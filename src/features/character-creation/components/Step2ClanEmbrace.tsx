import { AlertTriangle, Droplets, Sparkles } from 'lucide-react';
import { isClanCompatibleWithProfession } from '@/features/character-creation/model/buildVampirePayload';
import type {
  CreationPackage,
  DefinitionClan,
  WizardFormState,
} from '@/features/character-creation/types/creationTypes';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';

interface Step2Props {
  form: WizardFormState;
  clans: DefinitionClan[];
  selectedProfession?: CreationPackage | null;
  onSelectClan: (clanId: string) => void;
}

export function Step2ClanEmbrace({
  form,
  clans,
  selectedProfession,
  onSelectClan,
}: Step2Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright">
          2. O Abraço (Escolha seu Clã)
        </h2>
        <p className="mt-1 font-lore text-sm text-parchment-warm">
          O Sangue que corre em suas veias define suas Disciplinas inatas e a Maldição que você
          carregará pela eternidade.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {clans.map((clan) => {
          const selected = form.clanId === clan.id;
          const { compatible, restricted } = isClanCompatibleWithProfession(
            clan.id,
            selectedProfession,
          );

          return (
            <button
              key={clan.id}
              type="button"
              onClick={() => onSelectClan(clan.id)}
              className={cn(
                'flex flex-col justify-between rounded-2xl border p-5 text-left transition-all',
                selected
                  ? 'border-gold-bright bg-blood/25 shadow-[0_0_24px_rgba(138,3,3,0.35)]'
                  : restricted
                    ? 'border-lead/60 bg-obsidian/50 opacity-75 hover:opacity-100'
                    : 'border-lead bg-obsidian/75 hover:border-gold-antique/60',
              )}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-red-400 shrink-0" />
                    <h3 className="font-decorative text-lg font-bold text-gold-bright">
                      {clan.name}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {clan.sect && <Badge variant="muted">{clan.sect}</Badge>}
                    {compatible && selectedProfession && !restricted && (
                      <Badge variant="active">
                        <Sparkles className="h-3 w-3" />
                        Afinidade
                      </Badge>
                    )}
                    {restricted && (
                      <Badge variant="blood">
                        <AlertTriangle className="h-3 w-3" />
                        Incomum
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                  {clan.description}
                </p>

                <div className="rounded-xl border border-lead/70 bg-charcoal/70 p-3 space-y-1.5">
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-gold-antique">
                    Disciplinas: <span className="text-parchment">{clan.disciplines}</span>
                  </p>
                  <p className="font-lore text-xs text-red-300/90 leading-snug">
                    <strong>Maldição:</strong> {clan.weakness}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
