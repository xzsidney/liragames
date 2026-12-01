import { Link } from 'react-router-dom';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import type { CharacterSheetViewModel } from '@/features/sheet/hooks/useCharacterSheet';
import { buildDamageTrack } from '@/features/sheet/model/sheetCalculations';

export interface VitalsResourcesPanelProps {
  character: CharacterDetail;
  sheet: CharacterSheetViewModel;
}

export function VitalsResourcesPanel({ character, sheet }: VitalsResourcesPanelProps) {
  const healthBoxes = buildDamageTrack(
    character.healthMax,
    character.healthDamageSuperficial,
    character.healthDamageAggravated,
  );
  const willpowerBoxes = buildDamageTrack(
    character.willpowerMax,
    character.willpowerDamageSuperficial,
    character.willpowerDamageAggravated,
  );

  const stains = Math.max(0, character.stains || 0);
  const humanity = Math.max(0, Math.min(10, character.humanity || 0));

  return (
    <article className="v2-panel v2-vitals-panel">
      <svg className="v2-crest-top" viewBox="0 0 110 42" fill="none" aria-hidden="true">
        <path
          d="M55 4L63 14L96 8L74 22L88 30L58 25L55 38L52 25L22 30L36 22L14 8L47 14L55 4Z"
          fill="#2d1a0d"
          stroke="#c89a48"
          strokeWidth="1.8"
        />
        <circle cx="55" cy="19" r="5" fill="#991b1b" stroke="#f5dfa6" strokeWidth="1.4" />
      </svg>

      <div className="v2-panel-head">
        <h2>VITALIDADE &amp; RECURSOS</h2>
      </div>

      {/* Vitalidade V5 */}
      <div className="v2-vital-score-box">
        <div>
          <small>VITALIDADE</small>
          <strong>
            {sheet.healthCurrent}/{character.healthMax}
          </strong>
        </div>
        <div className="v2-hp-boxes" aria-label="Caixas de dano de Vitalidade">
          {healthBoxes.map((state, idx) => (
            <span
              key={idx}
              className={`v2-hp-box ${state}`}
              title={
                state === 'aggravated'
                  ? 'Dano Agravado'
                  : state === 'superficial'
                    ? 'Dano Superficial'
                    : 'Caixa Saudável'
              }
            >
              {state === 'aggravated' ? 'X' : state === 'superficial' ? '/' : ''}
            </span>
          ))}
        </div>
      </div>

      {/* Força de Vontade V5 */}
      <div className="v2-will-row">
        <div className="v2-will-top">
          <span>FORÇA DE VONTADE</span>
          <span>
            {sheet.willpowerCurrent}/{character.willpowerMax}
          </span>
        </div>
        <div className="v2-will-segs" aria-label="Barra de Força de Vontade">
          {willpowerBoxes.map((state, idx) => (
            <span
              key={idx}
              className={state === 'healthy' ? 'v2-will-seg on' : 'v2-will-seg'}
            />
          ))}
        </div>
        <div className="v2-hp-boxes" aria-label="Caixas de dano de Vontade">
          {willpowerBoxes.map((state, idx) => (
            <span
              key={idx}
              className={`v2-hp-box v2-will-box ${state}`}
              title={
                state === 'aggravated'
                  ? 'Dano Agravado'
                  : state === 'superficial'
                    ? 'Dano Superficial'
                    : 'Caixa Íntegra'
              }
            >
              {state === 'aggravated' ? 'X' : state === 'superficial' ? '/' : ''}
            </span>
          ))}
        </div>
      </div>

      <div className="v2-damage-legend">
        <span>□ Saudável</span>
        <span>/ Superficial</span>
        <span>X Agravado</span>
      </div>

      {/* Anéis de Fome & Humanidade */}
      <div className="v2-rings-section">
        <div>
          <div className="v2-rings-label">FOME DA BESTA ({character.hunger}/5)</div>
          <div className="v2-rings-chain">
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={n <= character.hunger ? 'v2-gold-ring on' : 'v2-gold-ring'}
              >
                {n}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="v2-rings-label">
            HUMANIDADE ({humanity}/10{stains > 0 ? ` • ${stains} Mácula${stains > 1 ? 's' : ''}` : ''})
          </div>
          <div className="v2-rings-chain">
            {Array.from({ length: 10 }, (_, idx) => {
              const box = idx + 1;
              const isStained = stains > 0 && box > 10 - stains;
              const isLit = box <= humanity;
              const cls = isStained
                ? 'v2-gold-ring sec stain'
                : isLit
                  ? 'v2-gold-ring sec on'
                  : 'v2-gold-ring sec';

              return (
                <span
                  key={box}
                  className={cls}
                  title={isStained ? 'Mácula (Stain)' : isLit ? 'Humanidade' : 'Vazio'}
                >
                  {isStained ? '✦' : box}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="v2-vitals-shortcuts">
        <Link to={`/personagem/${character.id}`} className="v2-parch-btn">
          ⌂ Refúgio
        </Link>
        <Link to={`/personagem/${character.id}/mapa`} className="v2-parch-btn">
          ⌖ Ver 5 Zonas
        </Link>
      </div>
    </article>
  );
}
