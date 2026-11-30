import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { Card } from '@/shared/ui/Card';

export interface AuthLayoutProps {
  activeTab: 'login' | 'register';
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ activeTab, title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen bg-obsidian text-parchment flex flex-col justify-between overflow-hidden">
      {/* Aura atmosférica */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(138,3,3,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(201,168,76,0.08),transparent_60%)]"
        aria-hidden="true"
      />

      {/* Topo */}
      <header className="relative z-10 border-b border-lead/70 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" aria-label="LiraRPG Nocturna Home">
            <BrandLogo compact />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 font-serif text-xs uppercase tracking-widest text-parchment-warm hover:text-gold-bright transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para a Vitrine
          </Link>
        </div>
      </header>

      {/* Container Principal */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid w-full grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Painel Editorial / Arte Esquerda (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5">
            <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-gold-antique/45 bg-charcoal shadow-[0_24px_60px_-16px_rgba(0,0,0,0.95)]">
              <img
                src="/images/vampire.png"
                alt="Membro em rua noturna de Nocturna"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/35" />

              <div className="relative z-10 p-7">
                <Badge variant="blood" pulseDot>
                  Nocturna • Ciclo 20:00–06:00
                </Badge>
              </div>

              <div className="relative z-10 p-7 pt-20">
                <p className="font-decorative text-xl font-bold text-gold-bright leading-snug">
                  “Em Nocturna, a noite não espera os hesitantes.”
                </p>
                <p className="mt-3 font-lore text-sm text-parchment-warm leading-relaxed">
                  Acesse sua crônica solo de Vampiro: A Máscara V5, despache incursões táticas ou
                  abra o GM Studio para governar os 48 distritos da metrópole.
                </p>
              </div>
            </div>
          </div>

          {/* Card de Formulário Direita */}
          <div className="lg:col-span-7 flex items-center">
            <Card variant="accent" className="w-full p-6 sm:p-10 bg-charcoal/95">
              {/* Switcher Entrar / Criar Conta */}
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-lead bg-obsidian p-1 mb-7">
                <Link
                  to="/login"
                  className={cn(
                    'rounded-lg py-2.5 text-center font-serif text-xs font-bold uppercase tracking-widest transition-all',
                    activeTab === 'login'
                      ? 'bg-blood text-white shadow-[0_0_16px_rgba(138,3,3,0.45)]'
                      : 'text-parchment-muted hover:text-gold-bright',
                  )}
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    'rounded-lg py-2.5 text-center font-serif text-xs font-bold uppercase tracking-widest transition-all',
                    activeTab === 'register'
                      ? 'bg-blood text-white shadow-[0_0_16px_rgba(138,3,3,0.45)]'
                      : 'text-parchment-muted hover:text-gold-bright',
                  )}
                >
                  Criar Conta
                </Link>
              </div>

              <div className="mb-6">
                <h1 className="font-decorative text-2xl sm:text-3xl font-bold text-gold-bright">
                  {title}
                </h1>
                <p className="mt-1.5 font-lore text-sm text-parchment-muted">{subtitle}</p>
              </div>

              {children}
            </Card>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-lead/60 py-4 px-4 text-center font-sans text-xs text-parchment-muted">
        LiraRPG • Nocturna: Fronteiras Ocultas — Conexão Segura com api.liragames.com.br
      </footer>
    </div>
  );
}
