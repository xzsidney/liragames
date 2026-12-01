import { useMemo, useRef, type ChangeEvent } from 'react';
import { ManuscriptDots, XpUpgradeButton } from '@/features/sheet/components/ManuscriptDots';
import {
  attributeUpgradeCost,
  computeOrbitalPositions,
} from '@/features/sheet/model/sheetCalculations';
import type { AttributeKey, SheetAttribute } from '@/features/sheet/types/sheetTypes';
import { resolveMediaUrl } from '@/shared/lib/media';

export interface OrbitalAttributesStageProps {
  attributes: SheetAttribute[];
  avatarUrl: string | null;
  characterName: string;
  clanName: string;
  hunger: number;
  hasDriver: boolean;
  xpAvailable: number;
  isEditMode: boolean;
  isSaving: boolean;
  isUploadingAvatar: boolean;
  onUpgradeAttribute: (key: AttributeKey) => void;
  onSelectAvatarFile: (file: File) => void;
}

export function OrbitalAttributesStage({
  attributes,
  avatarUrl,
  characterName,
  clanName,
  hunger,
  hasDriver,
  xpAvailable,
  isEditMode,
  isSaving,
  isUploadingAvatar,
  onUpgradeAttribute,
  onSelectAvatarFile,
}: OrbitalAttributesStageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const positions = useMemo(() => computeOrbitalPositions(attributes.length), [attributes.length]);

  const resolvedAvatar = resolveMediaUrl(avatarUrl) || '/images/default-portrait.png';

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      onSelectAvatarFile(file);
    }
  };

  return (
    <div className="v2-orbital-stage" aria-label="Coroa Orbital dos 9 Atributos e Retrato">
      {/* Arco Dourado Conector dos 9 Atributos (Desktop) */}
      <svg className="v2-arc-layer" viewBox="0 0 680 520" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="msOrbitalGold" x1="60" y1="90" x2="540" y2="460" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8b5d1e" />
            <stop offset="35%" stopColor="#e5be6a" />
            <stop offset="70%" stopColor="#9e6d26" />
            <stop offset="100%" stopColor="#6b4416" />
          </linearGradient>
        </defs>
        <path
          d="M 75 199 A 232 184 0 1 1 354 445"
          stroke="url(#msOrbitalGold)"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.68"
        />
        <path
          d="M 85 204 A 221 174 0 1 1 351 435"
          stroke="#5e3a12"
          strokeWidth="1.3"
          strokeDasharray="5 5"
          opacity="0.62"
        />
      </svg>

      {/* Retrato Circular com Mandala Arcana Concêntrica */}
      <div className="v2-portrait-medallion">
        <svg className="v2-portrait-halo-svg" viewBox="0 0 340 340" fill="none" aria-hidden="true">
          <g className="v2-mandala-spin">
            <circle cx="170" cy="170" r="158" stroke="#966a28" strokeWidth="1.4" strokeDasharray="8 4" opacity="0.65" />
            <circle cx="170" cy="170" r="144" stroke="#7d551e" strokeWidth="1.8" opacity="0.58" />
            <circle cx="170" cy="170" r="129" stroke="#a67a34" strokeWidth="1.1" strokeDasharray="3 6" opacity="0.62" />
            <polygon
              points="170,18 278,62 322,170 278,278 170,322 62,278 18,170 62,62"
              stroke="#8c5f22"
              strokeWidth="1.2"
              opacity="0.5"
            />
            <polygon points="170,32 290,238 50,238" stroke="#784e19" strokeWidth="1" opacity="0.4" />
            <polygon points="170,308 50,102 290,102" stroke="#784e19" strokeWidth="1" opacity="0.4" />
            <circle cx="170" cy="18" r="4" fill="#8f6324" />
            <circle cx="322" cy="170" r="4" fill="#8f6324" />
            <circle cx="170" cy="322" r="4" fill="#8f6324" />
            <circle cx="18" cy="170" r="4" fill="#8f6324" />
          </g>
        </svg>

        <div className="v2-portrait-inner">
          <img
            src={resolvedAvatar}
            alt={`Retrato de ${characterName}`}
            draggable={false}
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackApplied) {
                img.dataset.fallbackApplied = '1';
                img.src = '/images/default-portrait.png';
              }
            }}
          />
        </div>

        {isEditMode && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="v2-portrait-upload"
              disabled={isUploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
            >
              {isUploadingAvatar ? 'Enviando...' : 'Alterar Retrato'}
            </button>
          </>
        )}

        <div className="v2-system-banner">{clanName.toUpperCase()}</div>
      </div>

      {/* Os 9 Medalhões Orbitais */}
      <div className="v2-attr-orbit-layer">
        {attributes.map((attr, index) => {
          const pos = positions[index] ?? { x: 50, y: 50 };
          const cost = attributeUpgradeCost(attr.value);

          return (
            <div
              key={attr.key}
              className="v2-attr-orb"
              style={{
                ['--x' as string]: `${pos.x.toFixed(2)}%`,
                ['--y' as string]: `${pos.y.toFixed(2)}%`,
              }}
            >
              <div className="v2-orb-disc">
                <XpUpgradeButton
                  value={attr.value}
                  cost={cost}
                  xpAvailable={xpAvailable}
                  isEditMode={isEditMode}
                  isSaving={isSaving}
                  isCatalogued={Boolean(attr.definitionAttributeId)}
                  className="v2-orb-up-btn"
                  label={attr.label}
                  onUpgrade={() => onUpgradeAttribute(attr.key)}
                />
                {!isEditMode && xpAvailable < cost && (
                  <span className="v2-orb-badge" aria-hidden="true">
                    {attr.short}
                  </span>
                )}
                <span className="v2-orb-val">{attr.value}</span>
                <ManuscriptDots value={attr.value} className="v2-orb-dots" />
              </div>
              <div className="v2-orb-ribbon">{attr.label}</div>
            </div>
          );
        })}
      </div>

      {/* Satélites Inferiores */}
      <div className="v2-satellites-mobile-wrap">
        <div
          className={hunger >= 4 ? 'v2-eye-seal is-starving' : 'v2-eye-seal'}
          title="Fome atual da Besta"
        >
          <small>FOME</small>
          <strong>{hunger}/5</strong>
          <span>SANGUE</span>
        </div>

        <div
          className="v2-speed-plaque"
          title={hasDriver ? 'Piloto de Fuga Ghoul ativo no Refúgio' : 'Deslocamento urbano padrão'}
        >
          <strong>{hasDriver ? 'Motorista Ghoul' : 'A Pé / Urbano'}</strong>
          <small>MOBILIDADE</small>
        </div>
      </div>
    </div>
  );
}
