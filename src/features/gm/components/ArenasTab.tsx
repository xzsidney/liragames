import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FlipHorizontal2,
  ImagePlus,
  Layers,
  Link2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Swords,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { ArenaView } from '@/features/combat/components/ArenaView';
import { Sprite25D } from '@/features/combat/components/Sprite25D';
import {
  ARENA_BACKDROP_URL,
  ARENA_FLOOR_URL,
  type CombatStartResponse,
  getClanSpriteUrl,
} from '@/features/combat/types/combatTypes';
import {
  useBindGmArenaMutation,
  useCreateGmArenaMutation,
  useDeleteGmArenaMutation,
  useGmArenaAssetsQuery,
  useGmArenasQuery,
  usePopulationListQuery,
  useUpdateGmArenaMutation,
  useUpdateNpcCombatSpriteMutation,
} from '@/features/gm/api/gmApi';
import type { DefinitionArenaItem, WorldSpeciesType } from '@/features/gm/types/gmTypes';
import httpClient from '@/shared/api/httpClient';
import { resolveMediaUrl } from '@/shared/lib/media';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

const DEFAULT_ARENA_DRAFT: Omit<DefinitionArenaItem, 'id' | 'slug'> = {
  name: '',
  description: '',
  backdropUrl: ARENA_BACKDROP_URL,
  floorUrl: null,
  backdropTranslateY: -25,
  floorTranslateY: 1,
  playerLeftPct: 28,
  playerBottomPct: 26,
  playerScale: 1.42,
  enemyLeftPct: 72,
  enemyBottomPct: 28,
  enemyScale: 1.32,
  playerFlipX: false,
  enemyFlipX: true,
  isActive: true,
};

type SubViewMode = 'LIST' | 'EDITOR';

export function ArenasTab() {
  const arenasQuery = useGmArenasQuery();
  const assetsQuery = useGmArenaAssetsQuery();
  const populationQuery = usePopulationListQuery();

  const createArena = useCreateGmArenaMutation();
  const updateArena = useUpdateGmArenaMutation();
  const deleteArena = useDeleteGmArenaMutation();
  const bindArena = useBindGmArenaMutation();
  const updateNpcSprite = useUpdateNpcCombatSpriteMutation();

  const [viewMode, setViewMode] = useState<SubViewMode>('LIST');
  const [editingArenaId, setEditingArenaId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<DefinitionArenaItem, 'id' | 'slug'>>(DEFAULT_ARENA_DRAFT);
  const [slugDraft, setSlugDraft] = useState('');
  const [previewNpcKeys, setPreviewNpcKeys] = useState<string[]>(['']);
  const [activePreviewSlot, setActivePreviewSlot] = useState(0);
  const [testCombatOpen, setTestCombatOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadingFolder, setUploadingFolder] = useState<'arenas' | 'sprites' | null>(null);

  // Busca & Filtros na Lista
  const [arenaSearch, setArenaSearch] = useState('');
  const [bindTargetType, setBindTargetType] = useState<'LOCATION' | 'MISSION_ACTION'>('LOCATION');
  const [bindTargetId, setBindTargetId] = useState('');
  const [bindArenaId, setBindArenaId] = useState('');
  const [npcSearch, setNpcSearch] = useState('');

  const arenas = arenasQuery.data?.arenas ?? [];
  const locationBindings = arenasQuery.data?.bindings.locations ?? [];
  const missionActionBindings = arenasQuery.data?.bindings.missionActions ?? [];
  const arenaAssets = assetsQuery.data?.arenas ?? [];
  const spriteAssets = assetsQuery.data?.sprites ?? [];
  const npcs = populationQuery.data?.items ?? [];

  const filteredArenas = useMemo(() => {
    const q = arenaSearch.trim().toLowerCase();
    return arenas.filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.backdropUrl.toLowerCase().includes(q),
    );
  }, [arenas, arenaSearch]);

  const openEditArena = (arena: DefinitionArenaItem) => {
    setEditingArenaId(arena.id);
    setBindArenaId(arena.id);
    setSlugDraft(arena.slug);
    const savedNpcs =
      arena.npcs && arena.npcs.length > 0
        ? arena.npcs
            .slice()
            .sort((a, b) => a.slotOrder - b.slotOrder)
            .map((n) => `${n.species}:${n.npcId}`)
        : [''];
    setPreviewNpcKeys(savedNpcs);
    setActivePreviewSlot(0);
    setDraft({
      name: arena.name,
      description: arena.description ?? '',
      backdropUrl: arena.backdropUrl,
      floorUrl: arena.floorUrl ?? null,
      backdropTranslateY: Number(arena.backdropTranslateY ?? -25),
      floorTranslateY: Number(arena.floorTranslateY ?? 1),
      playerLeftPct: Number(arena.playerLeftPct ?? 28),
      playerBottomPct: Number(arena.playerBottomPct ?? 26),
      playerScale: Number(arena.playerScale ?? 1.42),
      enemyLeftPct: Number(arena.enemyLeftPct ?? 72),
      enemyBottomPct: Number(arena.enemyBottomPct ?? 28),
      enemyScale: Number(arena.enemyScale ?? 1.32),
      playerFlipX: Boolean(arena.playerFlipX ?? false),
      enemyFlipX: Boolean(arena.enemyFlipX ?? true),
      isActive: arena.isActive,
    });
    setFeedback(null);
    setViewMode('EDITOR');
  };

  const openNewArena = () => {
    setEditingArenaId(null);
    setBindArenaId('');
    setSlugDraft('');
    setPreviewNpcKeys(['']);
    setActivePreviewSlot(0);
    setDraft({ ...DEFAULT_ARENA_DRAFT, name: 'Nova Arena Tática' });
    setFeedback(null);
    setViewMode('EDITOR');
  };

  const handleSaveArena = async () => {
    if (!draft.name.trim() || !draft.backdropUrl.trim()) {
      setFeedback('Informe o nome e o caminho do fundo da Arena.');
      return;
    }

    const npcsPayload = previewNpcKeys
      .map((key, idx) => {
        if (!key) return null;
        const [species, npcId] = key.split(':');
        if (!species || !npcId) return null;
        return {
          slotOrder: idx + 1,
          species: species as WorldSpeciesType,
          npcId,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    try {
      if (editingArenaId) {
        const updated = await updateArena.mutateAsync({
          id: editingArenaId,
          payload: { ...draft, slug: slugDraft || undefined, npcs: npcsPayload },
        });
        setBindArenaId(updated.id);
        setFeedback(`Arena "${updated.name}" salva com sucesso!`);
      } else {
        const created = await createArena.mutateAsync({
          ...draft,
          slug: slugDraft || undefined,
          npcs: npcsPayload,
        });
        setEditingArenaId(created.id);
        setBindArenaId(created.id);
        setSlugDraft(created.slug);
        setFeedback(`Arena "${created.name}" criada com sucesso! Agora você já pode vinculá-la abaixo.`);
      }
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao salvar arena.');
    }
  };

  const handleDeleteArena = async (arena: DefinitionArenaItem) => {
    try {
      await deleteArena.mutateAsync(arena.id);
      setFeedback(`Arena "${arena.name}" excluída.`);
      if (editingArenaId === arena.id) {
        setViewMode('LIST');
      }
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao excluir arena.');
    }
  };

  const handleUploadImage = async (folder: 'arenas' | 'sprites', file?: File | null) => {
    if (!file) return;
    setUploadingFolder(folder);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await httpClient.post<{ url: string }>(
        `/api/upload?folder=${folder}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      await assetsQuery.refetch();
      if (folder === 'arenas') {
        setDraft((prev) => ({ ...prev, backdropUrl: data.url }));
      } else if (selectedNpc) {
        await updateNpcSprite.mutateAsync({
          species: selectedNpc.species as WorldSpeciesType,
          id: selectedNpc.id,
          combatSpriteUrl: data.url,
        });
      }
      setFeedback(`Upload concluído: ${data.url}`);
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao enviar imagem.');
    } finally {
      setUploadingFolder(null);
    }
  };

  const handleBindTarget = async () => {
    if (!bindTargetId) {
      setFeedback('Selecione um Bairro ou Etapa para vincular.');
      return;
    }
    try {
      await bindArena.mutateAsync({
        targetType: bindTargetType,
        targetId: bindTargetId,
        arenaId: bindArenaId || null,
      });
      setFeedback('Vínculo atualizado com sucesso!');
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao vincular arena.');
    }
  };

  const filteredNpcs = useMemo(() => {
    const q = npcSearch.trim().toLowerCase();
    return npcs
      .filter((n) => !q || n.name.toLowerCase().includes(q) || n.species.toLowerCase().includes(q))
      .slice(0, 80);
  }, [npcs, npcSearch]);

  const activeNpcKey = previewNpcKeys[activePreviewSlot] ?? '';

  const selectedNpc = useMemo(() => {
    if (!activeNpcKey) return null;
    const [sp, id] = activeNpcKey.split(':');
    return npcs.find((n) => n.species === sp && n.id === id) ?? null;
  }, [npcs, activeNpcKey]);

  const handleAssignSpriteToNpc = async (spriteUrl: string | null) => {
    if (!selectedNpc) {
      setFeedback('Escolha um NPC no seletor antes de clicar no sprite para salvar na ficha.');
      return;
    }
    try {
      await updateNpcSprite.mutateAsync({
        species: selectedNpc.species as WorldSpeciesType,
        id: selectedNpc.id,
        combatSpriteUrl: spriteUrl,
      });
      setFeedback(`Sprite salvo na ficha de "${selectedNpc.name}"!`);
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao atualizar sprite do NPC.');
    }
  };

  const buildTestCombatSession = (): CombatStartResponse => {
    const enemies = previewNpcKeys.map((key, idx) => {
      const [sp, id] = key ? key.split(':') : ['', ''];
      const npc = key ? npcs.find((n) => n.species === sp && n.id === id) : null;
      return {
        id: npc?.id || `test-enemy-${idx + 1}`,
        name: npc?.name || `Oponente de Treino ${idx + 1}`,
        species: npc?.species || 'VAMPIRE',
        clan: npc?.species === 'WEREWOLF' ? 'Gangrel' : 'Brujah',
        level: 2,
        spriteUrl:
          npc?.combatSpriteUrl ||
          spriteAssets[idx % Math.max(1, spriteAssets.length)]?.url ||
          getClanSpriteUrl('Gangrel'),
        attributes: { strength: 3, dexterity: 3, stamina: 3, composure: 2, resolve: 2 },
        abilities: { brawl: 2, melee: 2, athletics: 2 },
      };
    });

    return {
      combatSessionId: `gm-test-${Date.now()}`,
      contextType: 'TRAINING',
      contextRefId: editingArenaId || 'preview',
      backdropUrl: draft.backdropUrl,
      floorUrl: draft.floorUrl ?? null,
      arena: {
        id: editingArenaId || 'preview-arena',
        slug: slugDraft || 'preview-arena',
        name: draft.name || 'Arena de Teste',
        backdropUrl: draft.backdropUrl,
        floorUrl: draft.floorUrl ?? null,
        backdropTranslateY: draft.backdropTranslateY,
        floorTranslateY: draft.floorTranslateY,
        playerLeftPct: draft.playerLeftPct,
        playerBottomPct: draft.playerBottomPct,
        playerScale: draft.playerScale,
        enemyLeftPct: draft.enemyLeftPct,
        enemyBottomPct: draft.enemyBottomPct,
        enemyScale: draft.enemyScale,
        playerFlipX: draft.playerFlipX,
        enemyFlipX: draft.enemyFlipX,
      },
      player: {
        id: 'gm-test-player',
        name: 'Combatente (Teste)',
        clan: 'Assamita',
        generation: 11,
        avatarUrl: null,
        spriteUrl: getClanSpriteUrl('Assamita'),
        hunger: 1,
        healthMax: 7,
        healthDamageSuperficial: 0,
        healthDamageAggravated: 0,
        willpowerMax: 6,
        willpowerDamageSuperficial: 0,
        attributes: { strength: 3, dexterity: 4, stamina: 3, composure: 3, resolve: 3 },
        skills: { brawl: 3, melee: 3, athletics: 3, dodge: 2 },
        disciplines: { potence: 2, celerity: 2 },
      },
      equippedSkills: [
        {
          id: 'test-skill-potence',
          slug: 'golpe-brutal-teste',
          name: 'Golpe Brutal',
          description: 'Ataque físico poderoso para testar animações de impacto.',
          iconKey: 'potence',
          disciplineSlug: 'Potência',
          minDisciplineLevel: 1,
          minAttributeSlug: null,
          minAttributeLevel: 0,
          unlockCostXp: 0,
          attributeSlug: 'strength',
          skillSlug: 'brawl',
          targetType: 'SINGLE_ENEMY',
          cooldownTurns: 0,
          rouseCost: 1,
          damageType: 'SUPERFICIAL',
          baseDamageBonus: 2,
          atbShift: 0,
          statusEffect: null,
          statusDuration: 0,
          statusValue: null,
          isBasic: false,
        },
        {
          id: 'test-skill-celerity',
          slug: 'investida-rapida-teste',
          name: 'Investida Rápida',
          description: 'Ataque veloz com Rapidez.',
          iconKey: 'celerity',
          disciplineSlug: 'Rapidez',
          minDisciplineLevel: 1,
          minAttributeSlug: null,
          minAttributeLevel: 0,
          unlockCostXp: 0,
          attributeSlug: 'dexterity',
          skillSlug: 'melee',
          targetType: 'SINGLE_ENEMY',
          cooldownTurns: 1,
          rouseCost: 1,
          damageType: 'SUPERFICIAL',
          baseDamageBonus: 1,
          atbShift: 20,
          statusEffect: 'HASTE',
          statusDuration: 2,
          statusValue: null,
          isBasic: false,
        },
      ],
      enemies,
    };
  };

  // ==================== TELA ÚNICA DE EDIÇÃO / CRIAÇÃO (SEM SCROLL) ====================
  if (viewMode === 'EDITOR') {
    const isLayeredPreview = draft.backdropUrl.toLowerCase().endsWith('.png');
    const resolvedPreviewFloor = resolveMediaUrl(draft.floorUrl) || resolveMediaUrl(ARENA_FLOOR_URL);
    const resolvedPreviewBackdrop =
      resolveMediaUrl(draft.backdropUrl) || resolveMediaUrl(ARENA_BACKDROP_URL);

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-obsidian/98 p-2 sm:p-3">
        <div className="mx-auto max-w-[1440px]">
          <Card variant="obsidian" className="p-3 sm:p-4 space-y-3">
            {/* Barra superior do Editor */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-lead pb-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button size="sm" variant="outline" onClick={() => setViewMode('LIST')}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar à Lista
                </Button>
                <h2 className="font-serif text-sm sm:text-base font-bold text-gold-bright">
                  {editingArenaId ? `Editar Arena: ${draft.name || '...'}` : 'Nova Arena Tática'}
                </h2>
                {feedback && (
                  <span className="rounded-lg border border-gold-antique/50 bg-gold-antique/15 px-2.5 py-0.5 text-xs text-gold-bright">
                    {feedback}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="blood"
                  onClick={() => setTestCombatOpen(true)}
                >
                  <Play className="h-3.5 w-3.5" />
                  Testar Arena
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      backdropTranslateY: DEFAULT_ARENA_DRAFT.backdropTranslateY,
                      floorTranslateY: DEFAULT_ARENA_DRAFT.floorTranslateY,
                      playerLeftPct: DEFAULT_ARENA_DRAFT.playerLeftPct,
                      playerBottomPct: DEFAULT_ARENA_DRAFT.playerBottomPct,
                      playerScale: DEFAULT_ARENA_DRAFT.playerScale,
                      enemyLeftPct: DEFAULT_ARENA_DRAFT.enemyLeftPct,
                      enemyBottomPct: DEFAULT_ARENA_DRAFT.enemyBottomPct,
                      enemyScale: DEFAULT_ARENA_DRAFT.enemyScale,
                      playerFlipX: DEFAULT_ARENA_DRAFT.playerFlipX,
                      enemyFlipX: DEFAULT_ARENA_DRAFT.enemyFlipX,
                    }))
                  }
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar Padrão
                </Button>
                <Button
                  size="sm"
                  variant="gold"
                  onClick={handleSaveArena}
                  disabled={createArena.isPending || updateArena.isPending}
                >
                  <Save className="h-3.5 w-3.5" />
                  Salvar Arena
                </Button>
              </div>
            </div>

            {/* SPLIT HORIZONTAL COMPACTO: CABE TUDO NA TELA SEM SCROLL */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
              {/* Esquerda: Preview 16:9 + Fundos + Vínculo lado a lado */}
              <div className="xl:col-span-7 space-y-2.5">
                <div className="relative aspect-video w-full max-h-[47vh] overflow-hidden rounded-xl border border-gold-antique/40 bg-[#0B0A0D]">
                {(isLayeredPreview || draft.floorUrl) && (
                  <img
                    src={resolvedPreviewFloor}
                    alt="Chão Preview"
                    style={{ transform: `translateY(${draft.floorTranslateY}%)` }}
                    className="absolute inset-0 h-full w-full object-cover object-bottom"
                  />
                )}
                <img
                  src={resolvedPreviewBackdrop}
                  alt="Fundo Preview"
                  style={{
                    transform: `translateY(${draft.backdropTranslateY}%) ${
                      !isLayeredPreview && draft.backdropTranslateY !== 0 ? 'scale(1.28)' : ''
                    }`,
                  }}
                  className={`absolute inset-0 h-full w-full object-cover ${
                    isLayeredPreview ? 'object-bottom' : 'object-center'
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08070B]/45 via-transparent to-black/30" />

                {/* Jogador Preview */}
                <div
                  style={{
                    left: `${draft.playerLeftPct}%`,
                    bottom: `${draft.playerBottomPct}%`,
                    transform: 'translate(-50%, 0)',
                  }}
                  className="absolute z-20 flex flex-col items-center"
                >
                  <div
                    style={{
                      transform: `scale(${draft.playerScale})`,
                      transformOrigin: 'bottom center',
                    }}
                    className="relative flex items-center justify-center"
                  >
                    <div className="pointer-events-none absolute -bottom-1.5 h-4 w-24 rounded-[50%] bg-black/80 blur-[3px]" />
                    <Sprite25D
                      src={getClanSpriteUrl('Assamita')}
                      fallbackSrc={getClanSpriteUrl('Assamita')}
                      alt="Jogador Preview"
                      className={`relative z-10 h-32 sm:h-36 w-auto ${
                        draft.playerFlipX ? '-scale-x-100' : ''
                      }`}
                    />
                  </div>
                </div>

                {/* Inimigos Preview (1 a 3 NPCs reais vinculados) */}
                {previewNpcKeys.map((npcKey, idx) => {
                  const total = previewNpcKeys.length;
                  const offset =
                    total <= 1
                      ? { leftDelta: 0, bottomDelta: 0, scaleMult: 1, z: 22 }
                      : idx === 0
                        ? { leftDelta: -1, bottomDelta: 0, scaleMult: 1, z: 22 }
                        : idx === 1
                          ? { leftDelta: 14, bottomDelta: 4, scaleMult: 0.96, z: 20 }
                          : { leftDelta: -13, bottomDelta: 8, scaleMult: 0.86, z: 18 };
                  const slotLeft = Math.min(94, Math.max(45, draft.enemyLeftPct + offset.leftDelta));
                  const slotBottom = Math.min(60, Math.max(0, draft.enemyBottomPct + offset.bottomDelta));
                  const slotScale = Number((draft.enemyScale * offset.scaleMult).toFixed(2));
                  const [sp, id] = npcKey ? npcKey.split(':') : ['', ''];
                  const npcObj = npcKey ? npcs.find((n) => n.species === sp && n.id === id) : null;
                  const resolvedSprite = resolveMediaUrl(
                    npcObj?.combatSpriteUrl ||
                      spriteAssets[idx % Math.max(1, spriteAssets.length)]?.url ||
                      getClanSpriteUrl('Gangrel'),
                  );

                  return (
                    <div
                      key={`preview-npc-${idx}`}
                      style={{
                        left: `${slotLeft}%`,
                        bottom: `${slotBottom}%`,
                        zIndex: offset.z,
                        transform: 'translate(-50%, 0)',
                      }}
                      className="absolute flex flex-col items-center"
                    >
                      <div
                        style={{
                          transform: `scale(${slotScale})`,
                          transformOrigin: 'bottom center',
                        }}
                        className="relative flex items-center justify-center"
                      >
                        <div className="pointer-events-none absolute -bottom-1.5 h-4 w-24 rounded-[50%] bg-black/80 blur-[3px]" />
                        <Sprite25D
                          src={resolvedSprite}
                          fallbackSrc={getClanSpriteUrl('Gangrel')}
                          alt={npcObj?.name || `NPC Preview ${idx + 1}`}
                          className={`relative z-10 h-32 sm:h-36 w-auto ${
                            draft.enemyFlipX ? '-scale-x-100' : ''
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Abaixo do Preview: Fundos + Vincular Arena lado a lado */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="space-y-1.5 rounded-xl border border-lead bg-charcoal/40 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-parchment-muted flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-gold-bright" />
                      Fundos ({arenaAssets.length})
                    </span>
                    <label className="inline-flex items-center gap-1 rounded-lg border border-gold-antique/50 bg-gold-antique/15 px-2 py-0.5 text-[11px] font-semibold text-gold-bright cursor-pointer hover:bg-gold-antique/25">
                      <ImagePlus className="h-3 w-3" />
                      {uploadingFolder === 'arenas' ? 'Enviando...' : 'Subir Fundo'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleUploadImage('arenas', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                    {arenaAssets.map((asset) => {
                      const selected = draft.backdropUrl === asset.url;
                      return (
                        <button
                          key={asset.url}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, backdropUrl: asset.url }))}
                          className={`shrink-0 rounded-lg border p-0.5 transition cursor-pointer ${
                            selected
                              ? 'border-gold-bright ring-1 ring-gold-bright/60'
                              : 'border-lead opacity-80 hover:opacity-100'
                          }`}
                          title={asset.filename}
                        >
                          <img
                            src={resolveMediaUrl(asset.url)}
                            alt={asset.filename}
                            className="h-11 w-16 rounded object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Vincular Arena a Bairro ou Etapa */}
                <div className="space-y-1.5 rounded-xl border border-lead bg-charcoal/40 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-gold-bright flex items-center gap-1">
                      <Link2 className="h-3.5 w-3.5" />
                      Vincular Arena a Bairro / Etapa
                    </span>
                    <Button
                      variant="gold"
                      size="sm"
                      onClick={handleBindTarget}
                      disabled={bindArena.isPending || !editingArenaId}
                    >
                      <Check className="h-3 w-3" />
                      Vincular
                    </Button>
                  </div>

                  {!editingArenaId ? (
                    <p className="text-[11px] text-amber-200/90 py-1">
                      Salve a arena primeiro para vincular a um Bairro ou Etapa.
                    </p>
                  ) : (
                    <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                      <select
                        value={bindTargetType}
                        onChange={(e) => {
                          setBindTargetType(e.target.value as 'LOCATION' | 'MISSION_ACTION');
                          setBindTargetId('');
                        }}
                        className="w-full rounded-lg border border-lead bg-charcoal px-2 py-1.5 text-xs text-parchment"
                      >
                        <option value="LOCATION">Bairro (Padrão)</option>
                        <option value="MISSION_ACTION">Etapa de Missão</option>
                      </select>
                      <select
                        value={bindTargetId}
                        onChange={(e) => setBindTargetId(e.target.value)}
                        className="w-full rounded-lg border border-lead bg-charcoal px-2 py-1.5 text-xs text-parchment"
                      >
                        <option value="">-- Selecione --</option>
                        {bindTargetType === 'LOCATION'
                          ? locationBindings.map((loc) => (
                              <option key={loc.id} value={loc.id}>
                                {loc.name} {loc.arenaId === editingArenaId ? '✓' : ''}
                              </option>
                            ))
                          : missionActionBindings.map((act) => (
                              <option key={act.id} value={act.id}>
                                {act.DefinitionMissionIdle?.title || 'Missão'} → #{act.stepOrder} {act.name}{' '}
                                {act.arenaId === editingArenaId ? '✓' : ''}
                              </option>
                            ))}
                      </select>
                    </div>
                    {(() => {
                      const activeLocs = locationBindings
                        .filter((l) => l.arenaId === editingArenaId)
                        .map((l) => l.name);
                      const activeActs = missionActionBindings
                        .filter((a) => a.arenaId === editingArenaId)
                        .map((a) => `${a.DefinitionMissionIdle?.title || 'Missão'} #${a.stepOrder}`);
                      const allActive = [...activeLocs, ...activeActs];
                      if (allActive.length === 0) return null;
                      return (
                        <div className="text-[10px] text-emerald-300 truncate">
                          Vinculada em: {allActive.join(' · ')}
                        </div>
                      );
                    })()}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Direita: Dados + Sliders + Botões de Lado (Flip) */}
            <div className="xl:col-span-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-parchment-muted">Nome da Arena</span>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                    className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-parchment-muted">Slug</span>
                  <input
                    type="text"
                    value={slugDraft}
                    onChange={(e) => setSlugDraft(e.target.value)}
                    placeholder="gerado-automaticamente"
                    className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm font-mono text-parchment"
                  />
                </label>
              </div>

              {/* Botões de Lado / Espelhamento */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant={draft.playerFlipX ? 'gold' : 'outline'}
                  onClick={() => setDraft((p) => ({ ...p, playerFlipX: !p.playerFlipX }))}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  Jogador: {draft.playerFlipX ? 'Espelhado' : 'Normal'}
                </Button>
                <Button
                  size="sm"
                  variant={draft.enemyFlipX ? 'gold' : 'outline'}
                  onClick={() => setDraft((p) => ({ ...p, enemyFlipX: !p.enemyFlipX }))}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  Inimigo: {draft.enemyFlipX ? 'Espelhado' : 'Normal'}
                </Button>
              </div>

              {/* Sliders compactos */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-lead bg-charcoal/50 p-3 text-xs">
                <label className="space-y-1 col-span-2">
                  <span className="flex justify-between">
                    <span>Altura do Fundo Y</span>
                    <strong className="text-gold-bright">{draft.backdropTranslateY}%</strong>
                  </span>
                  <input
                    type="range"
                    min={-60}
                    max={40}
                    step={1}
                    value={draft.backdropTranslateY}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, backdropTranslateY: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between">
                    <span>Jogador Altura</span>
                    <strong className="text-gold-bright">{draft.playerBottomPct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={65}
                    step={1}
                    value={draft.playerBottomPct}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, playerBottomPct: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between">
                    <span>Inimigo Altura</span>
                    <strong className="text-gold-bright">{draft.enemyBottomPct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={65}
                    step={1}
                    value={draft.enemyBottomPct}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, enemyBottomPct: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between">
                    <span>Jogador Escala</span>
                    <strong className="text-gold-bright">{draft.playerScale}x</strong>
                  </span>
                  <input
                    type="range"
                    min={0.6}
                    max={2.2}
                    step={0.02}
                    value={draft.playerScale}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, playerScale: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between">
                    <span>Inimigo Escala</span>
                    <strong className="text-gold-bright">{draft.enemyScale}x</strong>
                  </span>
                  <input
                    type="range"
                    min={0.6}
                    max={2.2}
                    step={0.02}
                    value={draft.enemyScale}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, enemyScale: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between">
                    <span>Jogador Esq.</span>
                    <strong className="text-gold-bright">{draft.playerLeftPct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={48}
                    step={1}
                    value={draft.playerLeftPct}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, playerLeftPct: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between">
                    <span>Inimigo Dir.</span>
                    <strong className="text-gold-bright">{draft.enemyLeftPct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={52}
                    max={90}
                    step={1}
                    value={draft.enemyLeftPct}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, enemyLeftPct: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
              </div>

              {/* UNIFICADO: NPCs na Arena + Vincular Sprite à Ficha do NPC */}
              <div className="rounded-xl border border-lead bg-charcoal/40 p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-gold-bright flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5" />
                    NPCs na Arena & Sprite da Ficha ({previewNpcKeys.length}/3)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 rounded-lg border border-gold-antique/50 bg-gold-antique/15 px-2 py-0.5 text-[11px] font-semibold text-gold-bright cursor-pointer">
                      <ImagePlus className="h-3 w-3" />
                      {uploadingFolder === 'sprites' ? 'Enviando...' : 'Subir Sprite'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleUploadImage('sprites', e.target.files?.[0])}
                      />
                    </label>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={previewNpcKeys.length >= 3}
                      onClick={() => {
                        const nextIdx = previewNpcKeys.length;
                        setPreviewNpcKeys((prev) => [...prev, '']);
                        setActivePreviewSlot(nextIdx);
                      }}
                    >
                      <Plus className="h-3 w-3" />
                      Adicionar NPC
                    </Button>
                  </div>
                </div>

                {/* Slots de NPCs na cena */}
                <div className="flex flex-wrap gap-1.5">
                  {previewNpcKeys.map((k, idx) => {
                    const [sp, id] = k ? k.split(':') : ['', ''];
                    const npcItem = k ? npcs.find((n) => n.species === sp && n.id === id) : null;
                    return (
                      <div
                        key={`slot-tab-${idx}`}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
                          activePreviewSlot === idx
                            ? 'border-gold-bright bg-gold-antique/20 text-gold-bright'
                            : 'border-lead bg-charcoal text-parchment-muted'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActivePreviewSlot(idx)}
                          className="cursor-pointer truncate max-w-[120px]"
                        >
                          {npcItem ? npcItem.name : `NPC ${idx + 1}`}
                        </button>
                        {previewNpcKeys.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewNpcKeys((prev) => prev.filter((__, i) => i !== idx));
                              setActivePreviewSlot((cur) =>
                                Math.max(0, Math.min(cur, previewNpcKeys.length - 2)),
                              );
                            }}
                            className="ml-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                            title="Remover NPC da cena"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Busca + Seleção da Ficha do NPC para o Slot Ativo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  <input
                    type="text"
                    value={npcSearch}
                    onChange={(e) => setNpcSearch(e.target.value)}
                    placeholder="Buscar NPC (ex.: Maicon, Beto)..."
                    className="w-full rounded-lg border border-lead bg-charcoal px-2.5 py-1.5 text-xs text-parchment"
                  />
                  <select
                    value={activeNpcKey}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPreviewNpcKeys((prev) =>
                        prev.map((item, idx) => (idx === activePreviewSlot ? val : item)),
                      );
                    }}
                    className="w-full rounded-lg border border-lead bg-charcoal px-2.5 py-1.5 text-xs text-parchment"
                  >
                    <option value="">-- Escolha um NPC --</option>
                    {filteredNpcs.map((n) => (
                      <option key={`${n.species}:${n.id}`} value={`${n.species}:${n.id}`}>
                        [{n.species}] {n.name} {n.combatSpriteUrl ? '✓' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedNpc && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-gold-antique/30 bg-charcoal/60 px-2.5 py-1 text-[11px]">
                    <span className="truncate text-gold-bright font-semibold">{selectedNpc.name}</span>
                    <span className="text-emerald-300 shrink-0">
                      Clique no boneco abaixo para salvar na ficha
                    </span>
                  </div>
                )}

                {/* Galeria única que salva direto na ficha do NPC selecionado */}
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {spriteAssets.map((sp) => {
                    const active = selectedNpc?.combatSpriteUrl === sp.url;
                    return (
                      <button
                        key={sp.url}
                        type="button"
                        onClick={() => void handleAssignSpriteToNpc(sp.url)}
                        className={`shrink-0 rounded-lg border bg-charcoal/80 p-1 transition cursor-pointer ${
                          active
                            ? 'border-emerald-400 ring-2 ring-emerald-400/50'
                            : 'border-lead hover:border-gold-antique/60'
                        }`}
                        title={
                          selectedNpc
                            ? `Salvar ${sp.filename} na ficha de ${selectedNpc.name}`
                            : 'Selecione um NPC acima primeiro'
                        }
                      >
                        <img
                          src={resolveMediaUrl(sp.url)}
                          alt={sp.filename}
                          onError={(e) => {
                            const btn = e.currentTarget.closest('button');
                            if (btn) btn.style.display = 'none';
                          }}
                          className="h-11 w-11 object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          </Card>
        </div>

        {testCombatOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 sm:p-5 backdrop-blur-sm">
            <div className="relative w-full max-w-6xl space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-gold-antique/40 bg-obsidian px-4 py-2">
                <span className="font-serif text-sm font-bold text-gold-bright">
                  Simulação da Arena: {draft.name || 'Preview'} (sem alterar banco)
                </span>
                <Button size="sm" variant="outline" onClick={() => setTestCombatOpen(false)}>
                  <X className="h-3.5 w-3.5" />
                  Fechar Teste
                </Button>
              </div>
              <ArenaView
                session={buildTestCombatSession()}
                onFinishCombat={() => setTestCombatOpen(false)}
                onCancel={() => setTestCombatOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== TELA PRINCIPAL: LISTA DE ARENAS (ESTILO MISSÕES AFK) ====================
  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-xl border border-gold-antique/50 bg-gold-antique/10 px-4 py-3 text-sm text-gold-bright flex items-center justify-between gap-3">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* BLOCO 1: TABELA DE ARENAS + BOTÃO + NOVA ARENA */}
      <Card variant="obsidian" className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
              <Swords className="h-5 w-5" />
              Arenas Táticas ({filteredArenas.length})
            </h2>
            <p className="text-xs text-parchment-muted">
              Crie arenas independentes uma única vez e vincule a qualquer Bairro, Missão AFK ou Crônica.
            </p>
          </div>
          <Button variant="blood" size="sm" onClick={openNewArena}>
            <Plus className="h-4 w-4" />
            Nova Arena
          </Button>
        </div>

        <input
          type="text"
          value={arenaSearch}
          onChange={(e) => setArenaSearch(e.target.value)}
          placeholder="Buscar arena por nome, slug ou arquivo..."
          className="w-full max-w-md rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
        />

        <div className="overflow-x-auto rounded-xl border border-lead">
          <table className="w-full text-left text-xs">
            <thead className="bg-charcoal/90 text-[11px] uppercase tracking-wider text-parchment-muted border-b border-lead">
              <tr>
                <th className="px-4 py-3">Arena</th>
                <th className="px-4 py-3">Fundo</th>
                <th className="px-4 py-3">Calibração</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lead/70">
              {filteredArenas.map((arena) => (
                <tr key={arena.id} className="hover:bg-charcoal/40">
                  <td className="px-4 py-3">
                    <div className="font-serif text-sm font-bold text-parchment">{arena.name}</div>
                    <div className="font-mono text-[11px] text-parchment-muted">{arena.slug}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={resolveMediaUrl(arena.backdropUrl)}
                        alt={arena.name}
                        className="h-10 w-16 rounded border border-lead object-cover"
                      />
                      <span className="font-mono text-[11px] text-parchment-muted truncate max-w-[180px]">
                        {arena.backdropUrl}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-parchment-muted">
                    Jog: {arena.playerScale}x · Ini: {arena.enemyScale}x
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={arena.isActive ? 'emerald' : 'muted'}>
                      {arena.isActive ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEditArena(arena)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </Button>
                      <Button size="sm" variant="blood" onClick={() => void handleDeleteArena(arena)}>
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredArenas.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-parchment-muted">
                    Nenhuma arena encontrada. Clique em "+ Nova Arena" para criar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
