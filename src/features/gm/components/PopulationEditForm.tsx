import { useMemo, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, Loader2, Save, Upload } from 'lucide-react';
import {
  uploadGmImage,
  useDefinitionAttributesQuery,
  useDefinitionClansQuery,
  useDefinitionDisciplinesQuery,
  useDefinitionSkillsQuery,
  useHunterCatalogQuery,
  useMageCatalogQuery,
  useWerewolfCatalogQuery,
} from '@/features/gm/api/gmApi';
import {
  SCHEDULE_OPTIONS,
  STATUS_OPTIONS,
  type ActiveScheduleType,
  type CompendiumLocation,
  type PopulationDetailResponse,
} from '@/features/gm/types/gmTypes';
import {
  buildLocationHierarchy,
  extractNormalizedStats,
} from '@/features/gm/utils/gmHelpers';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';

export interface PopulationEditFormProps {
  detail: PopulationDetailResponse;
  locations: CompendiumLocation[];
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: Record<string, unknown>) => void;
}

export function PopulationEditForm({
  detail,
  locations,
  isSaving,
  onCancel,
  onSave,
}: PopulationEditFormProps) {
  const { species, character } = detail;
  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const clansQuery = useDefinitionClansQuery();
  const attrsQuery = useDefinitionAttributesQuery();
  const skillsQuery = useDefinitionSkillsQuery();
  const discsQuery = useDefinitionDisciplinesQuery();
  const wwCatalog = useWerewolfCatalogQuery();
  const hunterCatalog = useHunterCatalogQuery();
  const mageCatalog = useMageCatalogQuery();

  const allAttrs = attrsQuery.data ?? [];
  const allSkills = skillsQuery.data ?? [];
  const allDiscs = discsQuery.data ?? [];

  const normalized = useMemo(
    () => extractNormalizedStats(detail, allAttrs, allSkills),
    [detail, allAttrs, allSkills],
  );

  // Campos base
  const [name, setName] = useState(String(character.name ?? ''));
  const [title, setTitle] = useState(String(character.title ?? ''));
  const [concept, setConcept] = useState(String(character.concept ?? ''));
  const [status, setStatus] = useState(String(character.status ?? 'ALIVE'));
  const [threatTier, setThreatTier] = useState(Number(character.threatTier ?? 1));
  const [activeSchedule, setActiveSchedule] = useState<ActiveScheduleType>(
    (character.activeSchedule as ActiveScheduleType) || 'BOTH',
  );
  const [isNpc, setIsNpc] = useState(Boolean(character.isNpc ?? true));
  const [isProtected, setIsProtected] = useState(Boolean(character.isProtected ?? false));
  const [homeLocationId, setHomeLocationId] = useState(String(character.homeLocationId ?? ''));
  const [currentLocationId, setCurrentLocationId] = useState(
    String(character.currentLocationId ?? ''),
  );
  const [avatarUrl, setAvatarUrl] = useState(String(character.avatarUrl ?? ''));
  const [combatSpriteUrl, setCombatSpriteUrl] = useState(String(character.combatSpriteUrl ?? ''));
  const [history, setHistory] = useState(String(character.history ?? ''));
  const [appearance, setAppearance] = useState(String(character.appearance ?? ''));
  const [healthMax, setHealthMax] = useState(Number(character.healthMax ?? 6));
  const [willpowerMax, setWillpowerMax] = useState(Number(character.willpowerMax ?? 5));
  const [money, setMoney] = useState(Number(character.money ?? 0));
  const [experienceTotal, setExperienceTotal] = useState(
    Number(character.experienceTotal ?? 0),
  );

  // Específicos por espécie
  const [clanId, setClanId] = useState(String(character.clanId ?? ''));
  const [generation, setGeneration] = useState(Number(character.generation ?? 12));
  const [sire, setSire] = useState(String(character.sire ?? ''));
  const [hunger, setHunger] = useState(Number(character.hunger ?? 1));
  const [humanity, setHumanity] = useState(Number(character.humanity ?? 7));
  const [distinguishingFeatures, setDistinguishingFeatures] = useState(
    String(character.distinguishingFeatures ?? ''),
  );

  const [occupation, setOccupation] = useState(String(character.occupation ?? ''));
  const [wealthTier, setWealthTier] = useState(Number(character.wealthTier ?? 1));
  const [supernaturalAwareness, setSupernaturalAwareness] = useState(
    String(character.supernaturalAwareness ?? 'OBLIVIOUS'),
  );
  const [isGhoul, setIsGhoul] = useState(Boolean(character.isGhoul));

  const [creedId, setCreedId] = useState(String(character.creedId ?? ''));
  const [cellName, setCellName] = useState(String(character.cellName ?? ''));
  const [drive, setDrive] = useState(String(character.drive ?? 'CURIOSITY'));
  const [desperation, setDesperation] = useState(Number(character.desperation ?? 1));
  const [danger, setDanger] = useState(Number(character.danger ?? 0));

  const [tribeId, setTribeId] = useState(String(character.tribeId ?? ''));
  const [auspiceId, setAuspiceId] = useState(String(character.auspiceId ?? ''));
  const [packName, setPackName] = useState(String(character.packName ?? ''));
  const [currentForm, setCurrentForm] = useState(String(character.currentForm ?? 'HOMID'));
  const [rage, setRage] = useState(Number(character.rage ?? 2));
  const [renownGlory, setRenownGlory] = useState(Number(character.renownGlory ?? 1));
  const [renownHonor, setRenownHonor] = useState(Number(character.renownHonor ?? 1));
  const [renownWisdom, setRenownWisdom] = useState(Number(character.renownWisdom ?? 1));

  const [traditionId, setTraditionId] = useState(String(character.traditionId ?? ''));
  const [cabalName, setCabalName] = useState(String(character.cabalName ?? ''));
  const [essence, setEssence] = useState(String(character.essence ?? 'QUESTING'));
  const [arete, setArete] = useState(Number(character.arete ?? 2));
  const [quintessence, setQuintessence] = useState(Number(character.quintessence ?? 4));
  const [paradox, setParadox] = useState(Number(character.paradox ?? 0));

  // Stats Maps (atributos, perícias, poderes)
  const [attrValues, setAttrValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const a of normalized.attributes) map[a.definitionId] = a.value;
    return map;
  });

  const [skillValues, setSkillValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const s of normalized.skills) map[s.definitionId] = s.value;
    return map;
  });

  const [discValues, setDiscValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const d of (character.CharacterVampireDisciplines ?? []) as Array<Record<string, any>>) {
      const id = String(d.definitionDisciplineId ?? d.DefinitionDiscipline?.id ?? '');
      if (id) map[id] = Number(d.value ?? 0);
    }
    return map;
  });

  const [sphereValues, setSphereValues] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const s of (character.spheres ?? []) as Array<Record<string, any>>) {
      const id = String(s.definitionMageSphereId ?? s.definitionSphere?.id ?? '');
      if (id) map[id] = Number(s.value ?? 0);
    }
    return map;
  });

  const [selectedEdges, setSelectedEdges] = useState<Set<string>>(() => {
    const set = new Set<string>();
    for (const e of (character.edges ?? []) as Array<Record<string, any>>) {
      const id = String(e.definitionHunterEdgeId ?? e.definitionEdge?.id ?? '');
      if (id) set.add(id);
    }
    return set;
  });

  const [selectedGifts, setSelectedGifts] = useState<Set<string>>(() => {
    const set = new Set<string>();
    for (const g of (character.gifts ?? []) as Array<Record<string, any>>) {
      const id = String(g.definitionWerewolfGiftId ?? g.definitionGift?.id ?? '');
      if (id) set.add(id);
    }
    return set;
  });

  const [showSkillsEditor, setShowSkillsEditor] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingSprite, setUploadingSprite] = useState(false);

  const handleUploadFile = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const url = await uploadGmImage(file, 'characters');
      setAvatarUrl(url);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUploadSprite = async (file: File) => {
    setUploadingSprite(true);
    try {
      const url = await uploadGmImage(file, 'sprites');
      setCombatSpriteUrl(url);
    } finally {
      setUploadingSprite(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const attrIds = allAttrs.length > 0 ? allAttrs.map((a) => a.id) : Object.keys(attrValues);
    const skillIds = allSkills.length > 0 ? allSkills.map((s) => s.id) : Object.keys(skillValues);

    const payload: Record<string, unknown> = {
      name: name.trim(),
      concept: concept.trim() || null,
      status,
      threatTier: Math.max(1, Math.min(5, Number(threatTier) || 1)),
      isNpc,
      isProtected,
      homeLocationId: homeLocationId || null,
      currentLocationId: currentLocationId || null,
      avatarUrl: avatarUrl.trim() || null,
      combatSpriteUrl: combatSpriteUrl.trim() || null,
      history,
      appearance,
      healthMax: Number(healthMax) || 5,
      willpowerMax: Number(willpowerMax) || 4,
      money: Number(money) || 0,
      experienceTotal: Number(experienceTotal) || 0,
      attributes: attrIds.map((id) => ({
        definitionAttributeId: id,
        value: attrValues[id] ?? 1,
      })),
      skills: skillIds
        .filter((id) => (skillValues[id] ?? 0) > 0)
        .map((id) => ({
          definitionSkillId: id,
          value: skillValues[id] ?? 0,
        })),
    };

    if (species !== 'VAMPIRE') {
      payload.title = title.trim() || null;
      payload.activeSchedule = activeSchedule;
    }

    if (species === 'VAMPIRE') {
      payload.clanId = clanId || null;
      payload.generation = Number(generation) || 12;
      payload.sire = sire.trim() || null;
      payload.hunger = Math.max(0, Math.min(5, Number(hunger) || 0));
      payload.humanity = Math.max(0, Math.min(10, Number(humanity) || 7));
      payload.distinguishingFeatures = distinguishingFeatures.trim() || null;
      payload.disciplines = Object.entries(discValues)
        .filter(([, val]) => val > 0)
        .map(([definitionDisciplineId, value]) => ({
          definitionDisciplineId,
          value,
        }));
    } else if (species === 'HUMAN') {
      payload.occupation = occupation.trim() || null;
      payload.wealthTier = Math.max(0, Math.min(5, Number(wealthTier) || 1));
      payload.supernaturalAwareness = supernaturalAwareness;
      payload.isGhoul = isGhoul;
    } else if (species === 'HUNTER') {
      payload.creedId = creedId || null;
      payload.cellName = cellName.trim() || null;
      payload.drive = drive;
      payload.desperation = Number(desperation) || 0;
      payload.danger = Number(danger) || 0;
      payload.edges = Array.from(selectedEdges).map((definitionHunterEdgeId) => ({
        definitionHunterEdgeId,
      }));
    } else if (species === 'WEREWOLF') {
      payload.tribeId = tribeId || null;
      payload.auspiceId = auspiceId || null;
      payload.packName = packName.trim() || null;
      payload.currentForm = currentForm;
      payload.rage = Number(rage) || 0;
      payload.renownGlory = Number(renownGlory) || 0;
      payload.renownHonor = Number(renownHonor) || 0;
      payload.renownWisdom = Number(renownWisdom) || 0;
      payload.gifts = Array.from(selectedGifts).map((definitionWerewolfGiftId) => ({
        definitionWerewolfGiftId,
      }));
    } else if (species === 'MAGE') {
      payload.traditionId = traditionId || null;
      payload.cabalName = cabalName.trim() || null;
      payload.essence = essence;
      payload.arete = Math.max(1, Math.min(10, Number(arete) || 1));
      payload.quintessence = Number(quintessence) || 0;
      payload.paradox = Number(paradox) || 0;
      payload.spheres = Object.entries(sphereValues)
        .filter(([, val]) => val > 0)
        .map(([definitionMageSphereId, value]) => ({
          definitionMageSphereId,
          value,
        }));
    }

    onSave(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Identidade e Localização */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Nome Completo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        {species !== 'VAMPIRE' ? (
          <Input
            label="Título / Papel no Bairro"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        ) : (
          <Input
            label="Ponto de Referência / Distinguível"
            value={distinguishingFeatures}
            onChange={(e) => setDistinguishingFeatures(e.target.value)}
          />
        )}
        <Input
          label="Conceito"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
        />
        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            URL do Avatar ou Upload
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="/uploads/characters/..."
              className="flex-1 rounded-xl border border-lead bg-obsidian px-3 py-2.5 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            />
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-gold-antique/60 bg-gold-antique/15 px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright cursor-pointer hover:bg-gold-antique/25">
              {uploadingAvatar ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Subir
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadFile(f);
                }}
              />
            </label>
          </div>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Sprite de Combate (Arena 2.5D)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={combatSpriteUrl}
              onChange={(e) => setCombatSpriteUrl(e.target.value)}
              placeholder="/uploads/sprites/... (opcional, senão usa padrão do clã)"
              className="flex-1 rounded-xl border border-lead bg-obsidian px-3 py-2.5 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            />
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-gold-antique/60 bg-gold-antique/15 px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright cursor-pointer hover:bg-gold-antique/25">
              {uploadingSprite ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Subir Sprite
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadSprite(f);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Bairros e Estado */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Bairro Atual
          </label>
          <select
            value={currentLocationId}
            onChange={(e) => setCurrentLocationId(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          >
            <option value="">Sem bairro</option>
            {hierarchy.districts.map((d) => (
              <option key={d.id} value={d.id}>
                {hierarchy.getDistrictLabel(d.id)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Bairro Origem / Refúgio
          </label>
          <select
            value={homeLocationId}
            onChange={(e) => setHomeLocationId(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          >
            <option value="">Sem bairro</option>
            {hierarchy.districts.map((d) => (
              <option key={d.id} value={d.id}>
                {hierarchy.getDistrictLabel(d.id)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end pb-3">
          <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
            <input
              type="checkbox"
              checked={isProtected}
              onChange={(e) => setIsProtected(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            🛡️ Protegido Canônico (Imune a Soft-Death)
          </label>
        </div>

        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Nível / Tier (1 a 5)
          </label>
          <input
            type="number"
            min={1}
            max={5}
            value={threatTier}
            onChange={(e) => setThreatTier(Number(e.target.value))}
            className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          />
        </div>
      </div>

      {/* Vitais e Schedule */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Input
          label="Vitalidade Máx"
          type="number"
          min={1}
          max={20}
          value={String(healthMax)}
          onChange={(e) => setHealthMax(Number(e.target.value))}
        />
        <Input
          label="Vontade Máx"
          type="number"
          min={1}
          max={15}
          value={String(willpowerMax)}
          onChange={(e) => setWillpowerMax(Number(e.target.value))}
        />
        <Input
          label="Dinheiro (R$)"
          type="number"
          min={0}
          value={String(money)}
          onChange={(e) => setMoney(Number(e.target.value))}
        />
        <Input
          label="XP Total"
          type="number"
          min={0}
          value={String(experienceTotal)}
          onChange={(e) => setExperienceTotal(Number(e.target.value))}
        />
        {species !== 'VAMPIRE' ? (
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Turno Ativo
            </label>
            <select
              value={activeSchedule}
              onChange={(e) => setActiveSchedule(e.target.value as ActiveScheduleType)}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              {SCHEDULE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-end pb-3">
            <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
              <input
                type="checkbox"
                checked={isNpc}
                onChange={(e) => setIsNpc(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
              É NPC do Mundo
            </label>
          </div>
        )}
      </div>

      {/* Campos específicos por espécie */}
      {species === 'VAMPIRE' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 rounded-xl border border-lead bg-obsidian/80 p-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Clã
            </label>
            <select
              value={clanId}
              onChange={(e) => setClanId(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              <option value="">Sem clã</option>
              {(clansQuery.data ?? []).map((cl) => (
                <option key={cl.id} value={cl.id}>
                  {cl.name}
                </option>
              ))}
            </select>
          </div>
          <Input label="Senhor (Sire)" value={sire} onChange={(e) => setSire(e.target.value)} />
          <Input
            label="Geração"
            type="number"
            min={4}
            max={16}
            value={String(generation)}
            onChange={(e) => setGeneration(Number(e.target.value))}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Fome"
              type="number"
              min={0}
              max={5}
              value={String(hunger)}
              onChange={(e) => setHunger(Number(e.target.value))}
            />
            <Input
              label="Human."
              type="number"
              min={0}
              max={10}
              value={String(humanity)}
              onChange={(e) => setHumanity(Number(e.target.value))}
            />
          </div>
        </div>
      )}

      {species === 'HUMAN' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 rounded-xl border border-lead bg-obsidian/80 p-4">
          <Input
            label="Ocupação"
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
          />
          <Input
            label="Nível Riqueza (0-5)"
            type="number"
            min={0}
            max={5}
            value={String(wealthTier)}
            onChange={(e) => setWealthTier(Number(e.target.value))}
          />
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Consciência Sobrenatural
            </label>
            <select
              value={supernaturalAwareness}
              onChange={(e) => setSupernaturalAwareness(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              <option value="OBLIVIOUS">OBLIVIOUS (Alheio)</option>
              <option value="SUSPICIOUS">SUSPICIOUS (Desconfiado)</option>
              <option value="AWARE">AWARE (Consciente)</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
              <input
                type="checkbox"
                checked={isGhoul}
                onChange={(e) => setIsGhoul(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
              É Carniçal (Ghoul)
            </label>
          </div>
        </div>
      )}

      {species === 'HUNTER' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5 rounded-xl border border-lead bg-obsidian/80 p-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Credo (H5)
            </label>
            <select
              value={creedId}
              onChange={(e) => setCreedId(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              <option value="">Sem credo</option>
              {(hunterCatalog.data?.creeds ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Input label="Célula" value={cellName} onChange={(e) => setCellName(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Impulso
            </label>
            <select
              value={drive}
              onChange={(e) => setDrive(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              {['CURIOSITY', 'VENGEANCE', 'OATH', 'GREED', 'PRIDE', 'ENVY', 'ATONEMENT'].map(
                (d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Desesp."
              type="number"
              min={0}
              max={5}
              value={String(desperation)}
              onChange={(e) => setDesperation(Number(e.target.value))}
            />
            <Input
              label="Perigo"
              type="number"
              min={0}
              max={5}
              value={String(danger)}
              onChange={(e) => setDanger(Number(e.target.value))}
            />
          </div>
        </div>
      )}

      {species === 'WEREWOLF' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4 rounded-xl border border-lead bg-obsidian/80 p-4">
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Tribo (W5)
            </label>
            <select
              value={tribeId}
              onChange={(e) => setTribeId(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              <option value="">Sem tribo</option>
              {(wwCatalog.data?.tribes ?? []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Augúrio
            </label>
            <select
              value={auspiceId}
              onChange={(e) => setAuspiceId(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              <option value="">Sem augúrio</option>
              {(wwCatalog.data?.auspices ?? []).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <Input label="Matilha" value={packName} onChange={(e) => setPackName(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Forma Atual
            </label>
            <select
              value={currentForm}
              onChange={(e) => setCurrentForm(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              {['HOMID', 'GLABRO', 'CRINOS', 'HISPO', 'LUPUS'].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Fúria"
            type="number"
            min={0}
            max={5}
            value={String(rage)}
            onChange={(e) => setRage(Number(e.target.value))}
          />
          <Input
            label="Renome: Glória"
            type="number"
            min={0}
            max={5}
            value={String(renownGlory)}
            onChange={(e) => setRenownGlory(Number(e.target.value))}
          />
          <Input
            label="Renome: Honra"
            type="number"
            min={0}
            max={5}
            value={String(renownHonor)}
            onChange={(e) => setRenownHonor(Number(e.target.value))}
          />
          <Input
            label="Renome: Sabedoria"
            type="number"
            min={0}
            max={5}
            value={String(renownWisdom)}
            onChange={(e) => setRenownWisdom(Number(e.target.value))}
          />
        </div>
      )}

      {species === 'MAGE' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-6 rounded-xl border border-lead bg-obsidian/80 p-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Tradição / Convenção
            </label>
            <select
              value={traditionId}
              onChange={(e) => setTraditionId(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              <option value="">Desperto Livre</option>
              {(mageCatalog.data?.traditions ?? []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <Input label="Cabala" value={cabalName} onChange={(e) => setCabalName(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Essência
            </label>
            <select
              value={essence}
              onChange={(e) => setEssence(e.target.value)}
              className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment"
            >
              {['DYNAMIC', 'STATIC', 'PRIMORDIAL', 'QUESTING'].map((es) => (
                <option key={es} value={es}>
                  {es}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Arete"
            type="number"
            min={1}
            max={10}
            value={String(arete)}
            onChange={(e) => setArete(Number(e.target.value))}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Quint."
              type="number"
              min={0}
              max={20}
              value={String(quintessence)}
              onChange={(e) => setQuintessence(Number(e.target.value))}
            />
            <Input
              label="Parad."
              type="number"
              min={0}
              max={20}
              value={String(paradox)}
              onChange={(e) => setParadox(Number(e.target.value))}
            />
          </div>
        </div>
      )}

      {/* História & Aparência */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            História do Personagem
          </label>
          <textarea
            rows={4}
            value={history}
            onChange={(e) => setHistory(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
            Aparência (Prompt para Imagem)
          </label>
          <textarea
            rows={4}
            value={appearance}
            onChange={(e) => setAppearance(e.target.value)}
            className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
          />
        </div>
      </div>

      {/* Atributos */}
      <div className="space-y-3 rounded-xl border border-lead bg-obsidian/80 p-4">
        <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
          Atributos (1 a 5)
        </h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {allAttrs.map((attr) => {
            const val = attrValues[attr.id] ?? 1;
            return (
              <div
                key={attr.id}
                className="flex items-center justify-between rounded-lg border border-lead bg-charcoal px-3 py-2"
              >
                <span className="text-sm text-parchment">
                  {attr.name}{' '}
                  <span className="text-[10px] text-parchment-muted">({attr.type})</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAttrValues((prev) => ({ ...prev, [attr.id]: Math.max(1, val - 1) }))
                    }
                    className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment hover:border-gold-bright cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-serif font-bold text-gold-bright">
                    {val}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttrValues((prev) => ({ ...prev, [attr.id]: Math.min(5, val + 1) }))
                    }
                    className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment hover:border-gold-bright cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Perícias (Expansível) */}
      <div className="rounded-xl border border-lead bg-obsidian/80 p-4 space-y-3">
        <button
          type="button"
          onClick={() => setShowSkillsEditor((p) => !p)}
          className="flex w-full items-center justify-between font-serif text-xs font-bold uppercase tracking-wider text-gold-bright cursor-pointer"
        >
          <span>Editar Perícias (0 a 5)</span>
          {showSkillsEditor ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showSkillsEditor && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 pt-2">
            {allSkills.map((sk) => {
              const val = skillValues[sk.id] ?? 0;
              return (
                <div
                  key={sk.id}
                  className="flex items-center justify-between rounded-lg border border-lead bg-charcoal px-3 py-2"
                >
                  <span className="text-sm text-parchment">{sk.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSkillValues((prev) => ({ ...prev, [sk.id]: Math.max(0, val - 1) }))
                      }
                      className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment hover:border-gold-bright cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-serif font-bold text-gold-bright">
                      {val}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSkillValues((prev) => ({ ...prev, [sk.id]: Math.min(5, val + 1) }))
                      }
                      className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment hover:border-gold-bright cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Poderes da Espécie */}
      {species === 'VAMPIRE' && allDiscs.length > 0 && (
        <div className="space-y-3 rounded-xl border border-lead bg-obsidian/80 p-4">
          <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
            Disciplinas V5 (0 a 5)
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {allDiscs.map((disc) => {
              const val = discValues[disc.id] ?? 0;
              return (
                <div
                  key={disc.id}
                  className="flex items-center justify-between rounded-lg border border-lead bg-charcoal px-3 py-2"
                >
                  <span className="text-sm text-parchment">{disc.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDiscValues((prev) => ({ ...prev, [disc.id]: Math.max(0, val - 1) }))
                      }
                      className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-serif font-bold text-red-300">
                      {val}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDiscValues((prev) => ({ ...prev, [disc.id]: Math.min(5, val + 1) }))
                      }
                      className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {species === 'MAGE' && (mageCatalog.data?.spheres ?? []).length > 0 && (
        <div className="space-y-3 rounded-xl border border-lead bg-obsidian/80 p-4">
          <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-purple-300">
            Esferas M20 (0 a 5)
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(mageCatalog.data?.spheres ?? []).map((sp) => {
              const val = sphereValues[sp.id] ?? 0;
              return (
                <div
                  key={sp.id}
                  className="flex items-center justify-between rounded-lg border border-lead bg-charcoal px-3 py-2"
                >
                  <span className="text-sm text-parchment">{sp.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSphereValues((prev) => ({ ...prev, [sp.id]: Math.max(0, val - 1) }))
                      }
                      className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-serif font-bold text-purple-300">
                      {val}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSphereValues((prev) => ({ ...prev, [sp.id]: Math.min(5, val + 1) }))
                      }
                      className="h-7 w-7 rounded-md border border-lead bg-obsidian font-bold text-parchment cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {species === 'HUNTER' && (hunterCatalog.data?.edges ?? []).length > 0 && (
        <div className="space-y-3 rounded-xl border border-lead bg-obsidian/80 p-4">
          <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-amber-300">
            Trunfos H5 (Edges)
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(hunterCatalog.data?.edges ?? []).map((edge) => (
              <label
                key={edge.id}
                className="flex items-center gap-2 rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedEdges.has(edge.id)}
                  onChange={(e) => {
                    const next = new Set(selectedEdges);
                    if (e.target.checked) next.add(edge.id);
                    else next.delete(edge.id);
                    setSelectedEdges(next);
                  }}
                  className="h-4 w-4 accent-amber-400"
                />
                {edge.name}
              </label>
            ))}
          </div>
        </div>
      )}

      {species === 'WEREWOLF' && (wwCatalog.data?.gifts ?? []).length > 0 && (
        <div className="space-y-3 rounded-xl border border-lead bg-obsidian/80 p-4">
          <h4 className="font-serif text-xs font-bold uppercase tracking-wider text-emerald-300">
            Dons W5 (Gifts)
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-60 overflow-y-auto pr-1">
            {(wwCatalog.data?.gifts ?? []).map((gift) => (
              <label
                key={gift.id}
                className="flex items-center gap-2 rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedGifts.has(gift.id)}
                  onChange={(e) => {
                    const next = new Set(selectedGifts);
                    if (e.target.checked) next.add(gift.id);
                    else next.delete(gift.id);
                    setSelectedGifts(next);
                  }}
                  className="h-4 w-4 accent-emerald-400"
                />
                {gift.name}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-lead">
        <Button variant="outline" size="md" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="blood" size="md" disabled={isSaving}>
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Salvar Alterações da Ficha
        </Button>
      </div>
    </form>
  );
}
