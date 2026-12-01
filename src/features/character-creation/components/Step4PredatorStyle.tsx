import { Flame } from 'lucide-react';
import { resolvePredatorIdFromPackage } from '@/features/character-creation/model/buildVampirePayload';
import type {
  CreationPackage,
  DefinitionPredator,
  WizardFormState,
} from '@/features/character-creation/types/creationTypes';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';

interface Step4Props {
  form: WizardFormState;
  predatorPackages: CreationPackage[];
  predators: DefinitionPredator[];
  onSelectPredatorPackage: (packageId: string, predatorId: string) => void;
  onSelectPredatorDirect: (predatorId: string) => void;
}

export function Step4PredatorStyle({
  form,
  predatorPackages,
  predators,
  onSelectPredatorPackage,
  onSelectPredatorDirect,
}: Step4Props) {
  const usePackages = predatorPackages.length > 0;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright">
          4. Estilo de Caça (Tipo de Predador)
        </h2>
        <p className="mt-1 font-lore text-sm text-parchment-warm">
          Como você alimenta a Besta nas noites de São Paulo? Seu estilo concede bônus de caça e
          habilidades específicas.
        </p>
      </div>

      {usePackages ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {predatorPackages.map((pkg) => {
            const linkedPredatorId = resolvePredatorIdFromPackage(pkg) ?? '';
            const predatorDef = predators.find((p) => p.id === linkedPredatorId);
            const selected = form.predatorPackageId === pkg.id;

            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onSelectPredatorPackage(pkg.id, linkedPredatorId)}
                className={cn(
                  'flex flex-col justify-between rounded-2xl border p-5 text-left transition-all',
                  selected
                    ? 'border-gold-bright bg-blood/25 shadow-[0_0_20px_rgba(138,3,3,0.3)]'
                    : 'border-lead bg-obsidian/75 hover:border-gold-antique/55',
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Flame className="h-4 w-4 text-red-400 shrink-0" />
                      <h3 className="font-serif text-base font-bold text-gold-bright">
                        {pkg.name}
                      </h3>
                    </div>
                    {selected && <Badge variant="gold">Selecionado</Badge>}
                  </div>

                  <p className="font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                    {pkg.description}
                  </p>

                  {predatorDef && (
                    <div className="rounded-xl border border-lead/70 bg-charcoal/70 p-3 space-y-1">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-gold-antique">
                        Reserva de Caça:{' '}
                        <span className="text-parchment">{predatorDef.huntingPool}</span>
                      </p>
                      <p className="font-lore text-xs text-parchment-muted">
                        {predatorDef.modifiers}
                      </p>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {predators.map((pred) => {
            const selected = form.predatorId === pred.id;
            return (
              <button
                key={pred.id}
                type="button"
                onClick={() => onSelectPredatorDirect(pred.id)}
                className={cn(
                  'flex flex-col justify-between rounded-2xl border p-5 text-left transition-all',
                  selected
                    ? 'border-gold-bright bg-blood/25 shadow-[0_0_20px_rgba(138,3,3,0.3)]'
                    : 'border-lead bg-obsidian/75 hover:border-gold-antique/55',
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-gold-bright">{pred.name}</h3>
                    {selected && <Badge variant="gold">Selecionado</Badge>}
                  </div>
                  <p className="font-lore text-xs sm:text-sm text-parchment-warm">
                    {pred.description}
                  </p>
                  <div className="rounded-xl border border-lead/70 bg-charcoal/70 p-3 space-y-1">
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-gold-antique">
                      Reserva de Caça: <span className="text-parchment">{pred.huntingPool}</span>
                    </p>
                    <p className="font-lore text-xs text-parchment-muted">{pred.modifiers}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
