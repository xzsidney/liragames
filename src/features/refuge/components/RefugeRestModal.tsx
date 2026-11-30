import { CheckCircle2, Dices, Flame, Loader2, Moon, Sparkles } from 'lucide-react';
import type {
  AwakenNewNightResponse,
  CharacterDetail,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface RefugeRestModalProps {
  open: boolean;
  onClose: () => void;
  character: CharacterDetail;
  nightStatus?: NightStatusResponse | null;
  isAwayFromHaven: boolean;
  isPending: boolean;
  lastResult: AwakenNewNightResponse | null;
  errorMessage: string | null;
  onConfirmAwaken: () => void;
}

export function RefugeRestModal({
  open,
  onClose,
  character,
  nightStatus,
  isAwayFromHaven,
  isPending,
  lastResult,
  errorMessage,
  onConfirmAwaken,
}: RefugeRestModalProps) {
  const willpowerDamage = character.willpowerDamageSuperficial ?? 0;

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title="Descansar & Despertar na Nova Noite"
      description="Ciclo Noturno de Nocturna (20:00 – 06:00) • Regra Oficial V5"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onClose} disabled={isPending}>
            Fechar
          </Button>
          <Button
            variant="blood"
            size="md"
            onClick={onConfirmAwaken}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Rolando Rouse Check...
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                Iniciar Nova Noite (Rouse Check)
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}

        {/* Resumo do ciclo atual */}
        <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-lead bg-obsidian/90 p-3.5 text-center">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Relógio Atual
            </span>
            <strong className="mt-0.5 block font-mono text-base text-gold-bright">
              {nightStatus?.currentHourFormatted ?? '20:00'}
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Fome Atual
            </span>
            <strong className="mt-0.5 block font-mono text-base text-red-300">
              {character.hunger} / 5
            </strong>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
              Vontade Dano
            </span>
            <strong className="mt-0.5 block font-mono text-base text-parchment">
              {willpowerDamage} sup.
            </strong>
          </div>
        </div>

        <div className="rounded-xl border border-gold-antique/30 bg-obsidian/70 p-4 space-y-2">
          <p className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
            O que acontece ao descansar até a próxima noite?
          </p>
          <ul className="space-y-1.5 font-sans text-xs text-parchment-warm leading-relaxed">
            <li>• Rola um <strong>Rouse Check (1d10)</strong>: resultado 6+ mantém sua Fome estável; 1–5 aumenta +1 Fome (até 5).</li>
            <li>• Recupera <strong>1 ponto</strong> de Dano Superficial em Força de Vontade.</li>
            <li>• Reinicia o relógio noturno para <strong>20:00</strong> em segurança no Refúgio.</li>
          </ul>
        </div>

        {isAwayFromHaven && (
          <AlertBanner variant="info">
            Você está fora do bairro do seu Refúgio. Ao concluir o descanso da noite, seu
            Membro retoma o ciclo noturno abrigado às 20:00.
          </AlertBanner>
        )}

        {/* Resultado do último Rouse Check executado */}
        {lastResult && (
          <div
            className={
              lastResult.rouseSuccess
                ? 'rounded-xl border border-emerald-500/50 bg-emerald-950/40 p-4 space-y-2'
                : 'rounded-xl border border-red-500/55 bg-blood-deep/55 p-4 space-y-2'
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-serif text-sm font-bold text-parchment">
                {lastResult.rouseSuccess ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Flame className="h-4 w-4 text-red-400" />
                )}
                <span>
                  {lastResult.rouseSuccess
                    ? 'Rouse Check Bem-Sucedido!'
                    : 'A Besta Despertou Faminta'}
                </span>
              </div>

              <Badge variant={lastResult.rouseSuccess ? 'emerald' : 'blood'}>
                <Dices className="h-3 w-3" />
                1d10 = {lastResult.diceRoll}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Badge variant={lastResult.hungerIncreased ? 'blood' : 'muted'}>
                {lastResult.hungerIncreased
                  ? `Fome +1 (Atual: ${lastResult.character.hunger}/5)`
                  : `Fome estável (${lastResult.character.hunger}/5)`}
              </Badge>
              {lastResult.willpowerHealed > 0 && (
                <Badge variant="gold">
                  <Sparkles className="h-3 w-3" />+{lastResult.willpowerHealed} Vontade
                  Recuperada
                </Badge>
              )}
              <Badge variant="muted">Ciclo resetado: 20:00</Badge>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
