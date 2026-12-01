import { Link } from 'react-router-dom';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import type { CharacterSheetViewModel } from '@/features/sheet/hooks/useCharacterSheet';

export interface TraitsArsenalPanelProps {
  character: CharacterDetail;
  sheet: CharacterSheetViewModel;
  onOpenArsenal: () => void;
  onOpenBio: () => void;
  onOpenDelete: () => void;
}

export function TraitsArsenalPanel({
  character,
  sheet,
  onOpenArsenal,
  onOpenBio,
  onOpenDelete,
}: TraitsArsenalPanelProps) {
  const clanName = character.DefinitionClan?.name ?? 'Caitiff';
  const predatorName = character.DefinitionPredator?.name ?? '—';
  const bloodPotency = character.DefinitionBloodPotency?.level ?? 1;

  return (
    <article className="v2-panel v2-traits-panel">
      <div className="v2-panel-head">
        <h2>TRAÇOS &amp; ARSENAL</h2>
      </div>

      <div className="v2-traits-list">
        <div className="v2-trait-line">
          <span>Clã</span>
          <strong>{clanName}</strong>
        </div>
        <div className="v2-trait-line">
          <span>Senhor (Sire)</span>
          <strong>{character.sire || 'Desconhecido'}</strong>
        </div>
        <div className="v2-trait-line">
          <span>Predador</span>
          <strong>{predatorName}</strong>
        </div>
        <div className="v2-trait-line">
          <span>Potência do Sangue</span>
          <strong>Nível {bloodPotency}</strong>
        </div>
        <div className="v2-trait-line">
          <span>Ambição</span>
          <strong>{character.ambition || '—'}</strong>
        </div>
        <div className="v2-trait-line">
          <span>Arsenal Equipado</span>
          <div className="v2-arsenal-summary">
            {sheet.equippedItems.length === 0 ? (
              <strong>Desarmado</strong>
            ) : (
              sheet.equippedItems.map((entry) => (
                <span key={entry.definitionEquipmentId} className="v2-legacy-pill">
                  {entry.DefinitionEquipment?.name ?? 'Item'}
                  {entry.quantity > 1 ? ` ×${entry.quantity}` : ''}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <button type="button" className="v2-crimson-btn" onClick={onOpenArsenal}>
        ⚔️ Mercado Negro &amp; Arsenal
      </button>

      <div className="v2-testament-card">
        <span className="v2-testament-badge">📜 TESTAMENTO &amp; LEGADO</span>
        <span>Em breve na Fase de Expansão do Back-end.</span>
      </div>

      <div className="v2-testament-actions">
        <div className="v2-util-row">
          <button type="button" className="v2-parch-btn" onClick={onOpenBio}>
            ✎ Editar Bio
          </button>
          <Link to="/vampire" className="v2-parch-btn">
            ⇄ Cripta
          </Link>
        </div>
        <button type="button" className="v2-danger-parch-btn" onClick={onOpenDelete}>
          ☠ Deletar Personagem
        </button>
      </div>
    </article>
  );
}
