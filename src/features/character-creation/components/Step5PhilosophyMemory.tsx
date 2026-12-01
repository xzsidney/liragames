import type { WizardFormState } from '@/features/character-creation/types/creationTypes';
import { Input } from '@/shared/ui/Input';

interface Step5Props {
  form: WizardFormState;
  onChangeField: <K extends keyof WizardFormState>(field: K, value: WizardFormState[K]) => void;
}

export function Step5PhilosophyMemory({ form, onChangeField }: Step5Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright">
          5. Filosofia &amp; Memória
        </h2>
        <p className="mt-1 font-lore text-sm text-parchment-warm">
          O que impede a Besta de devorar sua Humanidade? Defina sua âncora mortal e seus
          objetivos na noite paulistana.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Ambição (Objetivo de Longo Prazo)"
          placeholder="Ex.: Dominar o tráfico de influência na Bela Vista"
          value={form.ambition}
          onChange={(e) => onChangeField('ambition', e.target.value)}
        />
        <Input
          label="Desejo (Meta Imediata)"
          placeholder="Ex.: Descobrir quem ordenou a morte do meu mentor"
          value={form.desire}
          onChange={(e) => onChangeField('desire', e.target.value)}
        />
      </div>

      <Input
        label="Pilar Humano (Touchstone)"
        placeholder="Ex.: Minha irmã caçula Clara, que ainda trabalha no hospital"
        value={form.touchstone}
        onChange={(e) => onChangeField('touchstone', e.target.value)}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="vampire-history"
          className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm"
        >
          Breve História &amp; Memória do Abraço
        </label>
        <textarea
          id="vampire-history"
          rows={5}
          placeholder="Conte como você foi escolhido(a), o que perdeu na noite do Abraço e como enxerga Nocturna..."
          value={form.history}
          onChange={(e) => onChangeField('history', e.target.value)}
          className="w-full rounded-xl border border-lead bg-obsidian/90 px-4 py-3 font-lore text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
        />
      </div>
    </div>
  );
}
