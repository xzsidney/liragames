import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export function FinalCtaSection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
      >
        <Card
          variant="accent"
          className="relative overflow-hidden bg-gradient-to-b from-charcoal to-obsidian p-8 sm:p-14 text-center"
        >
          {/* Glow carmesim e dourado */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(138,3,3,0.22),transparent_68%)]"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <span className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-red-400 block mb-3">
              A Noite Cai Sobre Nocturna
            </span>
            <h2 className="font-decorative text-2xl sm:text-4xl font-bold text-gold-bright leading-tight mb-4">
              Entre nas Sombras Antes do Amanhecer (06:00)
            </h2>
            <p className="font-lore text-sm sm:text-base text-parchment-warm max-w-2xl mx-auto mb-8 leading-relaxed">
              Crie sua conta gratuitamente para despertar como um Membro na metrópole maldita ou
              acesse sua conta existente para continuar sua jornada antes que o sol nasça às 06:00.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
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
                Entrar no Sistema
              </Link>
            </div>
          </div>
        </Card>
      </motion.div>
    </section>
  );
}
