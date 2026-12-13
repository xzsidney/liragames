import { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, ShieldAlert } from 'lucide-react';
import { fetchProfileRequest } from '@/features/auth/api/authApi';
import { useCharacterDetailQuery } from '@/features/character/hooks/useCharacterGame';
import { AppShell } from '@/shared/layout/AppShell';
import type { UserRole } from '@/shared/types/auth';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { getDefaultAuthRoute, useAuthStore } from '@/stores/authStore';

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, token, user, setUser } = useAuthStore();

  const profileQuery = useQuery({
    queryKey: ['auth-profile', token],
    queryFn: fetchProfileRequest,
    enabled: Boolean(isAuthenticated && token),
    retry: false,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (profileQuery.data && user) {
      const incoming = profileQuery.data;
      const nextRole = incoming.role ?? user.role;
      if (
        incoming.name !== user.name ||
        incoming.email !== user.email ||
        nextRole !== user.role
      ) {
        setUser({
          ...user,
          id: incoming.id || user.id,
          name: incoming.name || user.name,
          email: incoming.email || user.email,
          createdAt: incoming.createdAt ?? user.createdAt,
          role: nextRole,
        });
      }
    }
  }, [profileQuery.data, setUser, user]);

  if (!isAuthenticated || !token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, token, user } = useAuthStore();

  if (isAuthenticated && token && user) {
    return <Navigate to={getDefaultAuthRoute(user.role)} replace />;
  }

  return <Outlet />;
}

export function RoleRoute({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const user = useAuthStore((state) => state.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <AppShell>
        <div className="mx-auto flex max-w-xl items-center justify-center px-4 py-20 sm:px-6">
          <Card variant="accent" className="w-full p-8 text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-blood/60 bg-obsidian text-red-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <Badge variant="blood" className="mb-4">
              Acesso Restrito
            </Badge>
            <h1 className="font-decorative text-2xl font-bold text-gold-bright">
              Área Exclusiva do Narrador
            </h1>
            <p className="mt-3 font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
              Seu perfil atual (<strong className="text-parchment">{user?.role ?? 'Visitante'}</strong>)
              não possui permissão para acessar o GM Studio.
            </p>
            <div className="mt-7">
              <Link
                to="/dashboard"
                className={buttonVariants({ variant: 'gold', size: 'md' })}
              >
                Voltar ao Portal do Jogador
              </Link>
            </div>
          </Card>
        </div>
      </AppShell>
    );
  }

  return <Outlet />;
}

export function CharacterSetupGuard() {
  const { id: characterId = '' } = useParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const isNarratorOrAdmin = user?.role === 'MESTRE' || user?.role === 'ADMIN';

  const characterQuery = useCharacterDetailQuery(characterId);

  if (isNarratorOrAdmin || !characterId) {
    return <Outlet />;
  }

  if (characterQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Verificando Refúgio do Membro...
        </p>
      </div>
    );
  }

  if (characterQuery.data && !characterQuery.data.Haven) {
    return <Navigate to={`/personagem/${characterId}/setup-refugio`} replace />;
  }

  return <Outlet />;
}
