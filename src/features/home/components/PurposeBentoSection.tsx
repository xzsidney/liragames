import { motion } from 'framer-motion';
import { Clock, Layers, Moon, Sparkles } from 'lucide-react';
import { Card } from '@/shared/ui/Card';
import { SectionHeading } from '@/shared/ui/SectionHeading';

const nightMilestones = [
  { time: '20:00', label: 'Despertar no Refúgio', state: 'active' },
  { time: '22:30', label: 'Incursão AFK (15 min)', state: 'active' },
  { time: '01:00', label: 'Cena Livro-Jogo V5', state: 'highlight' },
  { time: '04:00', label: 'Caçada / Hemocentro', state: 'muted' },
  { time: '06:00', label: 'Amanhecer Letal', state: 'danger' },
];

const creationSteps = [
  { step: '01', label: 'Identidade' },
  { step: '02', label: 'Abraço' },
  { step: '03', label: 'Senhor' },
  { step: '04', label: 'Predador' },
  { step: '05', label: 'Filosofia' },
  { step: '06', label: 'Despertar' },
];

export function PurposeBentoSection() {
  return (
    <section
      id="sobre"
      className="mx-auto max-w-7xl border-b border-lead px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="O Propósito da Plataforma"
        title="O Que é e Para Que Serve o LiraRPG"
        subtitle="Reunir um grupo adulto por cinco horas toda semana tornou-se o maior inimigo do RPG de mesa. O LiraRPG nasceu para transformar a profundidade narrativa do horror pessoal em um ecossistema persistente de bolso, acessível no celular ou no computador a qualquer hora."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Card Principal (7 cols): Aventura no Seu Tempo + Linha do Tempo Noturna */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7"
        >
          <Card variant="gold" className="flex h-full flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-antique/45 bg-obsidian text-gold-bright">
                  <Clock className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-antique/35 bg-obsidian px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-gold-bright">
                  <Moon className="h-3.5 w-3.5" />
                  5–15 min + AFK
                </span>
              </div>

              <h3 className="font-serif text-xl font-bold text-parchment">
                Aventura no Seu Tempo
              </h3>
              <p className="mt-3 font-lore text-sm sm:text-base leading-relaxed text-parchment-muted">
                Avance sua história no intervalo do trabalho ou antes de dormir. Combine capítulos
                interativos estilo Livro-Jogo com incursões táticas assíncronas que progridem mesmo
                enquanto você está offline.
              </p>
            </div>

            {/* Mini Linha do Tempo do Relógio Noturno */}
            <div className="mt-7 rounded-xl border border-lead bg-obsidian/90 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between font-sans text-[11px] uppercase tracking-wider text-parchment-muted">
                <span>Ciclo da Noite em Nocturna</span>
                <span className="text-gold-bright font-semibold">20:00 → 06:00</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {nightMilestones.map((item) => (
                  <div
                    key={item.time}
                    className={`rounded-lg border px-2.5 py-2.5 transition-colors ${
                      item.state === 'highlight'
                        ? 'border-gold-antique/60 bg-gold-antique/10'
                        : item.state === 'danger'
                          ? 'border-blood/70 bg-blood-deep/40'
                          : 'border-lead bg-charcoal/80'
                    }`}
                  >
                    <span
                      className={`font-serif text-xs font-bold block ${
                        item.state === 'danger'
                          ? 'text-red-300'
                          : item.state === 'highlight'
                            ? 'text-gold-bright'
                            : 'text-parchment'
                      }`}
                    >
                      {item.time}
                    </span>
                    <span className="mt-1 block font-sans text-[11px] leading-snug text-parchment-muted">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Card 2 (5 cols): Criação Lore-First + 6 Passos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-5"
        >
          <Card variant="blood" className="flex h-full flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blood/60 bg-obsidian text-red-400">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-blood/60 bg-blood-deep/70 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-red-200">
                  6 Passos Guiados
                </span>
              </div>

              <h3 className="font-serif text-xl font-bold text-parchment">
                Criação Lore-First
              </h3>
              <p className="mt-3 font-lore text-sm sm:text-base leading-relaxed text-parchment-muted">
                Esqueça planilhas burocráticas e cálculos exaustivos. Crie seu personagem por meio de
                escolhas narrativas, histórico mortal e arquétipos de predador, enquanto o sistema
                mantém sua ficha fiel às regras oficiais.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {creationSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-lead bg-obsidian/90 px-3 py-2.5"
                >
                  <span className="font-sans text-[10px] font-bold tracking-widest text-red-400 block">
                    PASSO {item.step}
                  </span>
                  <span className="mt-0.5 font-serif text-xs font-semibold text-parchment block">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Card 3 (12 cols): Mundo Vivo Persistente + Medidores V5 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="lg:col-span-12"
        >
          <Card variant="default" className="p-6 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-antique/45 bg-obsidian text-gold-bright">
                    <Layers className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-parchment">
                    Mundo Vivo Persistente
                  </h3>
                </div>
                <p className="font-lore text-sm sm:text-base leading-relaxed text-parchment-muted">
                  Cada decisão altera Fome, Humanidade, recursos e reputação nos bairros. Falhas
                  críticas e quebras da Máscara deixam cicatrizes duradouras e alimentam a pressão
                  sobre toda a cidade de Nocturna.
                </p>
              </div>

              {/* Painel de Medidores V5 */}
              <div className="lg:col-span-5 rounded-xl border border-lead bg-obsidian/90 p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between font-sans text-xs mb-1.5">
                    <span className="uppercase tracking-wider text-red-300 font-semibold">
                      Fome (Hunger)
                    </span>
                    <span className="text-parchment-muted">2 / 5</span>
                  </div>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span
                        key={i}
                        className={`h-3.5 flex-1 rounded-sm border ${
                          i <= 2
                            ? 'bg-blood border-red-400/70 shadow-[0_0_8px_rgba(184,15,10,0.45)]'
                            : 'bg-charcoal border-lead'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-sans text-xs mb-1.5">
                    <span className="uppercase tracking-wider text-gold-bright font-semibold">
                      Força de Vontade
                    </span>
                    <span className="text-parchment-muted">5 / 7</span>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                      <span
                        key={i}
                        className={`h-3 flex-1 rounded-sm border ${
                          i <= 5
                            ? 'bg-gold-antique/80 border-gold-bright/70'
                            : 'bg-surface border-lead relative after:absolute after:inset-0 after:m-auto after:h-px after:w-2.5 after:rotate-45 after:bg-red-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-sans text-xs mb-1.5">
                    <span className="uppercase tracking-wider text-parchment font-semibold">
                      Humanidade
                    </span>
                    <span className="text-parchment-muted">7 / 10 (1 Mácula)</span>
                  </div>
                  <div className="flex gap-1.5">
                    {Array.from({ length: 10 }, (_, idx) => {
                      const pos = idx + 1;
                      const filled = pos <= 7;
                      const stained = pos === 10;
                      return (
                        <span
                          key={pos}
                          className={`h-3 flex-1 rounded-sm border ${
                            filled
                              ? 'bg-parchment/85 border-parchment'
                              : stained
                                ? 'bg-blood-deep border-red-500/70'
                                : 'bg-charcoal border-lead'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
