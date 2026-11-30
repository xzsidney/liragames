import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { SectionHeading } from '@/shared/ui/SectionHeading';
import { cn } from '@/shared/lib/cn';

interface SystemPoster {
  id: string;
  image: string;
  imageFocus: string;
  imageAlt: string;
  title: string;
  tagline: string;
  description: string;
  active: boolean;
  accentText: string;
  borderClass: string;
}

const systems: SystemPoster[] = [
  {
    id: 'vampire',
    image: '/images/vampire.png',
    imageFocus: 'object-top',
    imageAlt: 'Arte de Vampiro: A Máscara V5 em rua gótica noturna',
    title: 'Vampiro: A Máscara V5',
    tagline: 'Presas, Política & A Besta',
    description:
      'Sistema completo já disponível: Dados de Fome, Livro-Jogo Solo, Radar dos 48 distritos, Mercado Negro, Refúgios e GM Studio.',
    active: true,
    accentText: 'text-red-400',
    borderClass: 'gold-border-accent hover:border-gold-bright/80',
  },
  {
    id: 'werewolf',
    image: '/images/werewolf.png',
    imageFocus: 'object-center',
    imageAlt: 'Arte de Lobisomem: O Apocalipse sob lua cheia na floresta',
    title: 'Lobisomem: O Apocalipse',
    tagline: 'Fúria, Espiritualidade & Gaia',
    description:
      'Matilhas Garou defendendo o Caern da Serra da Cantareira contra a corrupção industrial da Pentex e incursões na Umbra.',
    active: false,
    accentText: 'text-emerald-400',
    borderClass: 'border border-lead hover:border-emerald-500/45',
  },
  {
    id: 'mage',
    image: '/images/mage.png',
    imageFocus: 'object-center',
    imageAlt: 'Arte de Mago: A Ascensão conjurando runas violetas',
    title: 'Mago: A Ascensão',
    tagline: 'Vontade, Paradoxo & Realidade',
    description:
      'A guerra invisível pelo Consenso entre as Tradições Místicas e a União Tecnocrática nos eixos financeiros e digitais de Nocturna.',
    active: false,
    accentText: 'text-purple-300',
    borderClass: 'border border-lead hover:border-purple-400/45',
  },
  {
    id: 'hunter',
    image: '/images/hunter.png',
    imageFocus: 'object-top',
    imageAlt: 'Arte de Caçador: A Revanche vigiando beco urbano',
    title: 'Caçador: A Revanche',
    tagline: 'Vigília, Fé & Resistência Mortal',
    description:
      'Células de mortais nas periferias que enxergaram a verdade por trás do véu e lutam para proteger suas comunidades dos monstros.',
    active: false,
    accentText: 'text-amber-400',
    borderClass: 'border border-lead hover:border-amber-400/45',
  },
];

export function SystemsShowcaseSection() {
  return (
    <section
      id="sistemas"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="Expansão Multi-Universo"
        title="Sistemas do Mundo das Trevas"
        subtitle="O motor do LiraRPG foi projetado em fases modulares: iniciamos com a experiência completa dos Membros em Nocturna e expandiremos progressivamente para os demais habitantes das sombras."
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {systems.map((sys, index) => (
          <motion.article
            key={sys.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: index * 0.08 }}
            className={cn(
              'group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-charcoal transition-all duration-300 hover:-translate-y-1',
              sys.borderClass,
            )}
          >
            {/* Imagem Pôster */}
            <div className="relative aspect-square w-full overflow-hidden bg-obsidian">
              <img
                src={sys.image}
                alt={sys.imageAlt}
                className={cn(
                  'h-full w-full object-cover transition-all duration-500 group-hover:scale-105',
                  sys.imageFocus,
                  sys.active
                    ? 'saturate-110 contrast-105'
                    : 'grayscale-[68%] opacity-80 group-hover:grayscale-0 group-hover:opacity-100',
                )}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/25 to-transparent" />

              <div className="absolute top-3.5 left-3.5">
                {sys.active ? (
                  <Badge variant="active" pulseDot>
                    Núcleo Ativo
                  </Badge>
                ) : (
                  <Badge variant="muted">Em Desenvolvimento</Badge>
                )}
              </div>
            </div>

            {/* Corpo do Pôster */}
            <div className="flex flex-1 flex-col justify-between p-6 pt-3">
              <div>
                <h3
                  className={cn(
                    'font-serif text-lg font-bold mb-1',
                    sys.active ? 'text-gold-bright' : 'text-parchment',
                  )}
                >
                  {sys.title}
                </h3>
                <p className={cn('font-sans text-xs font-semibold mb-3', sys.accentText)}>
                  {sys.tagline}
                </p>
                <p
                  className={cn(
                    'font-lore text-xs sm:text-sm leading-relaxed',
                    sys.active ? 'text-parchment-warm' : 'text-parchment-muted',
                  )}
                >
                  {sys.description}
                </p>
              </div>

              {sys.active ? (
                <div className="mt-5 pt-4 border-t border-lead/80">
                  <Link
                    to="/register"
                    className={buttonVariants({
                      variant: 'blood',
                      size: 'sm',
                      className: 'w-full',
                    })}
                  >
                    Criar Meu Vampiro →
                  </Link>
                </div>
              ) : (
                <div className="mt-5 pt-4 border-t border-lead/60">
                  <span className="font-sans text-[11px] uppercase tracking-wider text-parchment-muted/80">
                    Roadmap pós-Vampiro CORE
                  </span>
                </div>
              )}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
