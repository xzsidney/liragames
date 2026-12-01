import { useEffect, useState, type FormEvent } from 'react';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import type { UpdateCharacterPayload } from '@/features/sheet/types/sheetTypes';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface EditBioModalProps {
  open: boolean;
  onClose: () => void;
  character: CharacterDetail;
  isSaving: boolean;
  errorMessage: string | null;
  onSave: (payload: UpdateCharacterPayload) => void;
}

export function EditBioModal({
  open,
  onClose,
  character,
  isSaving,
  errorMessage,
  onSave,
}: EditBioModalProps) {
  const [name, setName] = useState(character.name);
  const [concept, setConcept] = useState(character.concept ?? '');
  const [sire, setSire] = useState(character.sire ?? '');
  const [ambition, setAmbition] = useState(character.ambition ?? '');
  const [desire, setDesire] = useState(character.desire ?? '');
  const [history, setHistory] = useState(character.history ?? '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(character.name);
      setConcept(character.concept ?? '');
      setSire(character.sire ?? '');
      setAmbition(character.ambition ?? '');
      setDesire(character.desire ?? '');
      setHistory(character.history ?? '');
      setLocalError(null);
    }
  }, [open, character]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setLocalError('O nome do Membro é obrigatório.');
      return;
    }
    setLocalError(null);
    onSave({
      name: trimmedName,
      concept: concept.trim() || null,
      sire: sire.trim() || null,
      ambition: ambition.trim() || null,
      desire: desire.trim() || null,
      history: history.trim() || null,
    });
  };

  const activeError = localError || errorMessage;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar Identidade & Biografia"
      description="Altere o nome, conceito, senhor, ambição, desejo e crônica pessoal deste Membro."
    >
      <form id="sheet-bio-form" onSubmit={handleSubmit} className="space-y-4">
        {activeError && <AlertBanner variant="error">{activeError}</AlertBanner>}

        <div className="space-y-1.5">
          <label htmlFor="bio-name" className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm">
            Nome *
          </label>
          <input
            id="bio-name"
            type="text"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-lg border border-lead bg-obsidian/90 px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="bio-concept" className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm">
              Conceito
            </label>
            <input
              id="bio-concept"
              type="text"
              maxLength={80}
              placeholder="Ex: Detetive Noturno"
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              className="w-full rounded-lg border border-lead bg-obsidian/90 px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bio-sire" className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm">
              Senhor (Sire)
            </label>
            <input
              id="bio-sire"
              type="text"
              maxLength={80}
              placeholder="Ex: Helena Vasconcelos"
              value={sire}
              onChange={(e) => setSire(e.target.value)}
              className="w-full rounded-lg border border-lead bg-obsidian/90 px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="bio-ambition" className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm">
              Ambição
            </label>
            <input
              id="bio-ambition"
              type="text"
              maxLength={120}
              placeholder="Meta de longo prazo"
              value={ambition}
              onChange={(e) => setAmbition(e.target.value)}
              className="w-full rounded-lg border border-lead bg-obsidian/90 px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bio-desire" className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm">
              Desejo
            </label>
            <input
              id="bio-desire"
              type="text"
              maxLength={120}
              placeholder="Desejo imediato da noite"
              value={desire}
              onChange={(e) => setDesire(e.target.value)}
              className="w-full rounded-lg border border-lead bg-obsidian/90 px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bio-history" className="block font-serif text-xs font-semibold uppercase tracking-wider text-parchment-warm">
            História &amp; Notas
          </label>
          <textarea
            id="bio-history"
            rows={3}
            maxLength={1200}
            value={history}
            onChange={(e) => setHistory(e.target.value)}
            className="w-full rounded-lg border border-lead bg-obsidian/90 px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button type="submit" variant="blood" disabled={isSaving}>
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
