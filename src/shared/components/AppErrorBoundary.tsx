import { Component, type ErrorInfo, type ReactNode } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado na interface.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[AppErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <ErrorFallbackView
        title="Interrupção nas Sombras"
        description="Ocorreu uma falha inesperada ao renderizar esta cena de Nocturna."
        detail={this.state.message}
      />
    );
  }
}

export function RouteErrorFallback() {
  const error = useRouteError();
  let detail = 'Erro inesperado de navegação.';

  if (isRouteErrorResponse(error)) {
    detail = `${error.status} — ${error.statusText || 'Rota indisponível'}`;
  } else if (error instanceof Error) {
    detail = error.message;
  }

  return (
    <ErrorFallbackView
      title="Falha ao Carregar Cena"
      description="Não foi possível carregar este módulo. Você pode recarregar a página ou retornar ao início."
      detail={detail}
    />
  );
}

function ErrorFallbackView({
  title,
  description,
  detail,
}: {
  title: string;
  description: string;
  detail?: string;
}) {
  return (
    <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-blood/60 bg-charcoal p-7 text-center shadow-[0_24px_65px_rgba(0,0,0,0.9)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-blood/60 bg-obsidian text-red-400">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-decorative text-xl font-bold text-gold-bright">{title}</h1>
        <p className="mt-2 font-lore text-sm text-parchment-warm leading-relaxed">
          {description}
        </p>
        {detail && (
          <p className="mt-3 rounded-lg border border-lead bg-obsidian/70 px-3 py-2 font-mono text-[11px] text-parchment-muted break-words">
            {detail}
          </p>
        )}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold-antique px-4 py-2.5 font-serif text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-bright transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Recarregar
          </button>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-lead bg-obsidian px-4 py-2.5 font-serif text-xs font-bold uppercase tracking-wider text-parchment hover:border-gold-antique/60 transition-colors cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Início
          </button>
        </div>
      </div>
    </div>
  );
}
