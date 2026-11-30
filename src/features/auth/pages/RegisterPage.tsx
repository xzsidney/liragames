import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, KeyRound, Loader2, Mail, User } from 'lucide-react';
import { extractApiError, registerRequest } from '@/features/auth/api/authApi';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { getDefaultAuthRoute, useAuthStore } from '@/stores/authStore';

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const registerMutation = useMutation({
    mutationFn: registerRequest,
    onSuccess: ({ token, user }) => {
      login(token, user);
      navigate(getDefaultAuthRoute(user.role), {
        replace: true,
        state: { welcome: true },
      });
    },
    onError: (error) => {
      setServerError(extractApiError(error, 'Não foi possível criar sua conta.'));
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const nextErrors: RegisterFieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Nome deve ter pelo menos 2 caracteres.';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Informe um endereço de e-mail válido.';
    }
    if (password.length < 6) {
      nextErrors.password = 'A senha deve ter pelo menos 6 caracteres.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'As senhas não coincidem.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    registerMutation.mutate({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });
  };

  return (
    <AuthLayout
      activeTab="register"
      title="Despertar em Nocturna"
      subtitle="Crie sua conta gratuita para iniciar sua crônica solo em Vampiro: A Máscara V5."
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

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Nome ou Apelido"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Seu nome na crônica"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
          leftIcon={<User className="h-4 w-4" />}
        />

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
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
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

        <Input
          label="Confirmar Senha"
          type={showPassword ? 'text' : 'password'}
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repita a senha"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          leftIcon={<KeyRound className="h-4 w-4" />}
        />

        <Button
          type="submit"
          variant="blood"
          size="lg"
          disabled={registerMutation.isPending}
          className="w-full mt-2"
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Selando o Abraço...
            </>
          ) : (
            'Criar Conta Gratuita'
          )}
        </Button>
      </form>

      <p className="mt-6 text-center font-sans text-xs text-parchment-muted">
        Já possui uma conta ativa?{' '}
        <Link to="/login" className="font-semibold text-gold-bright hover:underline">
          Entrar no sistema
        </Link>
      </p>
    </AuthLayout>
  );
}
