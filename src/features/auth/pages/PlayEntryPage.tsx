import { Link, Navigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { useRadarLocationsQuery } from '@/features/character/hooks/useCharacterGame';
import { findLocationContext } from '@/features/character/model/radarMapping';
import { useMyVampiresQuery } from '@/features/vampire/api/vampireApi';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useAuthStore } from '@/stores/authStore';

function LoadingView({ label }: { label: string }) {
  return (
    <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
      <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
      <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
        {label}
      </p>
    </div>
  );
}

export default function PlayEntryPage() {
  const user = useAuthStore((state) => state.user);
  const isNarratorOrAdmin = user?.role === 'MESTRE' || user?.role === 'ADMIN';

  const vampiresQuery = useMyVampiresQuery();
  const activeCharacter = vampiresQuery.data?.[0] ?? null;

  const needsMapResolution = Boolean(
    !isNarratorOrAdmin &&
      activeCharacter?.Haven &&
      activeCharacter.currentLocationId &&
      activeCharacter.currentLocationId !== activeCharacter.Haven.locationId,
  );

  const radarQuery = useRadarLocationsQuery(
    needsMapResolution && activeCharacter ? activeCharacter.id : '',
  );

  if (isNarratorOrAdmin) {
    return <Navigate to="/mestre" replace />;
  }

  if (vampiresQuery.isLoading) {
    return <LoadingView label="Localizando sua Crônica em Nocturna..." />;
  }

  if (vampiresQuery.isError) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center px-4">
        <Card variant="blood" className="w-full max-w-md p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
          <h1 className="font-decorative text-xl font-bold text-gold-bright">
            Conexão Interrompida
          </h1>
          <p className="font-lore text-sm text-parchment-warm">
            {extractApiError(
              vampiresQuery.error,
              'Não foi possível consultar seu personagem em Nocturna.',
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Button variant="gold" size="md" onClick={() => void vampiresQuery.refetch()}>
              Tentar Novamente
            </Button>
            <Link to="/dashboard" className={buttonVariants({ variant: 'outline', size: 'md' })}>
              Ir para o Portal
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!activeCharacter) {
    return <Navigate to="/vampire/criar" replace />;
  }

  if (!activeCharacter.Haven) {
    return <Navigate to={`/personagem/${activeCharacter.id}/setup-refugio`} replace />;
  }

  if (needsMapResolution) {
    if (radarQuery.isLoading) {
      return <LoadingView label="Sintonizando Posição no Radar..." />;
    }
    const ctx = findLocationContext(radarQuery.data ?? [], activeCharacter.currentLocationId);
    if (ctx?.zoneSlug) {
      return <Navigate to={`/personagem/${activeCharacter.id}/mapa/${ctx.zoneSlug}`} replace />;
    }
    return <Navigate to={`/personagem/${activeCharacter.id}/mapa`} replace />;
  }

  return <Navigate to={`/personagem/${activeCharacter.id}`} replace />;
}
