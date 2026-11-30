import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';

const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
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
    path: '/login',
    element: withSuspense(<ComingSoonPage mode="login" />),
  },
  {
    path: '/register',
    element: withSuspense(<ComingSoonPage mode="register" />),
  },
  {
    path: '/dashboard',
    element: withSuspense(<ComingSoonPage mode="dashboard" />),
  },
  {
    path: '/mestre',
    element: withSuspense(<ComingSoonPage mode="mestre" />),
  },
  {
    path: '*',
    element: withSuspense(<ComingSoonPage mode="not-found" />),
  },
]);
