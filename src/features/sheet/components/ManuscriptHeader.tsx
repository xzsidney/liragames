import type { CharacterDetail } from '@/features/character/types/characterDetail';
import type { CharacterSheetViewModel } from '@/features/sheet/hooks/useCharacterSheet';
import { formatMoneyBRL } from '@/features/sheet/model/sheetCalculations';

export interface ManuscriptHeaderProps {
  character: CharacterDetail;
  sheet: CharacterSheetViewModel;
  isEditMode: boolean;
  onToggleEdit: () => void;
  onOpenBio: () => void;
}

function CornerFiligree({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg className={`corner-filigree ${position}`} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M4 64V18C4 10 10 4 18 4H64" stroke="currentColor" strokeWidth="2.4" />
      <path d="M10 52V20C10 14 14 10 20 10H52" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path d="M12 12C22 12 24 22 16 26C11 28 11 19 19 19" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="14" cy="14" r="3" fill="currentColor" />
    </svg>
  );
}

export function ManuscriptHeader({
  character,
  sheet,
  isEditMode,
  onToggleEdit,
  onOpenBio,
}: ManuscriptHeaderProps) {
  const clanName = character.DefinitionClan?.name ?? 'Caitiff';
  const predatorName = character.DefinitionPredator?.name ?? 'Predador';
  const generation = character.generation || 12;

  const ribbons = [
    { key: 'fis', label: 'FÍS', value: sheet.pillars.fisico, top: '#8b1e24', bot: '#571015', title: 'Pilar Físico' },
    { key: 'soc', label: 'SOC', value: sheet.pillars.social, top: '#7c2d6b', bot: '#4a1440', title: 'Pilar Social' },
    { key: 'men', label: 'MEN', value: sheet.pillars.mental, top: '#1e3a8a', bot: '#14245a', title: 'Pilar Mental' },
    { key: 'seg', label: 'SEG', value: sheet.securityLevel, top: '#3f4a3c', bot: '#252c22', title: 'Segurança do Refúgio' },
    { key: 'con', label: 'CON', value: sheet.luxuryLevel, top: '#8a5a14', bot: '#5a3a0b', title: 'Conforto do Refúgio' },
    { key: 'ars', label: 'ARS', value: sheet.equippedCount, top: '#3b2415', bot: '#1f120a', title: 'Itens equipados em campo' },
  ];

  const editableClick = (handler: () => void) => (isEditMode ? handler : undefined);

  return (
    <>
      <CornerFiligree position="tl" />
      <CornerFiligree position="tr" />
      <CornerFiligree position="bl" />
      <CornerFiligree position="br" />

      <header className="v2-header-grid">
        {/* ESQUERDA: Nome, Selos e Fitas Heráldicas */}
        <div className="v2-header-left">
          <div className="v2-emblem-kicker">✦ NOCTURNA • CRÔNICA DE SÃO PAULO</div>

          <div className="v2-name-cartouche">
            <button
              type="button"
              className="v2-name-inner"
              onClick={editableClick(onOpenBio)}
              tabIndex={isEditMode ? 0 : -1}
              aria-label={isEditMode ? 'Editar nome e biografia' : character.name}
            >
              <h1>{character.name}</h1>
              <span className="v2-inline-edit-hint" aria-hidden="true">
                ✎
              </span>
            </button>
          </div>

          <div className="v2-pills-row">
            <div className="v2-coin-pill gold" title="Geração do Sangue">
              <span>GERAÇÃO</span>
              <span className="v2-coin-seal">{generation}ª</span>
            </div>
            <div className="v2-coin-pill crimson" title="Experiência disponível para evolução">
              <span>XP DISPONÍVEL</span>
              <span className="v2-coin-seal">{sheet.xpAvailable}</span>
            </div>
            <button
              type="button"
              className={isEditMode ? 'v2-upgrade-pill active' : 'v2-upgrade-pill'}
              onClick={onToggleEdit}
              aria-pressed={isEditMode}
              title="Alternar modo de edição e evolução com XP"
            >
              {isEditMode ? '✓ CONCLUIR' : '✎ EDITAR'}
            </button>
          </div>

          <div className="v2-ribbons-block" aria-label="Pilares de Atributo e Infraestrutura">
            <div className="v2-ribbons-arch">PILARES &amp; ESTRUTURA</div>
            <div className="v2-ribbons-bar">
              {ribbons.map((r) => (
                <div
                  key={r.key}
                  className="v2-ribbon-item"
                  title={`${r.title}: ${r.value}`}
                  style={{ ['--ribbon-top' as string]: r.top, ['--ribbon-bot' as string]: r.bot }}
                >
                  <span className="v2-ribbon-coin">{r.value}</span>
                  <span className="v2-ribbon-tail">{r.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* DIREITA: Pergaminho Enrolado 3D + Brasão de Vitalidade */}
        <div className="v2-header-right">
          <div className="v2-scroll-banner" aria-label="Registro Geral do Personagem">
            <div className="scroll-rod left" aria-hidden="true" />
            <div className="scroll-body">
              <div className="scroll-grid">
                <div className="scroll-cell">
                  <strong title={`${clanName} • ${generation}ª Geração`}>
                    {clanName} • {generation}ª
                  </strong>
                  <small>Clã &amp; Geração</small>
                </div>
                <button
                  type="button"
                  className="scroll-cell is-editable"
                  onClick={editableClick(onOpenBio)}
                  tabIndex={isEditMode ? 0 : -1}
                >
                  <strong
                    title={character.concept ?? ''}
                    className="scroll-cell-wrap"
                  >
                    {character.concept || '—'}
                  </strong>
                  <small>Conceito</small>
                </button>
                <div className="scroll-cell">
                  <strong className={character.isAwake ? 'status-live' : 'status-torpor'}>
                    {character.isAwake ? 'Desperto' : 'Torpor'}
                  </strong>
                  <small>Status</small>
                </div>
                <div className="scroll-cell">
                  <strong title={sheet.currentLocationName}>{sheet.currentLocationName}</strong>
                  <small>Posição Atual</small>
                </div>
                <div className="scroll-cell">
                  <strong title={sheet.havenName}>{sheet.havenName}</strong>
                  <small>Refúgio</small>
                </div>
                <div className="scroll-cell">
                  <strong>{formatMoneyBRL(character.money)}</strong>
                  <small>Carteira</small>
                </div>
              </div>
            </div>
            <div className="scroll-rod right" aria-hidden="true" />
          </div>

          <div className="v2-header-substrip">
            <div className="v2-lineage-inline">✦ V5 • Vampiro: A Máscara • {predatorName}</div>
            <div className="v2-coin-pill crimson" title="Força de Vontade atual / máxima">
              <span>VONTADE</span>
              <span className="v2-coin-seal">
                {sheet.willpowerCurrent}/{character.willpowerMax}
              </span>
            </div>
            <div className="v2-shield-crest" title="Vitalidade atual / máxima">
              <svg viewBox="0 0 80 86" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="msShieldGold" x1="0" y1="0" x2="80" y2="86" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#d7ac58" />
                    <stop offset="50%" stopColor="#875c20" />
                    <stop offset="100%" stopColor="#c4943e" />
                  </linearGradient>
                  <radialGradient id="msShieldFace" cx="50%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#fffdf4" />
                    <stop offset="72%" stopColor="#ebd5a7" />
                    <stop offset="100%" stopColor="#cfb070" />
                  </radialGradient>
                </defs>
                <path
                  d="M40 4L73 14V41C73 61 57 74 40 82C23 74 7 61 7 41V14L40 4Z"
                  fill="url(#msShieldGold)"
                  stroke="#3d230b"
                  strokeWidth="2"
                />
                <path
                  d="M40 10L67 18V41C67 57 54 68 40 75C26 68 13 57 13 41V18L40 10Z"
                  fill="url(#msShieldFace)"
                  stroke="#6f4818"
                  strokeWidth="1.4"
                />
                <circle cx="20" cy="21" r="2" fill="#6f4818" />
                <circle cx="60" cy="21" r="2" fill="#6f4818" />
                <circle cx="40" cy="71" r="2" fill="#6f4818" />
              </svg>
              <span className="v2-shield-val">
                {sheet.healthCurrent}/{character.healthMax}
              </span>
              <span className="v2-shield-lbl">VIT</span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
