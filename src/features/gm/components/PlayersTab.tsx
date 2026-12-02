import { useMemo, useState } from 'react';
import { Compass, Eye, Loader2, MapPin, Shield, UserCheck } from 'lucide-react';
import {
  useGmPlayersQuery,
  useGrantPlayerLocationMutation,
} from '@/features/gm/api/gmApi';
import type { CompendiumLocation, WorldSpeciesType } from '@/features/gm/types/gmTypes';
import {
  buildLocationHierarchy,
  formatCurrencyBRL,
} from '@/features/gm/utils/gmHelpers';
import { extractApiError } from '@/features/auth/api/authApi';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export interface PlayersTabProps {
  locations: CompendiumLocation[];
  onSelectEntity: (species: WorldSpeciesType, id: string) => void;
}

export function PlayersTab({ locations, onSelectEntity }: PlayersTabProps) {
  const playersQuery = useGmPlayersQuery();
  const grantMutation = useGrantPlayerLocationMutation();
  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);

  const [selectedLocByPlayer, setSelectedLocByPlayer] = useState<Record<string, string>>({});
  const [selectedStatusByPlayer, setSelectedStatusByPlayer] = useState<
    Record<string, 'DISCOVERED' | 'RUMOR'>
  >({});
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  if (playersQuery.isLoading) {
    return (
      <Card className="p-8 flex items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
        <span className="gm-readable font-lore text-parchment-warm">
          Carregando personagens dos jogadores...
        </span>
      </Card>
    );
  }

  const players = playersQuery.data ?? [];

  const handleGrant = (characterId: string) => {
    const locId = selectedLocByPlayer[characterId] || hierarchy.districts[0]?.id;
    const status = selectedStatusByPlayer[characterId] || 'DISCOVERED';
    if (!locId) return;

    setFeedback(null);
    grantMutation.mutate(
      { characterId, locationId: locId, status },
      {
        onSuccess: (res: any) => {
          setFeedback({
            variant: 'success',
            message: res?.message || 'Distrito concedido com sucesso!',
          });
        },
        onError: (err) => {
          setFeedback({
            variant: 'error',
            message: extractApiError(err, 'Erro ao liberar distrito para o jogador.'),
          });
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <Card variant="gold" className="p-5">
        <h2 className="font-decorative text-xl font-bold text-gold-bright">
          Monitor de Jogadores ({players.length})
        </h2>
        <p className="mt-1 gm-readable text-sm text-parchment-warm">
          Acompanhe todos os personagens não-NPC, abra a ficha completa para ajustes e libere
          setores ou rumores no Radar de Nocturna.
        </p>
      </Card>

      {feedback && (
        <AlertBanner variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      {players.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="gm-readable text-parchment-warm">
            Nenhum personagem de jogador (<code>isNpc: false</code>) cadastrado ainda.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {players.map((player) => {
            const knownLocations = player.CharacterKnownLocations ?? [];
            const chosenLoc =
              selectedLocByPlayer[player.id] ?? hierarchy.districts[0]?.id ?? '';
            const chosenStatus = selectedStatusByPlayer[player.id] ?? 'DISCOVERED';

            return (
              <Card key={player.id} variant="gold" className="p-6 space-y-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="blood">
                        {player.DefinitionClan?.name ?? 'Sem Clã'} • {player.generation}ª Geração
                      </Badge>
                      <Badge variant="gold">
                        <UserCheck className="h-3 w-3" />
                        Jogador: {player.User?.name ?? 'Desconhecido'} ({player.User?.email ?? '—'})
                      </Badge>
                    </div>
                    <h3 className="font-decorative text-xl font-bold text-gold-bright">
                      {player.name}
                    </h3>
                    <p className="gm-readable text-sm text-parchment-warm">
                      {player.concept || 'Sem conceito'} • Posição atual:{' '}
                      <strong>{hierarchy.getDistrictLabel(player.currentLocationId)}</strong>
                    </p>
                  </div>

                  <Button
                    variant="gold"
                    size="md"
                    onClick={() => onSelectEntity('VAMPIRE', player.id)}
                  >
                    <Eye className="h-4 w-4" />
                    Abrir Ficha Completa
                  </Button>
                </div>

                {/* Vitals */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
                  <div className="rounded-xl border border-lead bg-obsidian px-3 py-2.5">
                    <span className="text-parchment-muted block">Fome</span>
                    <span className="font-serif text-base font-bold text-red-300">
                      {player.hunger} / 5
                    </span>
                  </div>
                  <div className="rounded-xl border border-lead bg-obsidian px-3 py-2.5">
                    <span className="text-parchment-muted block">Humanidade</span>
                    <span className="font-serif text-base font-bold text-parchment">
                      {player.humanity}
                    </span>
                  </div>
                  <div className="rounded-xl border border-lead bg-obsidian px-3 py-2.5">
                    <span className="text-parchment-muted block">Vitalidade</span>
                    <span className="font-serif text-base font-bold text-parchment">
                      {player.healthMax - player.healthDamageSuperficial - player.healthDamageAggravated} /{' '}
                      {player.healthMax}
                    </span>
                  </div>
                  <div className="rounded-xl border border-lead bg-obsidian px-3 py-2.5">
                    <span className="text-parchment-muted block">Experiência</span>
                    <span className="font-serif text-base font-bold text-gold-bright">
                      {player.experienceTotal} XP
                    </span>
                  </div>
                  <div className="rounded-xl border border-lead bg-obsidian px-3 py-2.5">
                    <span className="text-parchment-muted block">Saldo</span>
                    <span className="font-serif text-base font-bold text-emerald-300">
                      {formatCurrencyBRL(player.money)}
                    </span>
                  </div>
                </div>

                {/* Bairros Conhecidos */}
                <div className="space-y-2 pt-3 border-t border-lead">
                  <span className="font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-gold-bright" />
                    Névoa de Guerra ({knownLocations.length} setores conhecidos)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {knownLocations.length === 0 ? (
                      <span className="text-xs text-parchment-muted">
                        Nenhum bairro desvendado ainda.
                      </span>
                    ) : (
                      knownLocations.map((k) => (
                        <Badge
                          key={k.id}
                          variant={k.status === 'DISCOVERED' ? 'active' : 'gold'}
                        >
                          <MapPin className="h-3 w-3" />
                          {k.DefinitionLocation?.name ?? k.locationId} ({k.status})
                        </Badge>
                      ))
                    )}
                  </div>
                </div>

                {/* Conceder Setor */}
                <div className="rounded-xl border border-lead bg-obsidian/90 p-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1 space-y-1">
                    <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                      Liberar Distrito / Rumor para {player.name}
                    </label>
                    <select
                      value={chosenLoc}
                      onChange={(e) =>
                        setSelectedLocByPlayer((prev) => ({
                          ...prev,
                          [player.id]: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
                    >
                      {hierarchy.districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {hierarchy.getDistrictLabel(d.id)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full sm:w-44 space-y-1">
                    <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                      Nível de Acesso
                    </label>
                    <select
                      value={chosenStatus}
                      onChange={(e) =>
                        setSelectedStatusByPlayer((prev) => ({
                          ...prev,
                          [player.id]: e.target.value as 'DISCOVERED' | 'RUMOR',
                        }))
                      }
                      className="w-full rounded-xl border border-lead bg-charcoal px-3 py-2.5 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
                    >
                      <option value="DISCOVERED">DISCOVERED (Mapeado)</option>
                      <option value="RUMOR">RUMOR (Boato)</option>
                    </select>
                  </div>

                  <Button
                    variant="gold"
                    size="md"
                    onClick={() => handleGrant(player.id)}
                    disabled={grantMutation.isPending}
                  >
                    <Shield className="h-4 w-4" />
                    Conceder
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
