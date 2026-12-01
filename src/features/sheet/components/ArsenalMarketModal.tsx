import { useMemo, useState } from 'react';
import { Check, Loader2, Package, Search, ShoppingBag, Shield, Swords } from 'lucide-react';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import {
  EQUIPMENT_TYPE_LABELS,
  formatMoneyBRL,
  parseEquipmentPrice,
} from '@/features/sheet/model/sheetCalculations';
import type { DefinitionEquipmentItem } from '@/features/sheet/types/sheetTypes';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface ArsenalMarketModalProps {
  open: boolean;
  onClose: () => void;
  character: CharacterDetail;
  catalog: DefinitionEquipmentItem[];
  isLoadingCatalog: boolean;
  buyingEquipmentId: string | null;
  togglingEquipmentId: string | null;
  feedback: { variant: 'success' | 'error'; message: string } | null;
  onBuyEquipment: (definitionEquipmentId: string) => void;
  onToggleEquip: (definitionEquipmentId: string) => void;
}

const CATEGORIES = ['ALL', 'ARMA_FOGO', 'ARMA_BRANCA', 'ARMA_ARREMESSO', 'EXPLOSIVO', 'ARMADURA', 'OUTROS'] as const;

export function ArsenalMarketModal({
  open,
  onClose,
  character,
  catalog,
  isLoadingCatalog,
  buyingEquipmentId,
  togglingEquipmentId,
  feedback,
  onBuyEquipment,
  onToggleEquip,
}: ArsenalMarketModalProps) {
  const [tab, setTab] = useState<'inventory' | 'market'>('inventory');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('ALL');

  const inventory = character.CharacterVampireEquipments ?? [];
  const money = character.money || 0;

  const filteredCatalog = useMemo(() => {
    const query = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (category !== 'ALL' && item.type !== category) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [catalog, search, category]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mercado Negro & Arsenal"
      description={`Saldo atual em carteira: ${formatMoneyBRL(money)}`}
      className="max-w-2xl"
    >
      <div className="space-y-4">
        {feedback && <AlertBanner variant={feedback.variant}>{feedback.message}</AlertBanner>}

        {/* Abas */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-lead bg-obsidian/80 p-1">
          <button
            type="button"
            onClick={() => setTab('inventory')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
              tab === 'inventory'
                ? 'bg-blood text-white'
                : 'text-parchment-muted hover:text-parchment',
            )}
          >
            <Package className="h-3.5 w-3.5" />
            Meu Inventário ({inventory.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('market')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
              tab === 'market'
                ? 'bg-blood text-white'
                : 'text-parchment-muted hover:text-parchment',
            )}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Mercado Negro ({catalog.length})
          </button>
        </div>

        {/* ABA 1: MEU INVENTÁRIO */}
        {tab === 'inventory' && (
          <div className="space-y-2.5">
            {inventory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-lead bg-obsidian/50 p-6 text-center space-y-3">
                <p className="font-lore text-sm text-parchment-muted">
                  Seu arsenal ainda está vazio. Visite o Mercado Negro para adquirir equipamentos.
                </p>
                <Button variant="gold" size="sm" onClick={() => setTab('market')}>
                  Explorar Mercado Negro
                </Button>
              </div>
            ) : (
              inventory.map((entry) => {
                const eq = entry.DefinitionEquipment;
                const isToggling = togglingEquipmentId === entry.definitionEquipmentId;
                return (
                  <div
                    key={entry.definitionEquipmentId}
                    className={cn(
                      'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5',
                      entry.equipped
                        ? 'border-gold-antique/60 bg-gold-antique/10'
                        : 'border-lead bg-obsidian/70',
                    )}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-serif text-sm text-parchment">
                          {eq?.name ?? 'Equipamento'}
                        </strong>
                        {entry.quantity > 1 && (
                          <span className="rounded-full border border-lead bg-charcoal px-2 py-0.5 font-mono text-[10px] text-parchment-warm">
                            ×{entry.quantity}
                          </span>
                        )}
                        {eq?.type && (
                          <span className="rounded-full border border-lead bg-charcoal px-2 py-0.5 font-serif text-[10px] uppercase tracking-wider text-parchment-muted">
                            {EQUIPMENT_TYPE_LABELS[eq.type] ?? eq.type}
                          </span>
                        )}
                      </div>
                      {eq?.description && (
                        <p className="font-sans text-xs text-parchment-muted line-clamp-2">
                          {eq.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3 font-mono text-[11px] text-parchment-warm">
                        {eq?.damage && <span>Dano: {eq.damage}</span>}
                        {eq?.range ? <span>Alcance: {eq.range}m</span> : null}
                        {eq?.concealment && <span>Ocultamento: {eq.concealment}</span>}
                        {eq?.armorLevel ? <span>Armadura: {eq.armorLevel}</span> : null}
                      </div>
                    </div>

                    <Button
                      variant={entry.equipped ? 'gold' : 'outline'}
                      size="sm"
                      disabled={isToggling}
                      onClick={() => onToggleEquip(entry.definitionEquipmentId)}
                      className="shrink-0"
                    >
                      {isToggling ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : entry.equipped ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Equipado em Campo
                        </>
                      ) : (
                        <>
                          <Shield className="h-3.5 w-3.5" />
                          Guardado no Refúgio
                        </>
                      )}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ABA 2: MERCADO NEGRO */}
        {tab === 'market' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-parchment-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar arma, colete ou equipamento..."
                className="w-full rounded-lg border border-lead bg-obsidian pl-9 pr-3 py-2 text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-bright focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'rounded-full border px-2.5 py-1 font-serif text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                    category === cat
                      ? 'border-gold-bright bg-gold-antique/20 text-gold-bright'
                      : 'border-lead bg-obsidian text-parchment-muted hover:text-parchment',
                  )}
                >
                  {cat === 'ALL' ? 'Todos' : EQUIPMENT_TYPE_LABELS[cat] ?? cat}
                </button>
              ))}
            </div>

            {isLoadingCatalog ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-parchment-muted">
                <Loader2 className="h-4 w-4 animate-spin text-gold-bright" />
                Carregando catálogo clandestino...
              </div>
            ) : filteredCatalog.length === 0 ? (
              <p className="py-8 text-center font-lore text-sm text-parchment-muted">
                Nenhum item encontrado para este filtro.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredCatalog.map((item) => {
                  const price = parseEquipmentPrice(item.cost);
                  const canAfford = money >= price;
                  const isBuying = buyingEquipmentId === item.id;
                  const owned = inventory.find((i) => i.definitionEquipmentId === item.id);

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-lead bg-obsidian/75 p-3.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Swords className="h-3.5 w-3.5 text-gold-antique shrink-0" />
                          <strong className="font-serif text-sm text-parchment">{item.name}</strong>
                          <span className="rounded-full border border-lead bg-charcoal px-2 py-0.5 font-serif text-[10px] uppercase tracking-wider text-parchment-muted">
                            {EQUIPMENT_TYPE_LABELS[item.type] ?? item.type}
                          </span>
                          {owned && (
                            <span className="rounded-full border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                              Possui ×{owned.quantity}
                            </span>
                          )}
                        </div>
                        <p className="font-sans text-xs text-parchment-muted line-clamp-2">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-3 font-mono text-[11px] text-parchment-warm">
                          {item.damage && <span>Dano: {item.damage}</span>}
                          {item.range ? <span>Alcance: {item.range}m</span> : null}
                          {item.concealment && <span>Ocultamento: {item.concealment}</span>}
                          {item.armorLevel ? <span>Armadura: {item.armorLevel}</span> : null}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <span
                          className={cn(
                            'font-mono text-sm font-bold',
                            canAfford ? 'text-gold-bright' : 'text-red-400',
                          )}
                        >
                          {formatMoneyBRL(price)}
                        </span>
                        <Button
                          variant="blood"
                          size="sm"
                          disabled={!canAfford || isBuying}
                          onClick={() => onBuyEquipment(item.id)}
                        >
                          {isBuying ? 'Comprando...' : canAfford ? 'Comprar' : 'Sem Saldo'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
