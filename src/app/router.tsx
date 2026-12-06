import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import {
  CharacterSetupGuard,
  GuestRoute,
  ProtectedRoute,
  RoleRoute,
} from '@/features/auth/components/RouteGuards';

const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const PlayEntryPage = lazy(() => import('@/features/auth/pages/PlayEntryPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const VampireRosterPage = lazy(() => import('@/features/vampire/pages/VampireRosterPage'));
const CreateVampirePage = lazy(() => import('@/features/character-creation/pages/CreateVampirePage'));
const RefugeSetupPage = lazy(() => import('@/features/refuge/pages/RefugeSetupPage'));
const RefugePage = lazy(() => import('@/features/refuge/pages/RefugePage'));
const MacroMapPage = lazy(() => import('@/features/map/pages/MacroMapPage'));
const ZoneMapPage = lazy(() => import('@/features/map/pages/ZoneMapPage'));
const CharacterSheetPage = lazy(() => import('@/features/sheet/pages/CharacterSheetPage'));
const CombatArsenalPage = lazy(() => import('@/features/combat/pages/CombatArsenalPage'));
const ActiveMissionPage = lazy(() => import('@/features/missions/pages/ActiveMissionPage'));
const OperationsBoardPage = lazy(() => import('@/features/missions/pages/OperationsBoardPage'));
const ChroniclesPage = lazy(() => import('@/features/chronicles/pages/ChroniclesPage'));
const RumorsPage = lazy(() => import('@/features/rumors/pages/RumorsPage'));
const GmStudioPage = lazy(() => import('@/features/gm/pages/GmStudioPage'));
const ComingSoonPage = lazy(() => import('@/features/placeholders/ComingSoonPage'));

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
  },
  {
    element: <GuestRoute />,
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
