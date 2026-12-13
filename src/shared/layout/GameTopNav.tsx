import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronDown,
  Clock,
  Compass,
  FileText,
  Home,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Moon,
  Newspaper,
  ScrollText,
  Sparkles,
  Swords,
  User,
} from 'lucide-react';
import {
  getZoneColor,
  slugifyZoneName,
  sortRadarZones,
} from '@/features/character/model/radarMapping';
import type { RadarLocationNode } from '@/features/character/types/characterDetail';
export type GameShellTab = 'map' | 'refuge' | 'chronicles' | 'sheet' | 'rumors';
import { cn } from '@/shared/lib/cn';
import { resolveMediaUrl } from '@/shared/lib/media';

export interface TopNavActionItem {
  id: string;
  label: string;
  subtitle: string;
  icon: ReactNode;
  tone?: 'crimson' | 'cyan' | 'gold' | 'emerald';
  onClick: () => void;
}

export type RefugeModalAction = 'rest' | 'upgrade' | 'mobility';

export interface GameTopNavProps {
  characterId: string;
  characterName?: string | null;
  clanName?: string | null;
  avatarUrl?: string | null;
  activeTab: GameShellTab;
  zones: RadarLocationNode[];
  currentZoneId?: string | null;
  havenZoneId?: string | null;
  havenZoneSlug?: string | null;
  currentZoneSlug?: string | null;
  isAwayFromHaven?: boolean;
  hasActiveMission?: boolean;
  onRefugeAction?: (action: RefugeModalAction) => void;
  actions?: TopNavActionItem[];
}

export function GameTopNav({
  characterId,
  characterName,
  clanName,
  avatarUrl,
  activeTab,
  zones,
  currentZoneId,
  havenZoneId,
  havenZoneSlug,
  currentZoneSlug,
  isAwayFromHaven = false,
  hasActiveMission = false,
  onRefugeAction,
  actions = [],
}: GameTopNavProps) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();

  const orderedZones = sortRadarZones(zones);
  const resolvedHavenZoneSlug =
    havenZoneSlug ??
    (havenZoneId
      ? (() => {
          const matched = orderedZones.find((z) => z.id === havenZoneId);
          return matched ? slugifyZoneName(matched.name) : null;
        })()
      : null);

  const havenTarget =
    isAwayFromHaven && resolvedHavenZoneSlug
      ? `/personagem/${characterId}/mapa/${resolvedHavenZoneSlug}?returnRefuge=1`
      : `/personagem/${characterId}`;

  const resolvedAvatar = resolveMediaUrl(avatarUrl);

  useEffect(() => {
    if (!actionsOpen && !mapMenuOpen) return;

    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActionsOpen(false);
        setMapMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActionsOpen(false);
        setMapMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [actionsOpen, mapMenuOpen]);

  const handleNavigate = (to: string) => {
    setActionsOpen(false);
    setMapMenuOpen(false);
    navigate(to);
  };

  const triggerRefugeAction = (action: RefugeModalAction) => {
    if (onRefugeAction) {
      onRefugeAction(action);
      return;
    }
    handleNavigate(`/personagem/${characterId}?modal=${action}`);
  };

  const defaultActions: TopNavActionItem[] =
    actions.length > 0
      ? actions
      : [
          {
            id: 'rest',
            label: 'Descansar',
            subtitle: isAwayFromHaven ? 'Rouse Check • Retornar' : 'Rouse Check • 20:00',
            icon: <Moon className="h-4 w-4 text-red-300" />,
            tone: 'crimson',
            onClick: () => triggerRefugeAction('rest'),
          },
          {
            id: 'operations',
            label: 'Operações',
            subtitle: hasActiveMission ? 'Acompanhar operação ativa' : 'Caçadas & Missões',
            icon: <Clock className="h-4 w-4 text-cyan-300" />,
            tone: 'cyan',
            onClick: () =>
              handleNavigate(
                hasActiveMission
                  ? `/personagem/${characterId}/missao-ativa`
                  : `/personagem/${characterId}/operacoes`,
              ),
          },
          {
            id: 'arsenal',
            label: 'Arsenal de Combate',
            subtitle: 'Deck V5 & Disciplinas',
            icon: <Swords className="h-4 w-4 text-amber-300" />,
            tone: 'gold',
            onClick: () => handleNavigate(`/personagem/${characterId}/arsenal`),
          },
          {
            id: 'upgrade',
            label: 'Moradia / Upgrades',
            subtitle: 'Estrutura, Geladeira & Lacaios',
            icon: <Building2 className="h-4 w-4 text-[#e4bf70]" />,
            tone: 'gold',
            onClick: () => triggerRefugeAction('upgrade'),
          },
          {
            id: 'mobility',
            label: 'Diário & Frota',
            subtitle: 'Histórico & Garagem',
            icon: <ScrollText className="h-4 w-4 text-[#e4bf70]" />,
            tone: 'gold',
            onClick: () => triggerRefugeAction('mobility'),
          },
        ];

  return (
    <header ref={navRef} className="top-hud-bar w-full shrink-0 z-40">
      <div className="mx-auto flex max-w-[1720px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Esquerda: Apenas Retrato + Nome + Clã */}
        <Link
          to={`/personagem/${characterId}`}
          className="flex items-center gap-3 py-2 shrink-0 group"
          title="Voltar ao Refúgio"
        >
          <div className="relative h-10 w-10 shrink-0 rounded-full border-[1.5px] border-[#c8a355] bg-[#141922] overflow-hidden flex items-center justify-center shadow-[0_0_10px_rgba(200,163,85,0.28)]">
            {resolvedAvatar ? (
              <img
                src={resolvedAvatar}
                alt={characterName ?? 'Personagem'}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <User className="h-5 w-5 text-[#d6b775]" />
            )}
          </div>
          <div className="leading-tight min-w-0">
            <strong className="block max-w-[160px] truncate font-sans text-xs font-bold tracking-wide text-[#e5e7eb] uppercase group-hover:text-white">
              {characterName ?? 'Membro'}
            </strong>
            <span className="block max-w-[160px] truncate font-sans text-[10.5px] font-semibold tracking-wider text-[#d6b267] uppercase">
              {clanName ?? 'Nocturna'}
            </span>
          </div>
        </Link>

        {/* Centro: Abas Principais + Ações Dropdown + Saída */}
        <nav
          aria-label="Navegação Principal do Personagem"
          className="flex items-center justify-center overflow-visible"
        >
          <Link
            to={havenTarget}
            className={cn('top-nav-item relative', activeTab === 'refuge' && 'active')}
          >
            <span className="relative">
              <Home className="h-[18px] w-[18px]" aria-hidden="true" />
              {isAwayFromHaven && (
                <span className="absolute -top-1.5 -right-2.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-amber-400/70 bg-obsidian text-amber-300">
                  <Lock className="h-2 w-2" />
                </span>
              )}
            </span>
            <span className="font-sans text-[9.5px] font-bold uppercase tracking-wider leading-tight">
              Refúgio
            </span>
          </Link>

          {/* Botão AÇÕES com Menu Suspenso */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={actionsOpen}
              onClick={() => {
                setActionsOpen((v) => !v);
                setMapMenuOpen(false);
              }}
              className={cn('top-nav-item', actionsOpen && 'active')}
            >
              <LayoutGrid className="h-[18px] w-[18px] text-[#e6c273]" aria-hidden="true" />
              <span className="inline-flex items-center gap-0.5 font-sans text-[9.5px] font-bold uppercase tracking-wider text-[#f5deb3] leading-tight">
                Ações
                <ChevronDown
                  className={cn(
                    'h-2.5 w-2.5 transition-transform duration-150',
                    actionsOpen && 'rotate-180',
                  )}
                />
              </span>
            </button>

            {actionsOpen && (
              <div className="hud-surface absolute left-1/2 -translate-x-1/2 top-[68px] w-[min(300px,calc(100vw-24px))] rounded-xl p-2.5 space-y-1.5 z-[70]">
                <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#d6b267] border-b border-white/10">
                  Comandos do Refúgio
                </div>
                {defaultActions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActionsOpen(false);
                      item.onClick();
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition cursor-pointer',
                      item.tone === 'crimson'
                        ? 'border-red-400/55 bg-gradient-to-r from-red-950/90 to-red-900/60 hover:border-red-300'
                        : item.tone === 'cyan'
                          ? 'border-cyan-400/45 bg-gradient-to-r from-cyan-950/90 to-slate-900/80 hover:border-cyan-300'
                          : 'border-white/10 bg-[#151c26]/85 hover:border-[#f0c975]/60 hover:bg-[#1d2634]',
                    )}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-black/40">
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <strong className="block font-sans text-xs font-extrabold uppercase text-white truncate">
                        {item.label}
                      </strong>
                      <span className="block font-sans text-[10.5px] text-zinc-300 truncate">
                        {item.subtitle}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Botão MAPAS com Menu Suspenso das 5 Zonas */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={mapMenuOpen}
              onClick={() => {
                setMapMenuOpen((v) => !v);
                setActionsOpen(false);
              }}
              className={cn('top-nav-item', (activeTab === 'map' || mapMenuOpen) && 'active')}
            >
              <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="inline-flex items-center gap-0.5 font-sans text-[9.5px] font-bold uppercase tracking-wider leading-tight">
                Mapas
                <ChevronDown
                  className={cn(
                    'h-2.5 w-2.5 transition-transform duration-150',
                    mapMenuOpen && 'rotate-180',
                  )}
                />
              </span>
            </button>

            {mapMenuOpen && (
              <div className="hud-surface absolute left-1/2 -translate-x-1/2 top-[68px] w-[min(320px,calc(100vw-24px))] rounded-xl p-2.5 space-y-1.5 z-[70]">
                <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#d6b267] border-b border-white/10">
                  Navegação de Nocturna
                </div>

                <button
                  type="button"
                  onClick={() => handleNavigate(`/personagem/${characterId}/mapa`)}
                  className="w-full flex items-center justify-between gap-2 rounded-lg border border-gold-antique/35 bg-gold-antique/10 px-3 py-2 text-left hover:border-gold-bright transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 shrink-0 text-gold-bright" />
                    <span className="font-sans text-xs font-bold text-white truncate">
                      Visão Macro — 5 Zonas
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-gold-bright" />
                </button>

                <div className="space-y-1 max-h-[45dvh] overflow-y-auto pr-0.5">
                  {orderedZones.map((zone) => {
                    const zoneSlug = slugifyZoneName(zone.name);
                    const zoneColor = getZoneColor(zone.name);
                    const isHere = Boolean(currentZoneId && zone.id === currentZoneId);
                    const isRefuge = Boolean(havenZoneId && zone.id === havenZoneId);
                    const isCurrentRoute = activeTab === 'map' && currentZoneSlug === zoneSlug;

                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => handleNavigate(`/personagem/${characterId}/mapa/${zoneSlug}`)}
                        className={cn(
                          'w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition cursor-pointer',
                          isCurrentRoute
                            ? 'border-gold-bright/50 bg-white/10'
                            : 'border-transparent hover:border-white/15 hover:bg-white/5',
                        )}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: zoneColor }}
                          />
                          <span className="font-sans text-xs font-semibold text-zinc-100 truncate">
                            {zone.name}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          {isHere && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-950 border border-emerald-500/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                              <MapPin className="h-2.5 w-2.5" /> Você
                            </span>
                          )}
                          {isRefuge && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-sky-950 border border-sky-400/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-sky-300">
                              Refúgio
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            to={`/personagem/${characterId}/cronicas`}
            className={cn('top-nav-item', activeTab === 'chronicles' && 'active')}
          >
            <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="font-sans text-[9.5px] font-bold uppercase tracking-wider text-center leading-tight">
              Crônicas
            </span>
          </Link>

          <Link
            to={`/personagem/${characterId}/ficha`}
            className={cn('top-nav-item', activeTab === 'sheet' && 'active')}
          >
            <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="font-sans text-[9.5px] font-bold uppercase tracking-wider leading-tight">
              Ficha
            </span>
          </Link>

          <Link
            to={`/personagem/${characterId}/rumores`}
            className={cn('top-nav-item', activeTab === 'rumors' && 'active')}
          >
            <Newspaper className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="font-sans text-[9.5px] font-bold uppercase tracking-wider leading-tight">
              Rumores
            </span>
          </Link>

          <Link
            to="/dashboard"
            title="Sair para o Portal da Conta"
            className="top-nav-item text-rose-300 hover:text-rose-200"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="font-sans text-[9.5px] font-bold uppercase tracking-wider leading-tight">
              Saída
            </span>
          </Link>
        </nav>

        {/* Direita: Espaçador equilibrador */}
        <div className="hidden xl:block w-[140px] shrink-0" />
      </div>
    </header>
  );
}
