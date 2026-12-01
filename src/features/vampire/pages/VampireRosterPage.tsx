import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Play, Plus, RefreshCw, Search, Skull } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useAwakenVampireMutation,
  useDeleteVampireMutation,
  useMyVampiresQuery,
} from '@/features/vampire/api/vampireApi';
import { VampireCharacterCard } from '@/features/vampire/components/VampireCharacterCard';
import type { VampireCharacterSummary } from '@/features/vampire/types/vampire';
import { AppShell } from '@/shared/layout/AppShell';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';
import { useAuthStore } from '@/stores/authStore';

export default function VampireRosterPage() {
  const user = useAuthStore((state) => state.user);
  const isNarratorOrAdmin = user?.role === 'MESTRE' || user?.role === 'ADMIN';
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VampireCharacterSummary | null>(null);
  const [awakeningId, setAwakeningId] = useState<string | null>(null);

  const {
    data: characters = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useMyVampiresQuery();

  const awakenMutation = useAwakenVampireMutation();
  const deleteMutation = useDeleteVampireMutation();

  const filteredCharacters = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter((char) => {
      const clan = char.DefinitionClan?.name?.toLowerCase() ?? '';
      const concept = char.concept?.toLowerCase() ?? '';
      return (
        char.name.toLowerCase().includes(q) ||
        clan.includes(q) ||
        concept.includes(q)
      );
    });
  }, [characters, searchTerm]);

  const handleAwaken = (character: VampireCharacterSummary) => {
    setFeedback(null);
    setAwakeningId(character.id);
    awakenMutation.mutate(character.id, {
      onSuccess: (res) => {
        setFeedback({
          variant: 'success',
          message: `${character.name}: ${res.message}`,
        });
      },
      onError: (err) => {
        setFeedback({
          variant: 'error',
          message: extractApiError(err, 'Não foi possível despertar este vampiro.'),
        });
      },
      onSettled: () => {
        setAwakeningId(null);
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetName = deleteTarget.name;
    setFeedback(null);

    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        setFeedback({
          variant: 'success',
          message: `Ficha de ${targetName} foi removida da Cripta de Nocturna.`,
        });
      },
      onError: (err) => {
        setDeleteTarget(null);
        setFeedback({
          variant: 'error',
          message: extractApiError(err, 'Erro ao excluir personagem.'),
        });
      },
    });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Cabeçalho da Cripta */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-lead pb-7">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <Badge variant="blood">Vampiro: A Máscara V5</Badge>
              <Badge variant="gold">
                {characters.length}{' '}
                {characters.length === 1 ? 'Membro' : 'Membros'}
              </Badge>
            </div>
            <h1 className="font-decorative text-2xl sm:text-4xl font-bold text-gold-bright">
              Meus Vampiros em Nocturna
            </h1>
            <p className="mt-2 font-lore text-sm sm:text-base text-parchment-warm max-w-2xl">
              Gerencie suas fichas, execute o Rouse Check para despertar na noite e entre no Hub de
              cada Membro.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="md"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>

            {isNarratorOrAdmin || characters.length === 0 ? (
              <Link
                to="/vampire/criar"
                className={buttonVariants({ variant: 'blood', size: 'md' })}
              >
                <Plus className="h-4 w-4" />
                Criar Novo Vampiro
              </Link>
            ) : (
              <Link
                to="/jogar"
                className={buttonVariants({ variant: 'gold', size: 'md' })}
              >
                <Play className="h-4 w-4" />
                Ir para Meu Personagem
              </Link>
            )}
          </div>
        </div>

        {!isNarratorOrAdmin && characters.length >= 1 && (
          <AlertBanner variant="info" title="Regra de 1 personagem ativo por conta">
            Cada jogador pode manter apenas 1 personagem ativo em Nocturna. Para criar um novo
            neófito, exclua o personagem atual na Ficha antes de iniciar outro Abraço.
          </AlertBanner>
        )}

        {/* Feedback de Ações (Despertar / Exclusão) */}
        {feedback && (
          <AlertBanner
            variant={feedback.variant}
            onDismiss={() => setFeedback(null)}
          >
            {feedback.message}
          </AlertBanner>
        )}

        {/* Busca rápida quando há personagens */}
        {characters.length > 0 && (
          <div className="max-w-md">
            <Input
              type="search"
              placeholder="Filtrar por nome, clã ou conceito..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              aria-label="Filtrar vampiros"
            />
          </div>
        )}

        {/* Estados: Carregamento / Erro / Vazio / Lista */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="overflow-hidden p-5 space-y-4 animate-pulse">
                <div className="h-40 rounded-xl bg-surface" />
                <div className="h-6 w-2/3 rounded bg-surface" />
                <div className="h-4 w-1/2 rounded bg-surface" />
                <div className="h-24 rounded-xl bg-surface" />
              </Card>
            ))}
          </div>
        ) : isError ? (
          <Card variant="blood" className="p-8 text-center max-w-xl mx-auto">
            <h2 className="font-serif text-lg font-bold text-red-200">
              Erro ao Carregar sua Cripta
            </h2>
            <p className="mt-2 font-lore text-sm text-parchment-warm">
              {extractApiError(error, 'Não foi possível buscar seus personagens no servidor.')}
            </p>
            <div className="mt-5">
              <Button variant="gold" size="md" onClick={() => void refetch()}>
                Tentar Novamente
              </Button>
            </div>
          </Card>
        ) : characters.length === 0 ? (
          <Card variant="accent" className="p-10 sm:p-14 text-center max-w-2xl mx-auto">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-blood/60 bg-obsidian text-red-400 shadow-[0_0_24px_rgba(138,3,3,0.3)]">
              <Skull className="h-7 w-7" />
            </div>
            <h2 className="font-decorative text-2xl font-bold text-gold-bright">
              Sua Cripta Ainda Está Vazia
            </h2>
            <p className="mt-3 font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
              Você ainda não possui nenhum Membro desperto em Nocturna. Inicie a criação Lore-First
              para escolher seu Clã, Senhor, Predador e mergulhar na crônica.
            </p>
            <div className="mt-7 flex justify-center">
              <Link
                to="/vampire/criar"
                className={buttonVariants({ variant: 'blood', size: 'lg' })}
              >
                <Plus className="h-4 w-4" />
                Criar Meu Primeiro Vampiro
              </Link>
            </div>
          </Card>
        ) : filteredCharacters.length === 0 ? (
          <Card variant="default" className="p-8 text-center max-w-lg mx-auto">
            <p className="font-lore text-sm text-parchment-warm">
              Nenhum vampiro encontrado para “{searchTerm}”.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchTerm('')}
              className="mt-4"
            >
              Limpar Filtro
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredCharacters.map((char) => (
              <VampireCharacterCard
                key={char.id}
                character={char}
                onAwaken={handleAwaken}
                onDeleteRequest={setDeleteTarget}
                isAwakening={awakeningId === char.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null);
        }}
        title="Morte Final da Ficha"
        description="Esta ação é irreversível no servidor de Nocturna."
        footer={
          <>
            <Button
              variant="outline"
              size="md"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="blood"
              size="md"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Excluindo...
                </>
              ) : (
                'Confirmar Exclusão'
              )}
            </Button>
          </>
        }
      >
        <p className="font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
          Você está prestes a excluir permanentemente{' '}
          <strong className="text-gold-bright">{deleteTarget?.name}</strong> (
          {deleteTarget?.DefinitionClan?.name ?? 'Sem Clã'}), incluindo atributos, inventário,
          refúgio e histórico em Nocturna. Deseja prosseguir?
        </p>
      </Modal>
    </AppShell>
  );
}
