import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, Crown, Moon, Play, Plus, Shield, Skull, Sparkles } from 'lucide-react';
import { useMyVampiresQuery } from '@/features/vampire/api/vampireApi';
import { AppShell } from '@/shared/layout/AppShell';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useAuthStore } from '@/stores/authStore';

interface UpcomingSystem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageFocus: string;
  accentClass: string;
}

const upcomingSystems: UpcomingSystem[] = [
  {
    id: 'werewolf',
    title: 'Lobisomem: O Apocalipse',
    subtitle: 'Fúria, Espiritualidade & Gaia',
    description:
      'Matilhas Garou defendendo o Caern da Serra da Cantareira contra a corrupção da Pentex.',
    image: '/images/werewolf.png',
    imageFocus: 'object-center',
    accentClass: 'text-emerald-400',
  },
  {
    id: 'mage',
    title: 'Mago: A Ascensão',
    subtitle: 'Vontade, Paradoxo & Realidade',
    description:
      'A guerra invisível pelo Consenso entre as Tradições Místicas e a União Tecnocrática.',
    image: '/images/mage.png',
    imageFocus: 'object-center',
    accentClass: 'text-purple-300',
  },
  {
    id: 'hunter',
    title: 'Caçador: A Revanche',
    subtitle: 'Vigília, Fé & Resistência Mortal',
    description:
      'Células mortais enfrentando as sombras urbanas com fé, tática e improviso.',
    image: '/images/hunter.png',
    imageFocus: 'object-top',
    accentClass: 'text-amber-400',
  },
];

export default function DashboardPage() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { data: vampires = [], isLoading: loadingVampires } = useMyVampiresQuery();

  const initialWelcome = Boolean(
    (location.state as { welcome?: boolean } | null)?.welcome,
  );
  const [showWelcome, setShowWelcome] = useState(initialWelcome);

  const canAccessGm = user?.role === 'MESTRE' || user?.role === 'ADMIN';
  const latestVampire = vampires[0];
  const roleLabel = user?.role === 'ADMIN' ? 'ADMIN' : user?.role === 'MESTRE' ? 'MESTRE' : 'JOGADOR';

  const countLabel = loadingVampires
    ? 'Sincronizando...'
    : vampires.length > 0
      ? `${vampires.length} ${vampires.length === 1 ? 'Personagem' : 'Personagens'}`
      : 'Pronto para o Abraço';

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {showWelcome && (
          <AlertBanner
            variant="success"
            title="Conta criada com sucesso"
            onDismiss={() => setShowWelcome(false)}
          >
            Bem-vindo a Nocturna! Sua conta foi registrada e já está autenticada. Entre em
            Vampiro: A Máscara V5 abaixo para iniciar sua jornada.
          </AlertBanner>
        )}

        {/* Hero do Portal */}
        <Card variant="accent" className="relative overflow-hidden p-6 sm:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(138,3,3,0.2),transparent_60%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge variant="blood" pulseDot>
                  <Moon className="h-3.5 w-3.5" />
                  Nocturna • Ciclo Noturno 20:00–06:00
                </Badge>
                <Badge variant={canAccessGm ? 'gold' : 'muted'}>
                  <Shield className="h-3 w-3" />
                  Perfil: {roleLabel}
                </Badge>
              </div>

              <h1 className="font-decorative text-2xl sm:text-4xl font-bold text-gold-bright leading-tight">
                Bem-vindo à Noite, {user?.name ?? 'Membro'}
              </h1>
              <p className="mt-3 font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
                Escolha o universo da sua crônica para gerenciar fichas, avançar no Livro-Jogo Solo,
                explorar os 48 distritos no Radar Tático ou despachar incursões noturnas.
              </p>
            </div>

            {canAccessGm ? (
              <div className="shrink-0 rounded-2xl border border-gold-antique/55 bg-obsidian/90 p-5 sm:min-w-[290px] space-y-2.5">
                <div className="flex items-center gap-2 text-gold-bright font-serif text-xs font-bold uppercase tracking-widest">
                  <Crown className="h-4 w-4" />
                  Acesso de Narrador ({roleLabel})
                </div>
                <p className="font-lore text-xs text-parchment-muted leading-relaxed">
                  Orquestre cenas, missões AFK e gerencie múltiplos personagens e NPCs na Cripta.
                </p>
                <Link
                  to="/mestre"
                  className={buttonVariants({ variant: 'gold', size: 'sm', className: 'w-full' })}
                >
                  Acessar GM Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/vampire"
                  className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-full' })}
                >
                  <Skull className="h-3.5 w-3.5" />
                  Cripta (Múltiplos Personagens)
                </Link>
              </div>
            ) : (
              <div className="shrink-0 rounded-2xl border border-blood/55 bg-obsidian/90 p-5 sm:min-w-[290px] space-y-3">
                <div className="flex items-center gap-2 text-gold-bright font-serif text-xs font-bold uppercase tracking-widest">
                  <Skull className="h-4 w-4 text-red-400" />
                  {latestVampire ? 'Personagem Ativo' : 'Iniciar Crônica'}
                </div>
                {latestVampire ? (
                  <>
                    <div className="rounded-xl border border-lead bg-charcoal/80 px-3.5 py-2.5">
                      <p className="font-serif text-sm font-bold text-gold-bright truncate">
                        {latestVampire.name}
                      </p>
                      <p className="font-sans text-[11px] text-parchment-muted truncate">
                        {latestVampire.DefinitionClan?.name ?? 'Caitiff'} • {latestVampire.generation}ª Geração
                      </p>
                    </div>
                    <Link
                      to="/jogar"
                      className={buttonVariants({ variant: 'blood', size: 'sm', className: 'w-full' })}
                    >
                      <Play className="h-3.5 w-3.5" />
                      Continuar em Nocturna
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="font-lore text-xs text-parchment-muted leading-relaxed">
                      Você ainda não possui um neófito desperto em São Paulo.
                    </p>
                    <Link
                      to="/vampire/criar"
                      className={buttonVariants({ variant: 'blood', size: 'sm', className: 'w-full' })}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Criar Meu Vampiro
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Sistemas do Mundo das Trevas */}
        <section aria-labelledby="systems-portal-heading">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-gold-antique block">
                Seus Universos
              </span>
              <h2
                id="systems-portal-heading"
                className="font-decorative text-2xl font-bold text-gold-bright mt-1"
              >
                Sistemas do Mundo das Trevas
              </h2>
            </div>
            <span className="font-sans text-xs text-parchment-muted">
              Fase Atual: Vampiro V5 (CORE Ativo)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card Principal: Vampiro V5 */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-charcoal gold-border-accent transition-all duration-300 hover:-translate-y-1">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian">
                <img
                  src="/images/vampire.png"
                  alt="Vampiro: A Máscara V5"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/25 to-transparent" />
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <Badge variant="active" pulseDot>
                    Núcleo Ativo
                  </Badge>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <Badge variant="gold" className="bg-obsidian/90 backdrop-blur-sm">
                    <Skull className="h-3 w-3" />
                    {countLabel}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-serif text-lg font-bold text-gold-bright">
                    Vampiro: A Máscara V5
                  </h3>
                  <p className="mt-1 font-sans text-xs font-semibold text-red-400">
                    Presas, Política &amp; A Besta
                  </p>
                  <p className="mt-3 font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                    {latestVampire
                      ? `Último Membro ativo: ${latestVampire.name} (${latestVampire.DefinitionClan?.name ?? 'Sem Clã'}).`
                      : 'Crie seu primeiro neófito ou gerencie seus Membros na Cripta de Nocturna.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-lead/80 space-y-2.5">
                  <Link
                    to={canAccessGm ? '/vampire' : '/jogar'}
                    className={buttonVariants({
                      variant: 'blood',
                      size: 'md',
                      className: 'w-full',
                    })}
                  >
                    {canAccessGm
                      ? 'Acessar Meus Vampiros →'
                      : latestVampire
                        ? '▶ Continuar em Nocturna'
                        : 'Criar Meu Vampiro →'}
                  </Link>
                  {(canAccessGm || !latestVampire) && (
                    <Link
                      to="/vampire/criar"
                      className={buttonVariants({
                        variant: 'outline',
                        size: 'sm',
                        className: 'w-full',
                      })}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {canAccessGm ? 'Criar Novo Vampiro' : 'Iniciar Criação V5'}
                    </Link>
                  )}
                </div>
              </div>
            </article>

            {/* Demais Sistemas (Em Breve — não clicáveis) */}
            {upcomingSystems.map((sys) => (
              <article
                key={sys.id}
                aria-disabled="true"
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-lead bg-charcoal/70 opacity-90"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian">
                  <img
                    src={sys.image}
                    alt={sys.title}
                    className={cn(
                      'h-full w-full object-cover grayscale-[70%] opacity-75',
                      sys.imageFocus,
                    )}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/35 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <Badge variant="muted">Em Breve</Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-parchment">{sys.title}</h3>
                    <p className={cn('mt-1 font-sans text-xs font-semibold', sys.accentClass)}>
                      {sys.subtitle}
                    </p>
                    <p className="mt-3 font-lore text-xs sm:text-sm text-parchment-muted leading-relaxed">
                      {sys.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-lead/60 flex items-center gap-2 font-sans text-[11px] uppercase tracking-wider text-parchment-muted/80">
                    <Sparkles className="h-3.5 w-3.5 text-gold-antique/60" />
                    <span>Disponível após Vampiro CORE</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Espaço Reservado: Modo Livro 4G */}
        <Card variant="default" className="border-lead/70 bg-charcoal/50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-antique/35 bg-obsidian text-gold-bright">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-sm font-bold text-gold-bright">
                  Modo Livro 4G (Leitura Leve Offline-Ready)
                </h3>
                <Badge variant="muted">Em Breve</Badge>
              </div>
              <p className="mt-1 font-lore text-xs text-parchment-muted">
                Experiência textual ultracompacta para jogar crônicas solo e consultar a ficha em conexões móveis.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
