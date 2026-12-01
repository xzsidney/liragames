import { useState } from 'react';
import { ManuscriptDots, XpUpgradeButton } from '@/features/sheet/components/ManuscriptDots';
import { SKILL_GROUPS, skillUpgradeCost } from '@/features/sheet/model/sheetCalculations';
import type { SheetSkill, SkillGroup } from '@/features/sheet/types/sheetTypes';

export interface SkillsLeatherBookProps {
  skills: SheetSkill[];
  xpAvailable: number;
  isEditMode: boolean;
  isSaving: boolean;
  onUpgradeSkill: (skillKey: string) => void;
}

type FilterTab = 'all' | SkillGroup;

const TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'Físicas', label: 'Fís' },
  { id: 'Sociais', label: 'Soc' },
  { id: 'Mentais', label: 'Men' },
];

export function SkillsLeatherBook({
  skills,
  xpAvailable,
  isEditMode,
  isSaving,
  onUpgradeSkill,
}: SkillsLeatherBookProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const visibleGroups = activeTab === 'all' ? SKILL_GROUPS : [activeTab];

  return (
    <aside className="v2-skills-book" aria-label="Livro de Habilidades e Perícias">
      <div className="v2-book-page">
        <div className="v2-book-title-wrap">
          <h2>Habilidades</h2>
          <small>{skills.length} PERÍCIAS CANÔNICAS</small>
        </div>

        <div className="v2-book-tabs" role="tablist" aria-label="Filtrar perícias por categoria">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? 'v2-book-tab active' : 'v2-book-tab'}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="v2-book-list">
          {visibleGroups.map((group) => {
            const groupSkills = skills.filter((s) => s.group === group);
            if (groupSkills.length === 0) return null;

            return (
              <div key={group}>
                {activeTab === 'all' && <div className="v2-skill-group-title">{group}</div>}
                {groupSkills.map((skill) => {
                  const cost = skillUpgradeCost(skill.value);
                  return (
                    <div key={skill.key} className="v2-skill-row">
                      <div className="v2-skill-left">
                        <span
                          className={
                            skill.value > 0 ? 'v2-skill-diamond lit' : 'v2-skill-diamond'
                          }
                          aria-hidden="true"
                        >
                          ◆
                        </span>
                        <span className="v2-skill-name" title={skill.specialty || skill.label}>
                          {skill.label}
                          {skill.specialty ? <small> ({skill.specialty})</small> : null}
                        </span>
                      </div>
                      <div className="v2-skill-right">
                        <ManuscriptDots value={skill.value} />
                        <span className="v2-rank-oval">{skill.value}</span>
                        <XpUpgradeButton
                          value={skill.value}
                          cost={cost}
                          xpAvailable={xpAvailable}
                          isEditMode={isEditMode}
                          isSaving={isSaving}
                          isCatalogued={Boolean(skill.definitionSkillId)}
                          label={skill.label}
                          onUpgrade={() => onUpgradeSkill(skill.key)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
