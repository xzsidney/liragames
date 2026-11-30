import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Crown, KeyRound, ShieldAlert, UserPlus } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export type PlaceholderMode = 'login' | 'register' | 'dashboard' | 'mestre' | 'not-found';

interface ModeConfig {
  badge: string;
  badgeVariant: 'gold' | 'blood' | 'muted';
  title: string;
  subtitle: string;
  description: string;
  icon: typeof KeyRound;
  primaryCta: { label: string; to: string; variant: 'blood' | 'gold' };
  secondaryCta: { label: string; to: string };
}

const modeConfigs: Record<PlaceholderMode, ModeConfig> = {
  login: {
    badge: 'Etapa 2 • Em Construção',
    badgeVariant: 'gold',
    title: 'Portão de Entrada de Nocturna',
    subtitle: 'Autenticação do Membro & Narrador',
    description:
      'O portal completo de login conectado à API oficial (api.liragames.com.br) será liberado na Etapa 2. Enquanto isso, explore a apresentação interativa da crônica ou retorne para testar os Dados de Fome V5.',
    icon: KeyRound,
    primaryCta: { label: 'Voltar para Nocturna', to: '/', variant: 'gold' },
    secondaryCta: { label: 'Ver Cadastro (Etapa 2)', to: '/register' },
  },
  register: {
    badge: 'Etapa 2 • Em Construção',
    badgeVariant: 'blood',
    title: 'O Abraço Aguarda na Etapa 2',
    subtitle: 'Criação de Conta & Despertar',
    description:
      'O fluxo completo de registro e criação Lore-First de personagens Vampiro: A Máscara V5 está sendo reconstruído em React na próxima etapa — mantendo 100% de compatibilidade com sua conta e fichas existentes.',
    icon: UserPlus,
    primaryCta: { label: 'Explorar o Motor na Home', to: '/', variant: 'blood' },
    secondaryCta: { label: 'Ir para Entrar', to: '/login' },
  },
  dashboard: {
    badge: 'Etapa 2 • Em Construção',
    badgeVariant: 'blood',
    title: 'Refúgio & Hub do Membro',
    subtitle: 'Crônica Solo, Radar Tático e Incursões AFK',
    description:
      'O painel completo do jogador — incluindo Ficha V5, Radar dos 48 Distritos com Névoa de Guerra, Livro-Jogo Solo e Mercado Negro — será entregue nas próximas etapas da migração.',
    icon: Compass,
    primaryCta: { label: 'Voltar para a Vitrine', to: '/', variant: 'blood' },
    secondaryCta: { label: 'Acessar Login', to: '/login' },
  },
  mestre: {
    badge: 'Etapa 2 • Em Construção',
    badgeVariant: 'gold',
    title: 'Estúdio do Narrador (GM Studio)',
    subtitle: 'Orquestração de Cenas, Incursões e Compêndio',
    description:
      'A central do Mestre — com Editor Split-Screen de Cenas, Monitor de Jogadores e Compêndio de 25 NPCs, 48 Distritos e 55 Equipamentos — faz parte das próximas etapas da reconstrução.',
    icon: Crown,
    primaryCta: { label: 'Voltar para a Vitrine', to: '/', variant: 'gold' },
    secondaryCta: { label: 'Acessar Login', to: '/login' },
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
  },
};

export interface ComingSoonPageProps {
  mode: PlaceholderMode;
}

export default function ComingSoonPage({ mode }: ComingSoonPageProps) {
  const config = modeConfigs[mode];
  const Icon = config.icon;

  return (
    <div className="relative min-h-screen bg-obsidian text-parchment flex flex-col justify-between overflow-hidden">
      {/* Atmosfera de fundo */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(138,3,3,0.18),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(201,168,76,0.08),transparent_60%)]"
        aria-hidden="true"
      />

      {/* Barra superior simples */}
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

      {/* Conteúdo Central */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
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

          <p className="mt-6 font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
            {config.description}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to={config.primaryCta.to}
              className={buttonVariants({
                variant: config.primaryCta.variant,
                size: 'lg',
                className: 'w-full sm:w-auto',
              })}
            >
              {config.primaryCta.label}
            </Link>
            <Link
              to={config.secondaryCta.to}
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'w-full sm:w-auto',
              })}
            >
              {config.secondaryCta.label}
            </Link>
          </div>
        </Card>
      </main>

      <footer className="relative z-10 border-t border-lead/60 py-5 px-4 text-center font-sans text-xs text-parchment-muted">
        LiraRPG • Nocturna: Fronteiras Ocultas — Fundação React v1 (Etapa 1)
      </footer>
    </div>
  );
}
