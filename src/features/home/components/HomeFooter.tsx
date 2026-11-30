import { Link } from 'react-router-dom';
import { BrandLogo } from '@/shared/ui/BrandLogo';

const footerLinks = [
  { label: 'Experimente', href: '#demo', isRoute: false },
  { label: 'Sobre', href: '#sobre', isRoute: false },
  { label: 'Nocturna', href: '#cenarios', isRoute: false },
  { label: 'Como Funciona', href: '#como-funciona', isRoute: false },
  { label: 'Sistemas', href: '#sistemas', isRoute: false },
  { label: 'Entrar', href: '/login', isRoute: true },
  { label: 'Criar Conta', href: '/register', isRoute: true },
];

export function HomeFooter() {
  return (
    <footer className="mt-8 border-t border-lead bg-obsidian/95 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <a href="#top" className="w-fit">
            <BrandLogo compact showSubtitle={false} />
          </a>

          <nav
            aria-label="Links do rodapé"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 font-serif text-xs uppercase tracking-wider text-parchment-muted"
          >
            {footerLinks.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.label}
                  to={item.href}
                  className="hover:text-gold-bright transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="hover:text-gold-bright transition-colors"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-lead/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-sans text-xs text-parchment-muted">
            © {new Date().getFullYear()} LiraRPG • Nocturna: Fronteiras Ocultas
          </p>
          <p className="font-sans text-xs text-parchment-muted/85 max-w-2xl sm:text-right leading-relaxed">
            Plataforma independente de RPG assíncrono. Vampire: The Masquerade e World of Darkness
            são marcas registradas da Paradox Interactive AB.
          </p>
        </div>
      </div>
    </footer>
  );
}
