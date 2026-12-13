import { lazy, Suspense, type ComponentType, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import {
  CharacterSetupGuard,
  GuestRoute,
  ProtectedRoute,
  RoleRoute,
} from '@/features/auth/components/RouteGuards';
import { RouteErrorFallback } from '@/shared/components/AppErrorBoundary';

const CHUNK_RELOAD_KEY = 'lira_chunk_reloaded_at';

function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      const mod = await importer();
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      return mod;
    } catch (error) {
      const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
      const now = Date.now();
      // Recarrega automaticamente uma única vez se o hash do chunk mudou após um novo deploy
      if (now - lastReload > 15_000) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      throw error;
    }
  });
}

const HomePage = lazyWithRetry(() => import('@/features/home/pages/HomePage'));
const LoginPage = lazyWithRetry(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazyWithRetry(() => import('@/features/auth/pages/RegisterPage'));
const PlayEntryPage = lazyWithRetry(() => import('@/features/auth/pages/PlayEntryPage'));
const DashboardPage = lazyWithRetry(() => import('@/features/dashboard/pages/DashboardPage'));
const VampireRosterPage = lazyWithRetry(() => import('@/features/vampire/pages/VampireRosterPage'));
const CreateVampirePage = lazyWithRetry(() => import('@/features/character-creation/pages/CreateVampirePage'));
const RefugeSetupPage = lazyWithRetry(() => import('@/features/refuge/pages/RefugeSetupPage'));
const RefugePage = lazyWithRetry(() => import('@/features/refuge/pages/RefugePage'));
const MacroMapPage = lazyWithRetry(() => import('@/features/map/pages/MacroMapPage'));
const ZoneMapPage = lazyWithRetry(() => import('@/features/map/pages/ZoneMapPage'));
const CharacterSheetPage = lazyWithRetry(() => import('@/features/sheet/pages/CharacterSheetPage'));
const CombatArsenalPage = lazyWithRetry(() => import('@/features/combat/pages/CombatArsenalPage'));
const ActiveMissionPage = lazyWithRetry(() => import('@/features/missions/pages/ActiveMissionPage'));
const OperationsBoardPage = lazyWithRetry(() => import('@/features/missions/pages/OperationsBoardPage'));
const ChroniclesPage = lazyWithRetry(() => import('@/features/chronicles/pages/ChroniclesPage'));
const RumorsPage = lazyWithRetry(() => import('@/features/rumors/pages/RumorsPage'));
const GmStudioPage = lazyWithRetry(() => import('@/features/gm/pages/GmStudioPage'));
const ComingSoonPage = lazyWithRetry(() => import('@/features/placeholders/ComingSoonPage'));

function PageFallback() {
  return (
    <div className="min-h-screen bg-obsidian text-parchment flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 rounded-full border-2 border-gold-antique/40 border-t-gold-bright animate-spin" />
        <span className="font-serif text-xs uppercase tracking-[0.25em] text-parchment-muted">
          Sintonizando Nocturna...
        </span>
      </div>
    </div>
  );
}

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageFallback />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: withSuspense(<HomePage />),
    errorElement: <RouteErrorFallback />,
  },
  {
    element: <GuestRoute />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        path: '/login',
        element: withSuspense(<LoginPage />),
      },
      {
        path: '/register',
        element: withSuspense(<RegisterPage />),
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        path: '/jogar',
        element: withSuspense(<PlayEntryPage />),
      },
      {
        path: '/dashboard',
        element: withSuspense(<DashboardPage />),
      },
      {
        path: '/vampire',
        element: withSuspense(<VampireRosterPage />),
      },
      {
        path: '/vampire/criar',
        element: withSuspense(<CreateVampirePage />),
      },
      {
        path: '/personagem/:id/setup-refugio',
        element: withSuspense(<RefugeSetupPage />),
      },
      {
        element: <CharacterSetupGuard />,
        children: [
          {
            path: '/personagem/:id',
            element: withSuspense(<RefugePage />),
          },
          {
            path: '/personagem/:id/mapa',
            element: withSuspense(<MacroMapPage />),
          },
          {
            path: '/personagem/:id/mapa/:zoneId',
            element: withSuspense(<ZoneMapPage />),
          },
          {
            path: '/personagem/:id/ficha',
            element: withSuspense(<CharacterSheetPage />),
          },
          {
            path: '/personagem/:id/arsenal',
            element: withSuspense(<CombatArsenalPage />),
          },
          {
            path: '/personagem/:id/missao-ativa',
            element: withSuspense(<ActiveMissionPage />),
          },
          {
            path: '/personagem/:id/operacoes',
            element: withSuspense(<OperationsBoardPage />),
          },
          {
            path: '/personagem/:id/cronicas',
            element: withSuspense(<ChroniclesPage />),
          },
          {
            path: '/personagem/:id/rumores',
            element: withSuspense(<RumorsPage />),
          },
        ],
      },
      {
        element: <RoleRoute allowedRoles={['MESTRE', 'ADMIN']} />,
        children: [
          {
            path: '/mestre',
            element: withSuspense(<GmStudioPage />),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: withSuspense(<ComingSoonPage mode="not-found" />),
  },
]);
