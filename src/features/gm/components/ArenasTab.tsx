import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FlipHorizontal2,
  ImagePlus,
  Layers,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Swords,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Sprite25D } from '@/features/combat/components/Sprite25D';
import {
  ARENA_BACKDROP_URL,
  ARENA_FLOOR_URL,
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
  const [previewEnemies, setPreviewEnemies] = useState<(string | null)[]>([null]);
  const [activePreviewSlot, setActivePreviewSlot] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadingFolder, setUploadingFolder] = useState<'arenas' | 'sprites' | null>(null);

  // Busca & Filtros na Lista
  const [arenaSearch, setArenaSearch] = useState('');
  const [bindTargetType, setBindTargetType] = useState<'LOCATION' | 'MISSION_ACTION'>('LOCATION');
  const [bindTargetId, setBindTargetId] = useState('');
  const [bindArenaId, setBindArenaId] = useState('');
  const [npcSearch, setNpcSearch] = useState('');
  const [selectedNpcKey, setSelectedNpcKey] = useState('');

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
    setPreviewEnemies([null]);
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
    setPreviewEnemies([null]);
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

    try {
      if (editingArenaId) {
        const updated = await updateArena.mutateAsync({
          id: editingArenaId,
          payload: { ...draft, slug: slugDraft || undefined },
        });
        setBindArenaId(updated.id);
        setFeedback(`Arena "${updated.name}" salva com sucesso!`);
      } else {
        const created = await createArena.mutateAsync({
          ...draft,
          slug: slugDraft || undefined,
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
      } else {
        setPreviewEnemies((prev) =>
          prev.map((item, idx) => (idx === activePreviewSlot ? data.url : item)),
        );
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

  const selectedNpc = useMemo(() => {
    if (!selectedNpcKey) return null;
    const [sp, id] = selectedNpcKey.split(':');
    return npcs.find((n) => n.species === sp && n.id === id) ?? null;
  }, [npcs, selectedNpcKey]);

  const handleAssignSpriteToNpc = async (spriteUrl: string | null) => {
    if (!selectedNpc) {
      setFeedback('Selecione um NPC primeiro para atribuir o sprite.');
      return;
    }
    try {
      await updateNpcSprite.mutateAsync({
        species: selectedNpc.species as WorldSpeciesType,
        id: selectedNpc.id,
        combatSpriteUrl: spriteUrl,
      });
      if (spriteUrl) {
        setPreviewEnemies((prev) =>
          prev.map((item, idx) => (idx === activePreviewSlot ? spriteUrl : item)),
        );
      }
      setFeedback(`Sprite atualizado para "${selectedNpc.name}"!`);
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao atualizar sprite do NPC.');
    }
  };

  // ==================== TELA ÚNICA DE EDIÇÃO / CRIAÇÃO (SEM SCROLL) ====================
  if (viewMode === 'EDITOR') {
    const isLayeredPreview = draft.backdropUrl.toLowerCase().endsWith('.png');
    const resolvedPreviewFloor = resolveMediaUrl(draft.floorUrl) || resolveMediaUrl(ARENA_FLOOR_URL);
    const resolvedPreviewBackdrop =
      resolveMediaUrl(draft.backdropUrl) || resolveMediaUrl(ARENA_BACKDROP_URL);

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-obsidian/98 p-4 sm:p-6">
        <div className="mx-auto max-w-7xl space-y-4">
          {feedback && (
            <div className="rounded-xl border border-gold-antique/50 bg-gold-antique/10 px-4 py-2.5 text-sm text-gold-bright flex items-center justify-between gap-3">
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

          <Card variant="obsidian" className="p-4 sm:p-5 space-y-4">
          {/* Barra superior do Editor */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lead pb-3">
            <div className="flex items-center gap-3">
              <Button size="sm" variant="outline" onClick={() => setViewMode('LIST')}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar à Lista
              </Button>
              <div>
                <h2 className="font-serif text-base font-bold text-gold-bright">
                  {editingArenaId ? `Editar Arena: ${draft.name || '...'}` : 'Nova Arena Tática'}
                </h2>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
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

          {/* SPLIT HORIZONTAL: PREVIEW FIXO À ESQUERDA + CONTROLES À DIREITA (SEM SCROLL) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Esquerda: Preview 16:9 + Galeria de Fundos */}
            <div className="xl:col-span-7 space-y-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-gold-antique/40 bg-[#0B0A0D]">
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

                {/* Inimigos Preview (1 a 3 NPCs) */}
                {previewEnemies.map((spritePath, idx) => {
                  const total = previewEnemies.length;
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
                  const resolvedSprite = resolveMediaUrl(
                    spritePath ||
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
                          alt={`NPC Preview ${idx + 1}`}
                          className={`relative z-10 h-32 sm:h-36 w-auto ${
                            draft.enemyFlipX ? '-scale-x-100' : ''
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Galeria de Fundos + Upload */}
              <div className="space-y-2 rounded-xl border border-lead bg-charcoal/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-parchment-muted flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-gold-bright" />
                    Fundos em /uploads/arenas/ ({arenaAssets.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/50 bg-gold-antique/15 px-3 py-1 text-xs font-semibold text-gold-bright cursor-pointer hover:bg-gold-antique/25">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploadingFolder === 'arenas' ? 'Enviando...' : 'Subir Novo Fundo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => void handleUploadImage('arenas', e.target.files?.[0])}
                    />
                  </label>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {arenaAssets.map((asset) => {
                    const selected = draft.backdropUrl === asset.url;
                    return (
                      <button
                        key={asset.url}
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, backdropUrl: asset.url }))}
                        className={`shrink-0 rounded-lg border p-1 transition cursor-pointer ${
                          selected
                            ? 'border-gold-bright ring-2 ring-gold-bright/50'
                            : 'border-lead opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={resolveMediaUrl(asset.url)}
                          alt={asset.filename}
                          className="h-12 w-20 rounded object-cover"
                        />
                        <span className="mt-1 block max-w-[80px] truncate font-mono text-[10px] text-parchment-muted">
                          {asset.filename}
                        </span>
                      </button>
                    );
                  })}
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

              {/* NPCs na Arena (Preview multi-NPC) */}
              <div className="rounded-xl border border-lead bg-charcoal/40 p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-parchment-muted">
                    NPCs na Arena — Preview ({previewEnemies.length}/3)
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={previewEnemies.length >= 3}
                    onClick={() => {
                      const nextIdx = previewEnemies.length;
                      const defaultSprite =
                        spriteAssets[nextIdx % Math.max(1, spriteAssets.length)]?.url ?? null;
                      setPreviewEnemies((prev) => [...prev, defaultSprite]);
                      setActivePreviewSlot(nextIdx);
                    }}
                  >
                    <Plus className="h-3 w-3" />
                    Adicionar NPC
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {previewEnemies.map((_, idx) => (
                    <div
                      key={`slot-tab-${idx}`}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                        activePreviewSlot === idx
                          ? 'border-gold-bright bg-gold-antique/20 text-gold-bright'
                          : 'border-lead bg-charcoal text-parchment-muted'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePreviewSlot(idx)}
                        className="cursor-pointer"
                      >
                        NPC {idx + 1}
                      </button>
                      {previewEnemies.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewEnemies((prev) => prev.filter((__, i) => i !== idx));
                            setActivePreviewSlot((cur) => Math.max(0, Math.min(cur, previewEnemies.length - 2)));
                          }}
                          className="ml-1 text-red-400 hover:text-red-300 cursor-pointer"
                          title="Remover NPC da cena"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {spriteAssets.slice(0, 20).map((sp) => (
                    <button
                      key={sp.url}
                      type="button"
                      onClick={() =>
                        setPreviewEnemies((prev) =>
                          prev.map((item, idx) => (idx === activePreviewSlot ? sp.url : item)),
                        )
                      }
                      className={`shrink-0 rounded-lg border p-1 cursor-pointer ${
                        previewEnemies[activePreviewSlot] === sp.url
                          ? 'border-gold-bright bg-gold-antique/15'
                          : 'border-lead bg-charcoal/80'
                      }`}
                    >
                      <img
                        src={resolveMediaUrl(sp.url)}
                        alt={sp.filename}
                        onError={(e) => {
                          const btn = e.currentTarget.closest('button');
                          if (btn) btn.style.display = 'none';
                        }}
                        className="h-10 w-10 object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* BLOCO DE VÍNCULO & SPRITES 2.5D DOS NPCS (DENTRO DE CRIAR / EDITAR) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card variant="obsidian" className="p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-lead pb-3">
              <Link2 className="h-4 w-4 text-gold-bright" />
              <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                Vincular Arena a Bairro ou Etapa
              </h3>
            </div>

            {!editingArenaId && (
              <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Salve esta nova arena primeiro acima para poder vinculá-la a um Bairro ou Etapa de Missão.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-parchment-muted">Onde aplicar</span>
                <select
                  value={bindTargetType}
                  onChange={(e) => {
                    setBindTargetType(e.target.value as 'LOCATION' | 'MISSION_ACTION');
                    setBindTargetId('');
                  }}
                  className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
                >
                  <option value="LOCATION">Bairro (Padrão do Bairro)</option>
                  <option value="MISSION_ACTION">Etapa de Missão AFK</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-parchment-muted">Arena do Catálogo</span>
                <select
                  value={bindArenaId}
                  onChange={(e) => setBindArenaId(e.target.value)}
                  className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
                >
                  <option value="">Sem vínculo (usar padrão)</option>
                  {arenas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-parchment-muted">
                {bindTargetType === 'LOCATION' ? 'Selecione o Bairro' : 'Selecione a Etapa da Missão'}
              </span>
              <select
                value={bindTargetId}
                onChange={(e) => setBindTargetId(e.target.value)}
                className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
              >
                <option value="">-- Selecione --</option>
                {bindTargetType === 'LOCATION'
                  ? locationBindings.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} {loc.arenaId ? '✓' : ''}
                      </option>
                    ))
                  : missionActionBindings.map((act) => (
                      <option key={act.id} value={act.id}>
                        {act.DefinitionMissionIdle?.title || 'Missão'} → #{act.stepOrder} {act.name}{' '}
                        {act.arenaId ? '✓' : ''}
                      </option>
                    ))}
              </select>
            </label>

            <Button variant="gold" size="sm" onClick={handleBindTarget} disabled={bindArena.isPending}>
              <Check className="h-3.5 w-3.5" />
              Salvar Vínculo
            </Button>
          </Card>

          <Card variant="obsidian" className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-lead pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-gold-bright" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                  Sprites 2.5D dos NPCs ({spriteAssets.length} arquivos)
                </h3>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/50 bg-gold-antique/15 px-2.5 py-1 text-xs font-semibold text-gold-bright cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5" />
                {uploadingFolder === 'sprites' ? 'Enviando...' : 'Subir Sprite'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => void handleUploadImage('sprites', e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                value={npcSearch}
                onChange={(e) => setNpcSearch(e.target.value)}
                placeholder="Buscar personagem (ex.: Maicon, Cleber, Sargento)..."
                className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
              />
              <select
                value={selectedNpcKey}
                onChange={(e) => setSelectedNpcKey(e.target.value)}
                className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
              >
                <option value="">-- Escolha um NPC / Personagem --</option>
                {filteredNpcs.map((n) => (
                  <option key={`${n.species}:${n.id}`} value={`${n.species}:${n.id}`}>
                    [{n.species}] {n.name} {n.combatSpriteUrl ? '✓' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedNpc && (
              <div className="flex items-center gap-4 rounded-xl border border-gold-antique/35 bg-charcoal/60 p-3">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-lead bg-obsidian">
                  {selectedNpc.combatSpriteUrl ? (
                    <img
                      src={resolveMediaUrl(selectedNpc.combatSpriteUrl)}
                      alt={selectedNpc.name}
                      className="h-18 w-18 object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-parchment-muted text-center px-1">Sem sprite</span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="font-serif text-sm font-bold text-gold-bright truncate">
                    {selectedNpc.name}
                  </div>
                  <div className="font-mono text-[11px] text-parchment-muted truncate">
                    {selectedNpc.combatSpriteUrl || 'Nenhum sprite vinculado ainda'}
                  </div>
                  <div className="text-[11px] text-emerald-300">
                    Clique em qualquer bonequinho abaixo para salvar neste NPC e visualizar no Preview.
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 overflow-x-auto pb-2">
              {spriteAssets.map((sp) => {
                const active = selectedNpc?.combatSpriteUrl === sp.url;
                return (
                  <button
                    key={sp.url}
                    type="button"
                    onClick={() => void handleAssignSpriteToNpc(sp.url)}
                    className={`shrink-0 rounded-lg border bg-charcoal/80 p-1.5 transition cursor-pointer ${
                      active
                        ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                        : 'border-lead hover:border-gold-antique/60'
                    }`}
                    title={`Aplicar ${sp.filename} ao NPC selecionado`}
                  >
                    <img
                      src={resolveMediaUrl(sp.url)}
                      alt={sp.filename}
                      onError={(e) => {
                        const btn = e.currentTarget.closest('button');
                        if (btn) btn.style.display = 'none';
                      }}
                      className="h-16 w-16 object-contain mx-auto"
                    />
                    <span className="mt-1 block max-w-[72px] truncate font-mono text-[10px] text-parchment-muted">
                      {sp.filename}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
        </div>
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
