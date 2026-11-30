import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, Clock, Compass, Crown, Dices } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';

const pillars = [
  {
    icon: Clock,
    value: '5–15 min',
    label: 'Sessões diárias solo',
    accent: 'text-gold-bright',
  },
  {
    icon: Compass,
    value: '48 Distritos',
    label: 'Radar com Névoa de Guerra',
    accent: 'text-parchment',
  },
  {
    icon: Dices,
    value: 'Regras V5',
    label: 'Dados de Fome & Besta nativos',
    accent: 'text-red-300',
  },
  {
    icon: Crown,
    value: 'GM Studio',
    label: 'Painel completo do Narrador',
    accent: 'text-gold-antique',
  },
];

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-lead bg-obsidian pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Mobile background art (sutil com contraste alto) */}
      <div className="pointer-events-none absolute inset-0 lg:hidden" aria-hidden="true">
        <img
          src="/images/vampire.png"
          alt=""
          className="h-full w-full object-cover object-top opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/90 to-obsidian" />
      </div>

      {/* Aura carmesim atmosférica */}
      <div
        className="pointer-events-none absolute -top-10 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-blood/16 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Coluna Editorial Esquerda */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <div className="mb-7 flex justify-center lg:justify-start">
              <Badge variant="blood" pulseDot className="bg-charcoal/95 border-gold-antique/45 text-gold-bright">
                NOCTURNA • CICLO NOTURNO 20:00–06:00 • AMEAÇA SI: NÍVEL 4
              </Badge>
            </div>

            <h1 className="font-decorative text-3xl sm:text-5xl xl:text-[54px] font-black leading-[1.13] tracking-wide text-gold-bright">
              Nocturna: Fronteiras Ocultas —{' '}
              <span className="block sm:inline text-parchment">
                O Mundo das Trevas no seu ritmo
              </span>
            </h1>

            <p className="mt-6 max-w-2xl mx-auto lg:mx-0 font-lore text-base sm:text-xl leading-relaxed text-parchment-warm">
              O <strong className="font-semibold text-parchment">LiraRPG</strong> é um{' '}
              <em className="text-gold-bright">Motor de Mundo Vivo (Living World Engine)</em>{' '}
              assíncrono que permite viver crônicas solo intensas em sessões curtas de{' '}
              <strong className="text-parchment">5 a 15 minutos por dia</strong>, ou orquestrar
              campanhas inteiras como Narrador — sem depender das agendas impossíveis de uma mesa
              tradicional.
            </p>

            {/* CTAs Principais */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/register"
                className={buttonVariants({
                  variant: 'blood',
                  size: 'lg',
                  className: 'w-full sm:w-auto',
                })}
              >
                Criar Conta Gratuita
              </Link>
              <Link
                to="/login"
                className={buttonVariants({
                  variant: 'gold',
                  size: 'lg',
                  className: 'w-full sm:w-auto',
                })}
              >
                Entrar na Crônica
              </Link>
            </div>

            <div className="mt-6 flex justify-center lg:justify-start">
              <a
                href="#demo"
                className="inline-flex items-center gap-2 font-serif text-xs uppercase tracking-[0.2em] text-parchment-muted hover:text-gold-bright transition-colors"
              >
                <span>Testar o Motor Abaixo</span>
                <ArrowDown className="h-3.5 w-3.5 text-gold-antique" />
              </a>
            </div>
          </motion.div>

          {/* Composição Artística Direita (Desktop) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
            className="hidden lg:block lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[440px]">
              {/* Glow carmesim atrás da moldura */}
              <div
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-blood/35 via-transparent to-gold-antique/20 blur-2xl"
                aria-hidden="true"
              />

              <div className="relative overflow-hidden rounded-2xl border border-gold-antique/50 bg-charcoal shadow-[0_25px_65px_-18px_rgba(0,0,0,0.95)]">
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <img
                    src="/images/vampire.png"
                    alt="Vampiro em rua gótica chuvosa de Nocturna diante do letreiro Blood Rose Bar"
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />

                  {/* Máscaras de degradê integrando com #0D0D0F */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian/45 via-transparent to-obsidian/30" />

                  {/* Selo interno de status */}
                  <div className="absolute inset-x-4 bottom-4 rounded-xl border border-gold-antique/35 bg-obsidian/88 p-3.5 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-antique">
                        Crônica Principal • V5
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Online
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-sm font-bold text-parchment">
                      Blood Rose Bar • Zona Central
                    </p>
                    <p className="mt-0.5 font-lore text-xs text-parchment-muted">
                      Território neutro sob o Édito do Sangue Limpo
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Faixa Inferior: 4 Pilares */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-14 pt-8 border-t border-lead/80 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.value}
                className="flex items-center gap-3.5 rounded-xl border border-lead/80 bg-charcoal/70 px-4 py-3.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gold-antique/35 bg-obsidian text-gold-bright">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <span className={`font-serif text-base sm:text-lg font-bold block leading-tight ${pillar.accent}`}>
                    {pillar.value}
                  </span>
                  <span className="font-sans text-xs text-parchment-muted block truncate">
                    {pillar.label}
                  </span>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
