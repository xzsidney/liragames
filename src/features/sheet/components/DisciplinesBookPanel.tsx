import { useEffect, useState } from 'react';
import { ManuscriptDots, XpUpgradeButton } from '@/features/sheet/components/ManuscriptDots';
import { disciplineUpgradeCost } from '@/features/sheet/model/sheetCalculations';
import type {
  DefinitionDisciplineItem,
  SheetDiscipline,
} from '@/features/sheet/types/sheetTypes';

export interface DisciplinesBookPanelProps {
  awakened: SheetDiscipline[];
  available: DefinitionDisciplineItem[];
  xpAvailable: number;
  isEditMode: boolean;
  isSaving: boolean;
  onUpgradeDiscipline: (definitionDisciplineId: string, name: string) => void;
  onOpenQuickRoll: () => void;
}

export function DisciplinesBookPanel({
  awakened,
  available,
  xpAvailable,
  isEditMode,
  isSaving,
  onUpgradeDiscipline,
  onOpenQuickRoll,
}: DisciplinesBookPanelProps) {
  const [selectedUnlockId, setSelectedUnlockId] = useState<string>('');

  useEffect(() => {
    if (available.length > 0 && !available.some((d) => d.id === selectedUnlockId)) {
      setSelectedUnlockId(available[0].id);
    }
  }, [available, selectedUnlockId]);

  const unlockCost = disciplineUpgradeCost(0); // 5 XP
  const selectedUnlock = available.find((d) => d.id === selectedUnlockId) ?? null;

  return (
    <article className="v2-panel v2-powers-panel">
      {/* Espada Rúnica SVG Vertical */}
      <svg className="v2-blade-svg" viewBox="0 0 56 360" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="msBladeEdge" x1="28" y1="4" x2="28" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="55%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="msRuneGlow" x1="28" y1="22" x2="28" y2="255" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>
        <path d="M28 6L36 42L34 252H22L20 42L28 6Z" fill="url(#msBladeEdge)" stroke="#1e293b" strokeWidth="1.5" />
        <path d="M28 24V242" stroke="url(#msRuneGlow)" strokeWidth="2.6" strokeLinecap="round" opacity="0.88" />
        <path
          d="M6 250C14 258 22 260 28 260C34 260 42 258 50 250L44 264L28 269L12 264L6 250Z"
          fill="#b8883a"
          stroke="#3c220a"
          strokeWidth="1.4"
        />
        <circle cx="28" cy="259" r="4" fill="#9f1239" stroke="#fde68a" strokeWidth="1.1" />
        <rect x="24" y="268" width="8" height="44" rx="2" fill="#451a03" stroke="#9d7130" strokeWidth="1.2" />
        <path d="M24 277H32M24 286H32M24 295H32M24 304H32" stroke="#d4a657" strokeWidth="1.2" />
        <polygon points="28,314 37,326 28,342 19,326" fill="#a8792e" stroke="#3c220a" strokeWidth="1.4" />
        <circle cx="28" cy="327" r="3.4" fill="#e11d48" />
      </svg>

      <div className="v2-panel-head">
        <h2>LIVRO DE DISCIPLINAS</h2>
      </div>

      <div className="v2-powers-list">
        {awakened.length === 0 ? (
          <div className="v2-empty-note">Nenhuma Disciplina desperta ainda.</div>
        ) : (
          awakened.map((disc) => {
            const cost = disciplineUpgradeCost(disc.value);
            return (
              <div key={disc.definitionDisciplineId} className="v2-power-slot">
                <div className="v2-power-name" title={disc.description ?? disc.name}>
                  <span className="v2-skill-diamond lit" aria-hidden="true">
                    ✦
                  </span>
                  <span>{disc.name}</span>
                </div>
                <div className="v2-power-right">
                  <ManuscriptDots value={disc.value} />
                  <span className="v2-rank-oval">{disc.value}</span>
                  <XpUpgradeButton
                    value={disc.value}
                    cost={cost}
                    xpAvailable={xpAvailable}
                    isEditMode={isEditMode}
                    isSaving={isSaving}
                    label={disc.name}
                    onUpgrade={() =>
                      onUpgradeDiscipline(disc.definitionDisciplineId, disc.name)
                    }
                  />
                </div>
              </div>
            );
          })
        )}

        {isEditMode && available.length > 0 && (
          <div className="v2-unlock-box">
            <label htmlFor="ms-unlock-discipline">Despertar Nova Disciplina ({unlockCost} XP)</label>
            <div className="v2-unlock-row">
              <select
                id="ms-unlock-discipline"
                className="v2-parch-select"
                value={selectedUnlockId}
                onChange={(e) => setSelectedUnlockId(e.target.value)}
              >
                {available.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="v2-crimson-btn compact"
                disabled={!selectedUnlock || xpAvailable < unlockCost || isSaving}
                onClick={() => {
                  if (selectedUnlock) {
                    onUpgradeDiscipline(selectedUnlock.id, selectedUnlock.name);
                  }
                }}
              >
                +{unlockCost} XP
              </button>
            </div>
          </div>
        )}
      </div>

      <button type="button" className="v2-crimson-btn" onClick={onOpenQuickRoll}>
        🎲 Rolagem Rápida D10
      </button>
    </article>
  );
}
