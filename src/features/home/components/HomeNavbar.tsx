import { useEffect, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { buttonVariants } from '@/shared/ui/Button';
import { getDefaultAuthRoute, useAuthStore } from '@/stores/authStore';

const navLinks = [
  { label: 'Experimente', href: '#demo' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Nocturna', href: '#cenarios' },
  { label: 'Como Funciona', href: '#como-funciona' },
  { label: 'Sistemas', href: '#sistemas' },
];

export function HomeNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const continueRoute = getDefaultAuthRoute(user?.role);

  useEffect(() => {
    const handleHashChange = () => setMobileOpen(false);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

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

  const handleMobileAnchorClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();
    setMobileOpen(false);
    const targetId = href.replace(/^#/, '');

    window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', href);
      }
    }, 60);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-lead/80 bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#top" aria-label="Voltar ao topo de LiraRPG Nocturna" className="shrink-0">
            <BrandLogo />
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 lg:gap-7 font-serif text-xs uppercase tracking-widest text-parchment-warm"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors duration-200 hover:text-gold-bright focus-visible:outline-none focus-visible:text-gold-bright"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {isAuthenticated && user ? (
              <Link
                to={continueRoute}
                className={buttonVariants({ variant: 'gold', size: 'sm' })}
              >
                Continuar Crônica
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  className={buttonVariants({ variant: 'blood', size: 'sm' })}
                >
                  Criar Conta
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu de navegação"
            aria-controls="mobile-nav-drawer"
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
            key="mobile-drawer-overlay"
            id="mobile-nav-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu Mobile"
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

                <nav className="mt-6 flex flex-col gap-2" aria-label="Links do menu mobile">
                  {navLinks.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(event) => handleMobileAnchorClick(event, item.href)}
                      className="rounded-lg px-3.5 py-2.5 font-serif text-xs uppercase tracking-widest text-parchment-warm hover:bg-obsidian/80 hover:text-gold-bright transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-lead flex flex-col gap-3">
                {isAuthenticated && user ? (
                  <Link
                    to={continueRoute}
                    onClick={() => setMobileOpen(false)}
                    className={buttonVariants({ variant: 'gold', size: 'md', className: 'w-full' })}
                  >
                    Continuar Crônica
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: 'blood', size: 'md', className: 'w-full' })}
                    >
                      Criar Conta Gratuita
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: 'outline', size: 'md', className: 'w-full' })}
                    >
                      Entrar na Crônica
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
