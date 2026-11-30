import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Crown, ExternalLink, LogOut, Menu, Skull, User, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { Button } from '@/shared/ui/Button';
import { useAuthStore } from '@/stores/authStore';

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const canAccessGm = user?.role === 'MESTRE' || user?.role === 'ADMIN';

  const navItems = [
    { label: 'Portal', to: '/dashboard', icon: Compass, end: true },
    { label: 'Vampiros', to: '/vampire', icon: Skull, end: false },
    ...(canAccessGm
      ? [{ label: 'GM Studio', to: '/mestre', icon: Crown, end: false }]
      : []),
  ];

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-obsidian text-parchment flex flex-col">
      <header className="sticky top-0 z-40 border-b border-lead/85 bg-obsidian/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/dashboard" aria-label="Ir para o Portal LiraRPG" className="shrink-0">
              <BrandLogo compact />
            </Link>

            <nav aria-label="Navegação autenticada" className="hidden md:flex items-center gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-serif text-xs uppercase tracking-widest transition-colors',
                        isActive
                          ? 'bg-gold-antique/15 text-gold-bright border border-gold-antique/45'
                          : 'text-parchment-warm hover:bg-charcoal hover:text-gold-bright border border-transparent',
                      )
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </NavLink>
                );
              })}

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-sans text-xs text-parchment-muted hover:text-parchment transition-colors"
              >
                Vitrine
                <ExternalLink className="h-3 w-3" />
              </Link>
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2.5 rounded-xl border border-lead bg-charcoal/85 px-3 py-1.5">
                <User className="h-3.5 w-3.5 text-gold-antique" />
                <span className="max-w-[140px] truncate font-sans text-xs font-medium text-parchment">
                  {user.name}
                </span>
                <Badge
                  variant={canAccessGm ? 'gold' : 'blood'}
                  className="px-2 py-0.5 text-[10px]"
                >
                  {user.role}
                </Badge>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              aria-label="Sair da conta"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu do painel"
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-lead bg-charcoal text-parchment hover:border-gold-antique/60 hover:text-gold-bright transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="app-shell-mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu do Painel"
          >
            <div
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-obsidian/80 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="fixed right-0 top-0 bottom-0 flex w-72 max-w-[85vw] flex-col justify-between border-l border-gold-antique/30 bg-charcoal p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-lead">
                  <BrandLogo showSubtitle={false} compact />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Fechar menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-lead bg-obsidian text-parchment-muted hover:text-gold-bright transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {user && (
                  <div className="mt-5 rounded-xl border border-lead bg-obsidian/90 p-3.5">
                    <p className="font-serif text-sm font-bold text-parchment truncate">
                      {user.name}
                    </p>
                    <p className="font-sans text-xs text-parchment-muted truncate mt-0.5">
                      {user.email}
                    </p>
                    <Badge
                      variant={canAccessGm ? 'gold' : 'blood'}
                      className="mt-2.5 px-2.5 py-0.5 text-[10px]"
                    >
                      {user.role}
                    </Badge>
                  </div>
                )}

                <nav className="mt-5 flex flex-col gap-1.5" aria-label="Navegação mobile">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 font-serif text-xs uppercase tracking-widest transition-colors',
                            isActive
                              ? 'bg-gold-antique/15 text-gold-bright border border-gold-antique/45'
                              : 'text-parchment-warm hover:bg-obsidian/80 hover:text-gold-bright',
                          )
                        }
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </NavLink>
                    );
                  })}

                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 font-sans text-xs text-parchment-muted hover:bg-obsidian/80 hover:text-parchment transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Vitrine Pública
                  </Link>
                </nav>
              </div>

              <div className="pt-5 border-t border-lead">
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleLogout}
                  className="w-full"
                >
                  <LogOut className="h-4 w-4" />
                  Sair da Conta
                </Button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-lead/70 bg-obsidian/95 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 font-sans text-xs text-parchment-muted">
          <span>LiraRPG • Nocturna: Fronteiras Ocultas</span>
          <span>Motor Vampiro: A Máscara V5 (CORE)</span>
        </div>
      </footer>
    </div>
  );
}
