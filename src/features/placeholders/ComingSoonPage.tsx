import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Crown,
  FileText,
  KeyRound,
  Map,
  Newspaper,
  ShieldAlert,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { AppShell } from '@/shared/layout/AppShell';
import type { GameShellTab } from '@/shared/layout/GameBottomNav';
import { GameShell } from '@/shared/layout/GameShell';
import { Badge } from '@/shared/ui/Badge';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export type PlaceholderMode =
  | 'login'
  | 'register'
  | 'dashboard'
  | 'mestre'
  | 'create-vampire'
  | 'character-hub'
  | 'character-sheet'
  | 'map-macro'
  | 'map-zone'
  | 'chronicles'
  | 'rumors'
  | 'not-found';

interface ModeConfig {
  badge: string;
  badgeVariant: 'gold' | 'blood' | 'muted';
  title: string;
  subtitle: string;
  description: string;
  icon: typeof KeyRound;
  primaryCta: { label: string; to: string; variant: 'blood' | 'gold' };
  secondaryCta: { label: string; to: string };
  authenticatedShell: boolean;
  gameShellTab?: GameShellTab;
}

const modeConfigs: Record<PlaceholderMode, ModeConfig> = {
  login: {
    badge: 'Autenticação',
    badgeVariant: 'gold',
    title: 'Portão de Entrada de Nocturna',
    subtitle: 'Autenticação do Membro & Narrador',
    description:
      'O portal completo de login conectado à API oficial está disponível na rota /login.',
    icon: KeyRound,
    primaryCta: { label: 'Voltar para Nocturna', to: '/', variant: 'gold' },
    secondaryCta: { label: 'Criar Conta', to: '/register' },
    authenticatedShell: false,
  },
  register: {
    badge: 'Despertar',
    badgeVariant: 'blood',
    title: 'O Abraço Aguarda',
    subtitle: 'Criação de Conta & Despertar',
    description: 'Crie sua conta gratuita para despertar em Nocturna.',
    icon: UserPlus,
    primaryCta: { label: 'Voltar para Nocturna', to: '/', variant: 'blood' },
    secondaryCta: { label: 'Ir para Entrar', to: '/login' },
    authenticatedShell: false,
  },
  dashboard: {
    badge: 'Portal',
    badgeVariant: 'blood',
    title: 'Refúgio & Hub do Membro',
    subtitle: 'Crônica Solo, Radar Tático e Incursões AFK',
    description: 'Portal do jogador em Nocturna.',
    icon: Compass,
    primaryCta: { label: 'Voltar para a Vitrine', to: '/', variant: 'blood' },
    secondaryCta: { label: 'Acessar Login', to: '/login' },
    authenticatedShell: true,
  },
  mestre: {
    badge: 'GM Studio',
    badgeVariant: 'gold',
    title: 'Estúdio do Narrador (GM Studio)',
    subtitle: 'Orquestração de Cenas, Incursões e Compêndio',
    description: 'Central do Narrador.',
    icon: Crown,
    primaryCta: { label: 'Voltar para a Vitrine', to: '/', variant: 'gold' },
    secondaryCta: { label: 'Acessar Portal', to: '/dashboard' },
    authenticatedShell: true,
  },
  'create-vampire': {
    badge: 'Etapa 5 • Em Construção',
    badgeVariant: 'blood',
    title: 'Criação Lore-First de Vampiro V5',
    subtitle: 'Identidade, Abraço, Senhor, Predador & Filosofia',
    description:
      'O assistente completo de criação para gerar seu neófito conectado aos pacotes canônicos e definições V5 será entregue na Etapa 5.',
    icon: Sparkles,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'blood' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
  },
  'character-hub': {
    badge: 'Refúgio Nocturna',
    badgeVariant: 'gold',
    title: 'Hub Tático do Personagem',
    subtitle: 'Relógio Noturno, Atividades, Radar & Refúgio',
    description:
      'Acesse a rota /personagem/:id para entrar diretamente no Refúgio Imersivo.',
    icon: Compass,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'gold' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
  },
  'map-macro': {
    badge: 'Etapa 4 • Em Construção',
    badgeVariant: 'gold',
    title: 'Visão Macro — 5 Zonas de Nocturna',
    subtitle: 'Panorama Territorial & Névoa de Guerra',
    description:
      'O mapa interativo completo das 5 zonas de São Paulo, rotas de deslocamento noturno e reconhecimento territorial será entregue na Etapa 4.',
    icon: Map,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'gold' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
    gameShellTab: 'map',
  },
  'map-zone': {
    badge: 'Etapa 4 • Em Construção',
    badgeVariant: 'gold',
    title: 'Mapa Tático da Zona',
    subtitle: 'Bairros, Facções, Ameaça & Deslocamento',
    description:
      'A exploração interativa dos bairros desta zona — com fichas de distrito, incursões e rotas de trânsito — será entregue na Etapa 4.',
    icon: Compass,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'gold' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
    gameShellTab: 'map',
  },
  'character-sheet': {
    badge: 'Etapa 5 • Em Construção',
    badgeVariant: 'gold',
    title: 'Ficha Completa V5 & Arsenal',
    subtitle: 'Atributos, Perícias, Disciplinas & Combate',
    description:
      'A ficha interativa completa com evolução de XP, Disciplinas, Rituais e equipamentos do Mercado Negro será entregue na Etapa 5.',
    icon: FileText,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'gold' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
    gameShellTab: 'sheet',
  },
  chronicles: {
    badge: 'Etapa 6 • Em Construção',
    badgeVariant: 'blood',
    title: 'Crônicas Solo (Livro-Jogo V5)',
    subtitle: 'Visual Novel Interativa & Testes de Dados de Fome',
    description:
      'O motor completo de Livro-Jogo Solo com cenas ramificadas, rolagens V5 em tempo real e consequências diretas na ficha será entregue na Etapa 6.',
    icon: BookOpen,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'blood' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
    gameShellTab: 'chronicles',
  },
  rumors: {
    badge: 'Etapa 6 • Em Construção',
    badgeVariant: 'gold',
    title: 'SchreckNET & Rumores de Nocturna',
    subtitle: 'Boletins Ocultos, Vazamentos da SI & Relógios do Mundo',
    description:
      'O terminal de inteligência noturna com rumores filtrados por facção, ameaças da Segunda Inquisição e ganchos de crônica será entregue na Etapa 6.',
    icon: Newspaper,
    primaryCta: { label: 'Voltar aos Meus Vampiros', to: '/vampire', variant: 'gold' },
    secondaryCta: { label: 'Ir para o Portal', to: '/dashboard' },
    authenticatedShell: true,
    gameShellTab: 'rumors',
  },
  'not-found': {
    badge: '404 • Névoa de Guerra',
    badgeVariant: 'muted',
    title: 'Setor Não Mapeado em Nocturna',
    subtitle: 'Território fora dos registros da Camarilla',
    description:
      'As coordenadas informadas não correspondem a nenhum distrito conhecido ou rota ativa do sistema. Retorne ao território seguro antes que o sol nasça.',
    icon: ShieldAlert,
    primaryCta: { label: 'Retornar à Home', to: '/', variant: 'blood' },
    secondaryCta: { label: 'Entrar no Sistema', to: '/login' },
    authenticatedShell: false,
  },
};

export interface ComingSoonPageProps {
  mode: PlaceholderMode;
}

export default function ComingSoonPage({ mode }: ComingSoonPageProps) {
  const { id, zoneId } = useParams<{ id: string; zoneId: string }>();
  const config = modeConfigs[mode];
  const Icon = config.icon;

  const isGameCharacterRoute = Boolean(id && config.gameShellTab);

  const primaryCta = isGameCharacterRoute
    ? {
        label: 'Voltar ao Refúgio',
        to: `/personagem/${id}`,
        variant: config.primaryCta.variant,
      }
    : config.primaryCta;

  const secondaryCta = isGameCharacterRoute
    ? { label: 'Meus Vampiros', to: '/vampire' }
    : config.secondaryCta;

  const content = (
    <div
      className={
        isGameCharacterRoute
          ? 'mx-auto flex w-full max-w-2xl min-h-[100dvh] items-center justify-center px-4 pt-20 pb-28 sm:px-6'
          : 'mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16 sm:px-6'
      }
    >
      <Card variant="accent" className="w-full p-7 sm:p-11 text-center bg-charcoal/95">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-obsidian border border-gold-antique/50 text-gold-bright shadow-[0_0_24px_rgba(201,168,76,0.18)]">
          <Icon className="h-6 w-6" />
        </div>

        <Badge variant={config.badgeVariant} pulseDot className="mb-5">
          {config.badge}
        </Badge>

        <h1 className="font-decorative text-2xl sm:text-3xl font-bold text-gold-bright tracking-wide">
          {config.title}
        </h1>
        <p className="mt-2 font-serif text-xs uppercase tracking-[0.22em] text-red-400">
          {config.subtitle}
        </p>

        {(id || zoneId) && (
          <p className="mt-3 font-mono text-[11px] text-parchment-muted">
            {id && <span>ID do Membro: {id}</span>}
            {id && zoneId && <span> • </span>}
            {zoneId && <span>Setor: {zoneId}</span>}
          </p>
        )}

        <p className="mt-5 font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
          {config.description}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            to={primaryCta.to}
            className={buttonVariants({
              variant: primaryCta.variant,
              size: 'lg',
              className: 'w-full sm:w-auto',
            })}
          >
            {primaryCta.label}
          </Link>
          <Link
            to={secondaryCta.to}
            className={buttonVariants({
              variant: 'outline',
              size: 'lg',
              className: 'w-full sm:w-auto',
            })}
          >
            {secondaryCta.label}
          </Link>
        </div>
      </Card>
    </div>
  );

  if (isGameCharacterRoute && id && config.gameShellTab) {
    return (
      <GameShell
        characterId={id}
        activeTab={config.gameShellTab}
        currentZoneSlug={zoneId ?? null}
      >
        {content}
      </GameShell>
    );
  }

  if (config.authenticatedShell) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="relative min-h-screen bg-obsidian text-parchment flex flex-col justify-between overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(138,3,3,0.18),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(201,168,76,0.08),transparent_60%)]"
        aria-hidden="true"
      />

      <header className="relative z-10 border-b border-lead/80 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" aria-label="LiraRPG Nocturna Home">
            <BrandLogo compact />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-serif text-xs uppercase tracking-widest text-parchment-warm hover:text-gold-bright transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Início
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1">{content}</main>

      <footer className="relative z-10 border-t border-lead/60 py-5 px-4 text-center font-sans text-xs text-parchment-muted">
        LiraRPG • Nocturna: Fronteiras Ocultas
      </footer>
    </div>
  );
}
