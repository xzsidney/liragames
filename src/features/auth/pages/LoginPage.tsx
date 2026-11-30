import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';
import { extractApiError, loginRequest } from '@/features/auth/api/authApi';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { getDefaultAuthRoute, useAuthStore } from '@/stores/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: ({ token, user }) => {
      login(token, user);
      const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      const target =
        fromPath && !['/login', '/register'].includes(fromPath)
          ? fromPath
          : getDefaultAuthRoute(user.role);
      navigate(target, { replace: true });
    },
    onError: (error) => {
      setServerError(extractApiError(error, 'Email ou senha inválidos.'));
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Informe um endereço de e-mail válido.';
    }
    if (!password) {
      nextErrors.password = 'Informe sua senha.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    loginMutation.mutate({ email: trimmedEmail, password });
  };

  return (
    <AuthLayout
      activeTab="login"
      title="Entrar na Crônica"
      subtitle="Identifique-se para acessar seus personagens em Nocturna ou o Estúdio do Narrador."
    >
      {serverError && (
        <AlertBanner
          variant="error"
          onDismiss={() => setServerError(null)}
          className="mb-5"
        >
          {serverError}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Input
          label="E-mail"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="membro@nocturna.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          label="Senha"
          type={showPassword ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          leftIcon={<KeyRound className="h-4 w-4" />}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              className="rounded-lg p-1.5 text-parchment-muted hover:text-gold-bright transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <Button
          type="submit"
          variant="blood"
          size="lg"
          disabled={loginMutation.isPending}
          className="w-full"
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Abrindo Portões...
            </>
          ) : (
            'Entrar em Nocturna'
          )}
        </Button>
      </form>

      <p className="mt-6 text-center font-sans text-xs text-parchment-muted">
        Ainda não despertou na metrópole?{' '}
        <Link to="/register" className="font-semibold text-gold-bright hover:underline">
          Criar conta gratuita
        </Link>
      </p>
    </AuthLayout>
  );
}
