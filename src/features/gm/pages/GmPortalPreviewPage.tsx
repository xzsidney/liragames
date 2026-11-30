import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Crown,
  Loader2,
  Radar,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppShell } from '@/shared/layout/AppShell';
import httpClient from '@/shared/api/httpClient';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useAuthStore } from '@/stores/authStore';

interface GmStatusResponse {
  status: string;
  message: string;
  master?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

const gmModules = [
  {
    icon: BookOpen,
    title: 'Editor Split-Screen de Cenas',
    description:
      'Construção de capítulos do Livro-Jogo Solo com árvore de nós à esquerda e testes V5 com bifurcações à direita.',
  },
  {
    icon: Radar,
    title: 'Criador de Incursões AFK & Distritos',
    description:
      'Parametrização de missões táticas e caçadas de sangue vinculadas aos 48 bairros de Nocturna.',
  },
  {
    icon: Users,
    title: 'Monitor de Jogadores & Névoa de Guerra',
    description:
      'Inspeção ao vivo de Fome, Humanidade, localização no mapa e concessão manual de setores.',
  },
  {
    icon: Compass,
    title: 'Compêndio Canônico Integrado',
    description:
      'Consulta rápida de 25 NPCs oficiais, 48 distritos mapeados e 55 armas e equipamentos do Mercado Negro.',
  },
];

export default function GmPortalPreviewPage() {
  const user = useAuthStore((state) => state.user);

  const gmStatusQuery = useQuery({
    queryKey: ['gm-status', user?.id],
    queryFn: async () => {
      const { data } = await httpClient.get<GmStatusResponse>('/api/gm/status');
      return data;
    },
    retry: false,
  });

  const isForbiddenForAdmin =
    gmStatusQuery.isError &&
    axios.isAxiosError(gmStatusQuery.error) &&
    gmStatusQuery.error.response?.status === 403;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="gold" pulseDot className="mb-3">
              <Crown className="h-3.5 w-3.5" />
              Modo Narrador • GM Studio
            </Badge>
            <h1 className="font-decorative text-2xl sm:text-4xl font-bold text-gold-bright">
              Estúdio do Narrador (GM Studio)
            </h1>
            <p className="mt-2 font-lore text-sm sm:text-base text-parchment-warm max-w-2xl">
              Central de orquestração de Nocturna. A interface completa do GM Studio será migrada
              para React em etapa dedicada, conectada às rotas existentes de `/api/gm`.
            </p>
          </div>

          <Link
            to="/dashboard"
            className={buttonVariants({ variant: 'outline', size: 'md', className: 'w-fit' })}
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao Portal
          </Link>
        </div>

        {/* Status real da API /api/gm/status */}
        {gmStatusQuery.isLoading && (
          <AlertBanner variant="info">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verificando status do servidor para o Narrador...
            </span>
          </AlertBanner>
        )}

        {gmStatusQuery.data && (
          <AlertBanner variant="success" title="Servidor GM Studio Online">
            <span className="inline-flex flex-wrap items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              {gmStatusQuery.data.message} — autenticado como{' '}
              <strong>{gmStatusQuery.data.master?.name ?? user?.name}</strong>.
            </span>
          </AlertBanner>
        )}

        {isForbiddenForAdmin && (
          <AlertBanner variant="info" title="Perfil ADMIN detectado">
            A rota <code>/api/gm/status</code> no backend exige role <code>MESTRE</code>; o painel
            React segue acessível para visualização de <code>ADMIN</code> enquanto o controle
            completo do GM Studio é migrado.
          </AlertBanner>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {gmModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Card key={mod.title} variant="gold" className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-antique/45 bg-obsidian text-gold-bright">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="muted">Migração em Andamento</Badge>
                </div>
                <h2 className="font-serif text-lg font-bold text-gold-bright">{mod.title}</h2>
                <p className="mt-2 font-lore text-sm text-parchment-warm leading-relaxed">
                  {mod.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
