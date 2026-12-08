import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Loader2,
  Lock,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { useCharacterDetailQuery } from '@/features/character/hooks/useCharacterGame';
import { ArenaView } from '@/features/combat/components/ArenaView';
import {
  useCombatSkillsQuery,
  useEquipCombatDeckMutation,
  useFinishCombatMutation,
  useStartCombatMutation,
  useUnlockCombatSkillMutation,
} from '@/features/combat/hooks/useCombat';
import type {
  CombatFinishRequest,
  CombatSkillDef,
  CombatStartResponse,
} from '@/features/combat/types/combatTypes';
import { GameShell } from '@/shared/layout/GameShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function CombatArsenalPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();

  const [banner, setBanner] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [trainingSession, setTrainingSession] = useState<CombatStartResponse | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const skillsQuery = useCombatSkillsQuery(characterId);
  const unlockMutation = useUnlockCombatSkillMutation(characterId);
  const equipMutation = useEquipCombatDeckMutation(characterId);
  const startCombatMutation = useStartCombatMutation();
  const finishCombatMutation = useFinishCombatMutation(characterId);

  const data = skillsQuery.data;
  const catalog = data?.catalog ?? [];
  const equippedDeck = data?.equippedDeck ?? [];
  const xpAvailable = data?.character.experienceAvailable ?? 0;

  const handleUnlock = async (skill: CombatSkillDef) => {
    setBanner(null);
    try {
      await unlockMutation.mutateAsync(skill.id);
      setBanner({
        variant: 'success',
        message: `Skill "${skill.name}" desbloqueada com sucesso!`,
      });
    } catch (err) {
      setBanner({
        variant: 'error',
        message: extractApiError(err, 'Não foi possível desbloquear esta skill.'),
      });
    }
  };

  const handleToggleEquip = async (skill: CombatSkillDef) => {
    setBanner(null);
    const currentIds = equippedDeck.map((s) => s.id);
    let nextIds: string[];

    if (skill.isEquipped) {
      if (currentIds.length <= 1) {
        setBanner({
          variant: 'error',
          message: 'Você precisa manter pelo menos 1 skill equipada no deck.',
        });
        return;
      }
      nextIds = currentIds.filter((id) => id !== skill.id);
    } else {
      if (currentIds.length >= 3) {
        setBanner({
          variant: 'error',
          message: 'O deck comporta no máximo 3 skills (além do Ataque Básico fixo). Desequipe uma antes de adicionar outra.',
        });
        return;
      }
      nextIds = [...currentIds, skill.id];
    }

    try {
      await equipMutation.mutateAsync(nextIds);
      setBanner({
        variant: 'success',
        message: 'Deck de combate atualizado.',
      });
    } catch (err) {
      setBanner({
        variant: 'error',
        message: extractApiError(err, 'Não foi possível atualizar o deck.'),
      });
    }
  };

  const handleStartTraining = async () => {
    setBanner(null);
    try {
      const session = await startCombatMutation.mutateAsync({
        characterId,
        contextType: 'TRAINING',
      });
      setTrainingSession(session);
    } catch (err) {
      setBanner({
        variant: 'error',
        message: extractApiError(err, 'Não foi possível iniciar o treino na Arena.'),
      });
    }
  };

  const handleFinishTraining = async (payload: CombatFinishRequest) => {
    try {
      await finishCombatMutation.mutateAsync(payload);
      setTrainingSession(null);
      setBanner({
        variant: payload.outcome === 'VICTORY' ? 'success' : 'info',
        message:
          payload.outcome === 'VICTORY'
            ? 'Vitória na Arena! Vitalidade, Força de Vontade e Fome atualizadas.'
            : 'Combate encerrado. Vitalidade, Força de Vontade e Fome atualizadas.',
      });
    } catch (err) {
      setBanner({
        variant: 'error',
        message: extractApiError(err, 'Erro ao salvar resultado do combate.'),
      });
    }
  };

  if (!characterId || characterQuery.isLoading || skillsQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Carregando Arsenal de Combate V5...
        </p>
      </div>
    );
  }

  if (characterQuery.isError || !characterQuery.data) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center px-4">
        <Card variant="blood" className="w-full max-w-md p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
          <h1 className="font-decorative text-xl font-bold text-gold-bright">
            Arsenal Indisponível
          </h1>
          <Link to="/vampire" className={buttonVariants({ variant: 'outline', size: 'md' })}>
            <ArrowLeft className="h-4 w-4" />
            Voltar à Cripta
          </Link>
        </Card>
      </div>
    );
  }

  if (trainingSession) {
    return (
      <GameShell
        characterId={characterId}
        activeTab="sheet"
        centralFrameScrollable={true}
        centralFrameMaxWidth="max-w-[1160px]"
      >
        <ArenaView
          embedded
          session={trainingSession}
          onFinishCombat={handleFinishTraining}
          onCancel={() => setTrainingSession(null)}
          isSavingResult={finishCombatMutation.isPending}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      characterId={characterId}
      activeTab="sheet"
    >
      <div className="w-full space-y-4">
        {/* Barra Superior Compacta */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-antique/30 bg-black/40 p-3.5 sm:p-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={`/personagem/${characterId}/ficha`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-parchment-muted hover:border-gold-antique/60 hover:text-gold-bright transition-colors"
              title="Voltar à Ficha"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-decorative text-lg sm:text-xl font-bold text-gold-bright flex items-center gap-2 leading-tight truncate">
                <Swords className="h-5 w-5 shrink-0 text-gold-antique" />
                <span>Arsenal de Combate &amp; Deck V5</span>
              </h1>
              <p className="font-sans text-[11px] text-parchment-muted truncate">
                Equipe até 3 skills além do Ataque Básico fixo (1 dano).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-gold-antique/40 bg-black/50 px-3 py-1.5 font-mono text-xs">
              <span className="text-[10px] uppercase tracking-wider text-parchment-muted">XP:</span>
              <strong className="font-bold text-gold-bright">{xpAvailable} XP</strong>
            </div>

            <Button
              variant="gold"
              size="sm"
              onClick={handleStartTraining}
              disabled={startCombatMutation.isPending || equippedDeck.length === 0}
            >
              {startCombatMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Swords className="h-3.5 w-3.5" />
              )}
              <span>Testar Deck na Arena 2.5D</span>
            </Button>
          </div>
        </header>

        {banner && (
          <AlertBanner variant={banner.variant}>{banner.message}</AlertBanner>
        )}

        {/* Active Deck (1 Fixo + 3 Slots) */}
        <Card variant="accent" className="p-3.5 sm:p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xs sm:text-sm uppercase tracking-[0.16em] text-gold-bright font-bold">
              Deck da Arena: Ataque Básico + {equippedDeck.length}/3 Skills
            </h2>
            <span className="text-[11px] text-parchment-muted">
              Se não escolher antes da missão, usa o último deck salvo
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Slot 0 Fixo */}
            <div className="flex flex-col justify-between rounded-lg border border-white/25 bg-obsidian/70 p-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-sm font-bold text-parchment">
                    Fixo. Ataque Básico
                  </span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-parchment">
                    Dano 1
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-parchment-muted">
                  Força + Briga · Sem custo ou recarga
                </p>
              </div>
              <span className="mt-2 self-end text-[10px] font-mono text-emerald-300">
                Sempre ativo
              </span>
            </div>

            {[0, 1, 2].map((idx) => {
              const skill = equippedDeck[idx];
              if (!skill) {
                return (
                  <div
                    key={idx}
                    className="flex h-24 items-center justify-center rounded-lg border border-dashed border-white/15 bg-black/30 text-xs text-parchment-muted"
                  >
                    Slot {idx + 1} Vazio
                  </div>
                );
              }
              return (
                <div
                  key={skill.id}
                  className="flex flex-col justify-between rounded-lg border border-gold-antique/50 bg-obsidian p-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-sm font-bold text-gold-bright">
                        {idx + 1}. {skill.name}
                      </span>
                      <span className="rounded bg-gold-antique/20 px-1.5 py-0.5 font-mono text-[10px] text-gold-bright">
                        {skill.disciplineSlug || 'Básica'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-parchment-muted line-clamp-2">
                      {skill.attributeSlug} + {skill.skillSlug}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={equipMutation.isPending}
                    onClick={() => handleToggleEquip(skill)}
                    className="mt-2 self-end text-[11px] text-red-300 hover:text-red-200 underline"
                  >
                    Desequipar
                  </button>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Full Catalog */}
        <div className="space-y-3">
          <h2 className="font-serif text-sm uppercase tracking-[0.18em] text-parchment-warm font-bold">
            Catálogo de Skills V5 ({catalog.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {catalog.map((skill) => (
              <Card
                key={skill.id}
                variant={skill.isEquipped ? 'accent' : 'default'}
                className="flex flex-col justify-between p-4 space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-base font-bold text-parchment">
                        {skill.name}
                      </h3>
                      <span className="text-[11px] font-mono text-gold-antique">
                        {skill.disciplineSlug
                          ? `${skill.disciplineSlug} Nv.${skill.minDisciplineLevel}`
                          : 'Técnica Básica'}
                      </span>
                    </div>

                    {skill.isEquipped ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-900/50 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <Check className="h-3 w-3" />
                        Slot {skill.slotOrder}
                      </span>
                    ) : skill.isUnlocked ? (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-parchment-muted">
                        Comprada
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                        {skill.unlockCostXp} XP
                      </span>
                    )}
                  </div>

                  <p className="font-lore text-xs text-parchment-warm leading-relaxed">
                    {skill.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-parchment-muted">
                    <span className="rounded bg-black/50 px-1.5 py-0.5 border border-white/10">
                      Parada: {skill.attributeSlug} + {skill.skillSlug}
                    </span>
                    <span className="rounded bg-black/50 px-1.5 py-0.5 border border-white/10">
                      {skill.rouseCost > 0 ? `Rouse ${skill.rouseCost}` : 'Sem Rouse'}
                    </span>
                    <span className="rounded bg-black/50 px-1.5 py-0.5 border border-white/10">
                      Recarga: {skill.cooldownTurns}t
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  {skill.isUnlocked ? (
                    <Button
                      variant={skill.isEquipped ? 'outline' : 'gold'}
                      size="sm"
                      className="w-full"
                      disabled={equipMutation.isPending}
                      onClick={() => handleToggleEquip(skill)}
                    >
                      {skill.isEquipped ? 'Remover do Deck' : 'Equipar no Deck'}
                    </Button>
                  ) : skill.meetsRequirements ? (
                    <Button
                      variant="gold"
                      size="sm"
                      className="w-full"
                      disabled={!skill.canAffordXp || unlockMutation.isPending}
                      onClick={() => handleUnlock(skill)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {skill.canAffordXp
                          ? `Comprar por ${skill.unlockCostXp} XP`
                          : `XP Insuficiente (${skill.unlockCostXp} XP)`}
                      </span>
                    </Button>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[11px] text-red-300/90">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>{skill.missingReason}</span>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
