import { useMemo, useState, type ChangeEvent } from 'react';
import { Briefcase, Loader2, Search, Upload, User } from 'lucide-react';
import type { CreationPackage, WizardFormState } from '@/features/character-creation/types/creationTypes';
import { cn } from '@/shared/lib/cn';
import { resolveMediaUrl } from '@/shared/lib/media';
import { Badge } from '@/shared/ui/Badge';
import { Input } from '@/shared/ui/Input';

interface Step1Props {
  form: WizardFormState;
  professions: CreationPackage[];
  isUploadingPortrait: boolean;
  onChangeField: <K extends keyof WizardFormState>(field: K, value: WizardFormState[K]) => void;
  onUploadPortrait: (file: File) => void;
}

export function Step1IdentityProfession({
  form,
  professions,
  isUploadingPortrait,
  onChangeField,
  onUploadPortrait,
}: Step1Props) {
  const [search, setSearch] = useState('');

  const filteredProfessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return professions;
    return professions.filter(
      (pkg) =>
        pkg.name.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q),
    );
  }, [professions, search]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadPortrait(file);
    }
    event.target.value = '';
  };

  const portraitSrc = resolveMediaUrl(form.avatarUrl);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright">
          1. Identidade &amp; Passado Mortal
        </h2>
        <p className="mt-1 font-lore text-sm text-parchment-warm">
          Quem você era antes do Abraço? Seu passado mortal define sua base de atributos e perícias.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[160px_1fr]">
        {/* Retrato Opcional */}
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-lead bg-obsidian/70 p-4">
          <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-gold-antique/50 bg-charcoal flex items-center justify-center">
            {portraitSrc ? (
              <img
                src={portraitSrc}
                alt={form.name || 'Retrato'}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-10 w-10 text-parchment-muted/60" />
            )}
            {isUploadingPortrait && (
              <div className="absolute inset-0 flex items-center justify-center bg-obsidian/80">
                <Loader2 className="h-6 w-6 animate-spin text-gold-bright" />
              </div>
            )}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gold-antique/45 bg-charcoal px-3 py-1.5 font-sans text-xs font-semibold text-gold-bright hover:bg-obsidian transition-colors">
            <Upload className="h-3.5 w-3.5" />
            {form.avatarUrl ? 'Trocar Retrato' : 'Enviar Retrato'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploadingPortrait}
            />
          </label>
          <span className="font-sans text-[10px] text-parchment-muted text-center">
            Opcional (PNG/JPG)
          </span>
        </div>

        {/* Campos de Identidade */}
        <div className="space-y-4">
          <Input
            label="Nome do Membro *"
            placeholder="Ex.: Helena Vasconcelos"
            value={form.name}
            onChange={(e) => onChangeField('name', e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Conceito *"
              placeholder="Ex.: Jornalista Investigativa Nocturna"
              value={form.concept}
              onChange={(e) => onChangeField('concept', e.target.value)}
            />
            <Input
              label="Idade Aparente"
              placeholder="Ex.: 28 anos"
              value={form.apparentAge}
              onChange={(e) => onChangeField('apparentAge', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Pacote de Profissão */}
      <div className="space-y-3 pt-2 border-t border-lead/70">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-gold-bright" />
            <span className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
              Profissão Mortal *
            </span>
          </div>
          <div className="w-full sm:w-64">
            <Input
              type="search"
              placeholder="Buscar profissão..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-3.5 w-3.5" />}
            />
          </div>
        </div>

        {filteredProfessions.length === 0 ? (
          <p className="rounded-xl border border-lead bg-obsidian/60 p-4 text-center font-lore text-sm text-parchment-muted">
            Nenhuma profissão encontrada para "{search}".
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 max-h-[340px] overflow-y-auto pr-1">
            {filteredProfessions.map((pkg) => {
              const selected = form.professionPackageId === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => onChangeField('professionPackageId', pkg.id)}
                  className={cn(
                    'flex flex-col justify-between rounded-xl border p-4 text-left transition-all',
                    selected
                      ? 'border-gold-bright bg-blood/20 shadow-[0_0_18px_rgba(201,160,80,0.2)]'
                      : 'border-lead bg-obsidian/70 hover:border-gold-antique/55',
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-sm font-bold text-gold-bright">
                        {pkg.name}
                      </h3>
                      {selected && <Badge variant="gold">Selecionada</Badge>}
                    </div>
                    <p className="mt-2 font-lore text-xs text-parchment-warm leading-relaxed line-clamp-3">
                      {pkg.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
