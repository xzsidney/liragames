import { useEffect, useState } from 'react';
import { Skull } from 'lucide-react';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface DeleteCharacterModalProps {
  open: boolean;
  onClose: () => void;
  characterName: string;
  isDeleting: boolean;
  errorMessage: string | null;
  onConfirmDelete: () => void;
}

export function DeleteCharacterModal({
  open,
  onClose,
  characterName,
  isDeleting,
  errorMessage,
  onConfirmDelete,
}: DeleteCharacterModalProps) {
  const [confirmText, setConfirmText] = useState('');

  useEffect(() => {
    if (open) setConfirmText('');
  }, [open]);

  const matches = confirmText.trim() === characterName.trim();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Encerrar Personagem"
      description="Esta ação é irreversível. Todos os atributos, perícias, refúgio e histórico serão apagados permanentemente."
    >
      <div className="space-y-4">
        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}

        <div className="rounded-xl border border-red-500/40 bg-blood-deep/35 p-3.5 text-xs text-red-100">
          Digite exatamente <strong>{characterName}</strong> para confirmar a Morte Final deste Membro.
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="delete-confirm-name"
            className="block font-serif text-xs uppercase tracking-wider text-parchment-warm"
          >
            Nome do Personagem
          </label>
          <input
            id="delete-confirm-name"
            type="text"
            autoComplete="off"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={characterName}
            className="w-full rounded-lg border border-lead bg-obsidian px-3.5 py-2.5 font-sans text-sm text-parchment placeholder:text-parchment-muted/50 focus:border-red-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button
            variant="blood"
            disabled={!matches || isDeleting}
            onClick={onConfirmDelete}
          >
            <Skull className="h-4 w-4" />
            {isDeleting ? 'Excluindo...' : 'Confirmar Deleção'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
