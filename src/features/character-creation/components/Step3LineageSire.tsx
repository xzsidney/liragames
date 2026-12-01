import { Loader2, ScrollText, Users } from 'lucide-react';
import type {
  CreationPackage,
  SireOption,
  WizardFormState,
} from '@/features/character-creation/types/creationTypes';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Input } from '@/shared/ui/Input';

interface Step3Props {
  form: WizardFormState;
  sires: SireOption[];
  loadingSires: boolean;
  backgroundBundles: CreationPackage[];
  onChangeField: <K extends keyof WizardFormState>(field: K, value: WizardFormState[K]) => void;
}

export function Step3LineageSire({
  form,
  sires,
  loadingSires,
  backgroundBundles,
  onChangeField,
}: Step3Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright">
          3. Linhagem (Senhor &amp; Antecedentes)
        </h2>
        <p className="mt-1 font-lore text-sm text-parchment-warm">
          Escolha o Membro que lhe concedeu o Abraço e os recursos herdados em seus primeiros passos.
        </p>
      </div>

      {/* Seleção de Senhor (Sire) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-gold-bright" />
          <span className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
            Seu Senhor (Sire) *
          </span>
        </div>

        {loadingSires ? (
          <div className="flex items-center gap-2 rounded-xl border border-lead bg-obsidian/70 p-4 font-sans text-xs text-parchment-muted">
            <Loader2 className="h-4 w-4 animate-spin text-gold-bright" />
            Consultando linhagens do Clã em Nocturna...
          </div>
        ) : sires.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sires.map((sire) => {
              const selected = form.sire === sire.name;
              return (
                <button
                  key={sire.id}
                  type="button"
                  onClick={() => onChangeField('sire', sire.name)}
                  className={cn(
                    'rounded-xl border p-4 text-left transition-all',
                    selected
                      ? 'border-gold-bright bg-blood/20'
                      : 'border-lead bg-obsidian/70 hover:border-gold-antique/55',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-sm font-bold text-gold-bright">
                      {sire.name}
                    </span>
                    <Badge variant="gold">{sire.generation}ª Geração</Badge>
                  </div>
                  {sire.concept && (
                    <p className="mt-1.5 font-lore text-xs text-parchment-muted">
                      {sire.concept}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-lead/80 bg-obsidian/60 px-4 py-3 font-lore text-xs text-parchment-muted">
            Nenhum ancião deste Clã cadastrado como NPC público. Informe o nome do seu Senhor
            abaixo.
          </p>
        )}

        <Input
          label="Nome do Senhor (ou personalize livremente) *"
          placeholder="Ex.: Valéria D'Ávila ou Desconhecido"
          value={form.sire}
          onChange={(e) => onChangeField('sire', e.target.value)}
        />
      </div>

      {/* Pacote de Antecedentes */}
      <div className="space-y-3 pt-2 border-t border-lead/70">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-gold-bright" />
          <span className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
            Pacote de Antecedentes *
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {backgroundBundles.map((pkg) => {
            const selected = form.backgroundPackageId === pkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onChangeField('backgroundPackageId', pkg.id)}
                className={cn(
                  'rounded-xl border p-4 text-left transition-all',
                  selected
                    ? 'border-gold-bright bg-blood/20 shadow-[0_0_18px_rgba(201,160,80,0.2)]'
                    : 'border-lead bg-obsidian/70 hover:border-gold-antique/55',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-sm font-bold text-gold-bright">{pkg.name}</h3>
                  {selected && <Badge variant="gold">Selecionado</Badge>}
                </div>
                <p className="mt-2 font-lore text-xs text-parchment-warm leading-relaxed">
                  {pkg.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
