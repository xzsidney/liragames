import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, FileText, Flame, Moon, Sparkles, Sun, Trash2 } from 'lucide-react';
import type { VampireCharacterSummary } from '@/features/vampire/types/vampire';
import { cn } from '@/shared/lib/cn';
import { resolveMediaUrl } from '@/shared/lib/media';
import { Badge } from '@/shared/ui/Badge';
import { AnkhIcon } from '@/shared/ui/BrandLogo';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export interface VampireCharacterCardProps {
  character: VampireCharacterSummary;
  onAwaken: (character: VampireCharacterSummary) => void;
  onDeleteRequest: (character: VampireCharacterSummary) => void;
  isAwakening?: boolean;
}

export function VampireCharacterCard({
  character,
  onAwaken,
  onDeleteRequest,
  isAwakening = false,
}: VampireCharacterCardProps) {
  const [avatarError, setAvatarError] = useState(false);

  const avatarSrc = resolveMediaUrl(character.avatarUrl);
  const showAvatar = Boolean(avatarSrc) && !avatarError;

  const clanName = character.DefinitionClan?.name ?? 'Sem Clã';
  const predatorName = character.DefinitionPredator?.name ?? 'Indefinido';
  const xpAvailable = Math.max(
    0,
    (character.experienceTotal ?? 0) - (character.experienceSpent ?? 0),
  );

  const healthMax = Math.max(1, character.healthMax ?? 3);
  const healthDamage =
    (character.healthDamageSuperficial ?? 0) + (character.healthDamageAggravated ?? 0);
  const healthRemaining = Math.max(0, healthMax - healthDamage);

  const willpowerMax = Math.max(1, character.willpowerMax ?? 5);
  const willpowerDamage =
    (character.willpowerDamageSuperficial ?? 0) +
    (character.willpowerDamageAggravated ?? 0);
  const willpowerRemaining = Math.max(0, willpowerMax - willpowerDamage);

  const hunger = Math.min(5, Math.max(0, character.hunger ?? 1));
  const humanity = Math.min(10, Math.max(0, character.humanity ?? 7));

  return (
    <Card
      variant={character.isAwake ? 'accent' : 'default'}
      className="flex h-full flex-col justify-between overflow-hidden bg-charcoal/95 transition-all duration-200 hover:border-gold-antique/55"
    >
      {/* Topo com Retrato e Status */}
      <div>
        <div className="relative h-44 w-full overflow-hidden border-b border-lead bg-obsidian">
          {showAvatar ? (
            <img
              src={avatarSrc}
              alt={`Retrato de ${character.name}`}
              onError={() => setAvatarError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(138,3,3,0.28),#0D0D0F_75%)]">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-antique/40 bg-charcoal/90 shadow-[0_0_24px_rgba(201,168,76,0.2)]">
                <AnkhIcon className="h-8 w-8 text-gold-bright" />
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/25 to-transparent" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <Badge variant={character.isAwake ? 'active' : 'muted'} pulseDot={character.isAwake}>
              {character.isAwake ? (
                <>
                  <Moon className="h-3 w-3" />
                  Desperto na Noite
                </>
              ) : (
                <>
                  <Sun className="h-3 w-3" />
                  Em Torpor
                </>
              )}
            </Badge>

            <span className="rounded-full border border-gold-antique/45 bg-obsidian/90 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-gold-bright">
              {character.generation}ª Geração
            </span>
          </div>
        </div>

        {/* Identidade */}
        <div className="p-5 pb-4">
          <h2 className="font-decorative text-xl font-bold text-gold-bright truncate">
            {character.name}
          </h2>

          <p className="mt-1 font-serif text-xs uppercase tracking-wider text-red-300">
            {clanName} • <span className="text-parchment-muted">{predatorName}</span>
          </p>

          {character.concept && (
            <p className="mt-2 font-lore italic text-xs text-parchment-warm line-clamp-2">
              “{character.concept}”
            </p>
          )}

          {/* Despertar (Rouse Check) se estiver em Torpor */}
          {!character.isAwake && (
            <div className="mt-4">
              <Button
                variant="gold"
                size="sm"
                onClick={() => onAwaken(character)}
                disabled={isAwakening}
                className="w-full"
              >
                <Flame className="h-3.5 w-3.5" />
                {isAwakening ? 'Processando Rouse Check...' : 'Despertar (Rouse Check)'}
              </Button>
            </div>
          )}

          {/* Medidores Vitais V5 */}
          <div className="mt-4 space-y-3 rounded-xl border border-lead bg-obsidian/85 p-3.5">
            {/* Fome */}
            <div>
              <div className="flex items-center justify-between font-sans text-[11px] mb-1">
                <span className="uppercase tracking-wider text-red-300 font-semibold">Fome</span>
                <span className="text-parchment-muted">{hunger} / 5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={cn(
                      'h-2.5 rounded-sm border',
                      level <= hunger
                        ? 'border-red-400/70 bg-blood shadow-[0_0_8px_rgba(184,15,10,0.45)]'
                        : 'border-lead bg-charcoal',
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Humanidade */}
            <div>
              <div className="flex items-center justify-between font-sans text-[11px] mb-1">
                <span className="uppercase tracking-wider text-parchment font-semibold">
                  Humanidade
                </span>
                <span className="text-parchment-muted">{humanity} / 10</span>
              </div>
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: 10 }, (_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-2 rounded-sm border',
                      idx < humanity
                        ? 'border-parchment/80 bg-parchment/85'
                        : 'border-lead bg-charcoal',
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Vitalidade / FdV + XP / Recursos */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-lead/70 font-sans text-[11px]">
              <div className="text-parchment-muted">
                Vitalidade:{' '}
                <strong className="text-parchment">
                  {healthRemaining}/{healthMax}
                </strong>
              </div>
              <div className="text-parchment-muted text-right">
                Vontade:{' '}
                <strong className="text-parchment">
                  {willpowerRemaining}/{willpowerMax}
                </strong>
              </div>
              <div className="inline-flex items-center gap-1 text-gold-bright font-semibold">
                <Sparkles className="h-3 w-3 shrink-0" />
                {xpAvailable} XP Disp.
              </div>
              <div className="inline-flex items-center justify-end gap-1 text-emerald-300 font-semibold">
                <Coins className="h-3 w-3 shrink-0" />
                R$ {Number(character.money ?? 0).toLocaleString('pt-BR')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rodapé de Ações */}
      <div className="flex items-center gap-2 border-t border-lead/80 bg-obsidian/70 p-4">
        <Link
          to={`/personagem/${character.id}`}
          className={buttonVariants({ variant: 'blood', size: 'sm', className: 'flex-1' })}
        >
          Entrar no Hub →
        </Link>

        <Link
          to={`/personagem/${character.id}/ficha`}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <FileText className="h-3.5 w-3.5" />
          Ficha
        </Link>

        <button
          type="button"
          onClick={() => onDeleteRequest(character)}
          aria-label={`Excluir ${character.name}`}
          title={`Excluir ${character.name}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-lead bg-charcoal text-parchment-muted hover:border-red-500/70 hover:bg-blood-deep/60 hover:text-red-300 transition-colors cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
