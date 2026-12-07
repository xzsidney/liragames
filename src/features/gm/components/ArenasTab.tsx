import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ImagePlus,
  Layers,
  Link2,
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
  isActive: true,
};

export function ArenasTab() {
  const arenasQuery = useGmArenasQuery();
  const assetsQuery = useGmArenaAssetsQuery();
  const populationQuery = usePopulationListQuery();

  const createArena = useCreateGmArenaMutation();
  const updateArena = useUpdateGmArenaMutation();
  const deleteArena = useDeleteGmArenaMutation();
  const bindArena = useBindGmArenaMutation();
  const updateNpcSprite = useUpdateNpcCombatSpriteMutation();

  const [selectedArenaId, setSelectedArenaId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<DefinitionArenaItem, 'id' | 'slug'>>(DEFAULT_ARENA_DRAFT);
  const [slugDraft, setSlugDraft] = useState('');
  const [previewEnemySprite, setPreviewEnemySprite] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadingFolder, setUploadingFolder] = useState<'arenas' | 'sprites' | null>(null);

  // Filtros de vínculo & NPCs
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

  useEffect(() => {
    if (!selectedArenaId && arenas.length > 0) {
      const first = arenas[0];
      setSelectedArenaId(first.id);
      setSlugDraft(first.slug);
      setDraft({
        name: first.name,
        description: first.description ?? '',
        backdropUrl: first.backdropUrl,
        floorUrl: first.floorUrl ?? null,
        backdropTranslateY: Number(first.backdropTranslateY ?? -25),
        floorTranslateY: Number(first.floorTranslateY ?? 1),
        playerLeftPct: Number(first.playerLeftPct ?? 28),
        playerBottomPct: Number(first.playerBottomPct ?? 26),
        playerScale: Number(first.playerScale ?? 1.42),
        enemyLeftPct: Number(first.enemyLeftPct ?? 72),
        enemyBottomPct: Number(first.enemyBottomPct ?? 28),
        enemyScale: Number(first.enemyScale ?? 1.32),
        isActive: first.isActive,
      });
      setBindArenaId(first.id);
    }
  }, [arenas, selectedArenaId]);

  const handleSelectArena = (arena: DefinitionArenaItem) => {
    setSelectedArenaId(arena.id);
    setSlugDraft(arena.slug);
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
      isActive: arena.isActive,
    });
    setFeedback(null);
  };

  const handleNewArena = () => {
    setSelectedArenaId('__NEW__');
    setSlugDraft('');
    setDraft({ ...DEFAULT_ARENA_DRAFT, name: 'Nova Arena Tática' });
    setFeedback(null);
  };

  const handleSaveArena = async () => {
    if (!draft.name.trim() || !draft.backdropUrl.trim()) {
      setFeedback('Informe o nome e o caminho do fundo da Arena.');
      return;
    }

    try {
      if (selectedArenaId && selectedArenaId !== '__NEW__') {
        const updated = await updateArena.mutateAsync({
          id: selectedArenaId,
          payload: { ...draft, slug: slugDraft || undefined },
        });
        setFeedback(`Arena "${updated.name}" atualizada com sucesso!`);
      } else {
        const created = await createArena.mutateAsync({
          ...draft,
          slug: slugDraft || undefined,
        });
        setSelectedArenaId(created.id);
        setSlugDraft(created.slug);
        setFeedback(`Arena "${created.name}" criada com sucesso!`);
      }
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao salvar arena.');
    }
  };

  const handleDeleteArena = async () => {
    if (!selectedArenaId || selectedArenaId === '__NEW__') return;
    try {
      await deleteArena.mutateAsync(selectedArenaId);
      setSelectedArenaId(null);
      setFeedback('Arena removida.');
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
        setPreviewEnemySprite(data.url);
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
      .slice(0, 60);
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
      setPreviewEnemySprite(spriteUrl);
      setFeedback(`Sprite atualizado para "${selectedNpc.name}"!`);
    } catch (err: any) {
      setFeedback(err?.response?.data?.error || 'Erro ao atualizar sprite do NPC.');
    }
  };

  const isLayeredPreview = draft.backdropUrl.toLowerCase().endsWith('.png');
  const resolvedPreviewFloor = resolveMediaUrl(draft.floorUrl) || resolveMediaUrl(ARENA_FLOOR_URL);
  const resolvedPreviewBackdrop = resolveMediaUrl(draft.backdropUrl) || resolveMediaUrl(ARENA_BACKDROP_URL);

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

      {/* BLOCO 1: CATÁLOGO + EDITOR VISUAL COM PREVIEW */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Lista de Arenas */}
        <Card variant="obsidian" className="xl:col-span-4 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-lead pb-3">
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4 text-gold-bright" />
              <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
                Catálogo de Arenas ({arenas.length})
              </h2>
            </div>
            <Button size="sm" variant="gold" onClick={handleNewArena}>
              <Plus className="h-3.5 w-3.5" />
              Nova
            </Button>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {arenas.map((arena) => {
              const active = selectedArenaId === arena.id;
              return (
                <button
                  key={arena.id}
                  type="button"
                  onClick={() => handleSelectArena(arena)}
                  className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                    active
                      ? 'border-gold-bright bg-gold-antique/15'
                      : 'border-lead bg-charcoal/70 hover:border-gold-antique/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-sm font-bold text-parchment truncate">
                      {arena.name}
                    </span>
                    <Badge variant={arena.isActive ? 'emerald' : 'muted'}>
                      {arena.isActive ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-parchment-muted truncate">
                    {arena.backdropUrl}
                  </p>
                </button>
              );
            })}
            {arenas.length === 0 && (
              <p className="text-xs text-parchment-muted py-4 text-center">
                Nenhuma arena cadastrada ainda. Clique em "Nova" para criar.
              </p>
            )}
          </div>
        </Card>

        {/* Editor Visual + Preview ao Vivo */}
        <Card variant="obsidian" className="xl:col-span-8 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lead pb-3">
            <div>
              <h2 className="font-serif text-base font-bold text-gold-bright">
                {selectedArenaId === '__NEW__' ? 'Criar Nova Arena' : `Editar Arena: ${draft.name || '...'}`}
              </h2>
              <p className="text-xs text-parchment-muted">
                Ajuste o fundo e a posição exata dos bonequinhos sobre o chão no preview abaixo.
              </p>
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
                  }))
                }
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar Padrão
              </Button>
              {selectedArenaId && selectedArenaId !== '__NEW__' && (
                <Button size="sm" variant="blood" onClick={handleDeleteArena}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir
                </Button>
              )}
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

          {/* PREVIEW 16:9 AO VIVO */}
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
              style={{ transform: `translateY(${draft.backdropTranslateY}%)` }}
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
                  className="relative z-10 h-32 sm:h-36 w-auto"
                />
              </div>
            </div>

            {/* Inimigo Preview */}
            <div
              style={{
                left: `${draft.enemyLeftPct}%`,
                bottom: `${draft.enemyBottomPct}%`,
                transform: 'translate(-50%, 0)',
              }}
              className="absolute z-20 flex flex-col items-center"
            >
              <div
                style={{
                  transform: `scale(${draft.enemyScale})`,
                  transformOrigin: 'bottom center',
                }}
                className="relative flex items-center justify-center"
              >
                <div className="pointer-events-none absolute -bottom-1.5 h-4 w-24 rounded-[50%] bg-black/80 blur-[3px]" />
                <Sprite25D
                  src={previewEnemySprite || spriteAssets[0]?.url || getClanSpriteUrl('Gangrel')}
                  fallbackSrc={getClanSpriteUrl('Gangrel')}
                  alt="Inimigo Preview"
                  className="relative z-10 h-32 sm:h-36 w-auto -scale-x-100"
                />
              </div>
            </div>
          </div>

          {/* CAMPOS DE TEXTO + GALERIA DE FUNDOS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-parchment-muted">Nome da Arena</span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
                placeholder="Ex.: Beco da Balança — Campo Limpo"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-parchment-muted">Slug (único)</span>
              <input
                type="text"
                value={slugDraft}
                onChange={(e) => setSlugDraft(e.target.value)}
                className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm font-mono text-parchment"
                placeholder="gerado-automaticamente"
              />
            </label>
          </div>

          {/* Galeria de Fundos da Hostinger + Upload */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-parchment-muted flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-gold-bright" />
                Fundos disponíveis em /uploads/arenas/ ({arenaAssets.length})
              </span>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/50 bg-gold-antique/15 px-3 py-1.5 text-xs font-semibold text-gold-bright cursor-pointer hover:bg-gold-antique/25">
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
            <div className="flex gap-2 overflow-x-auto pb-2">
              {arenaAssets.map((asset) => {
                const selected = draft.backdropUrl === asset.url;
                return (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, backdropUrl: asset.url }))}
                    className={`shrink-0 rounded-lg border p-1 transition cursor-pointer ${
                      selected ? 'border-gold-bright ring-2 ring-gold-bright/50' : 'border-lead opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveMediaUrl(asset.url)}
                      alt={asset.filename}
                      className="h-14 w-24 rounded object-cover"
                    />
                    <span className="mt-1 block max-w-[96px] truncate font-mono text-[10px] text-parchment-muted">
                      {asset.filename}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SLIDERS DE POSIÇÃO & ESCALA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-lead bg-charcoal/50 p-3 text-xs">
            <label className="space-y-1">
              <span className="flex justify-between">
                <span>Fundo Y (%)</span>
                <strong className="text-gold-bright">{draft.backdropTranslateY}%</strong>
              </span>
              <input
                type="range"
                min={-60}
                max={40}
                step={1}
                value={draft.backdropTranslateY}
                onChange={(e) => setDraft((p) => ({ ...p, backdropTranslateY: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between">
                <span>Jogador Altura (%)</span>
                <strong className="text-gold-bright">{draft.playerBottomPct}%</strong>
              </span>
              <input
                type="range"
                min={0}
                max={65}
                step={1}
                value={draft.playerBottomPct}
                onChange={(e) => setDraft((p) => ({ ...p, playerBottomPct: Number(e.target.value) }))}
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
                onChange={(e) => setDraft((p) => ({ ...p, playerScale: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between">
                <span>Inimigo Altura (%)</span>
                <strong className="text-gold-bright">{draft.enemyBottomPct}%</strong>
              </span>
              <input
                type="range"
                min={0}
                max={65}
                step={1}
                value={draft.enemyBottomPct}
                onChange={(e) => setDraft((p) => ({ ...p, enemyBottomPct: Number(e.target.value) }))}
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
                onChange={(e) => setDraft((p) => ({ ...p, enemyScale: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between">
                <span>Jogador Esq. (%)</span>
                <strong className="text-gold-bright">{draft.playerLeftPct}%</strong>
              </span>
              <input
                type="range"
                min={10}
                max={48}
                step={1}
                value={draft.playerLeftPct}
                onChange={(e) => setDraft((p) => ({ ...p, playerLeftPct: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between">
                <span>Inimigo Dir. (%)</span>
                <strong className="text-gold-bright">{draft.enemyLeftPct}%</strong>
              </span>
              <input
                type="range"
                min={52}
                max={90}
                step={1}
                value={draft.enemyLeftPct}
                onChange={(e) => setDraft((p) => ({ ...p, enemyLeftPct: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
          </div>
        </Card>
      </div>

      {/* BLOCO 2: VINCULAR ARENA A BAIRRO / ETAPA + SPRITES DE NPCS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Vincular Arena */}
        <Card variant="obsidian" className="p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-lead pb-3">
            <Link2 className="h-4 w-4 text-gold-bright" />
            <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-gold-bright">
              Vincular Arena a Bairro ou Etapa de Missão
            </h3>
          </div>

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

        {/* Sprites dos NPCs */}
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
              placeholder="Buscar NPC (ex.: Maicon, Cleber, Sargento)..."
              className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
            />
            <select
              value={selectedNpcKey}
              onChange={(e) => {
                setSelectedNpcKey(e.target.value);
                const [sp, id] = e.target.value.split(':');
                const found = npcs.find((n) => n.species === sp && n.id === id);
                if (found?.combatSpriteUrl) {
                  setPreviewEnemySprite(found.combatSpriteUrl);
                }
              }}
              className="w-full rounded-lg border border-lead bg-charcoal px-3 py-2 text-sm text-parchment"
            >
              <option value="">-- Escolha um NPC --</option>
              {filteredNpcs.map((n) => (
                <option key={`${n.species}:${n.id}`} value={`${n.species}:${n.id}`}>
                  [{n.species}] {n.name} {n.combatSpriteUrl ? '✓' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {spriteAssets.map((sp) => {
              const active = selectedNpc?.combatSpriteUrl === sp.url;
              return (
                <button
                  key={sp.url}
                  type="button"
                  onClick={() => void handleAssignSpriteToNpc(sp.url)}
                  className={`shrink-0 rounded-lg border bg-charcoal/80 p-1.5 transition cursor-pointer ${
                    active ? 'border-emerald-400 ring-2 ring-emerald-400/40' : 'border-lead hover:border-gold-antique/60'
                  }`}
                  title={`Aplicar ${sp.filename} ao NPC selecionado`}
                >
                  <img
                    src={resolveMediaUrl(sp.url)}
                    alt={sp.filename}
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
  );
}
