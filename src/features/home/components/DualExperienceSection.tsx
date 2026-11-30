import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { SectionHeading } from '@/shared/ui/SectionHeading';

const playerFeatures = [
  {
    title: 'Crônicas Narrativas (Livro-Jogo V5)',
    description:
      'Histórias ramificadas com testes mecânicos reais de Atributo + Habilidade e Dados de Fome, suportando Críticos Despudorados e Falhas Bestiais.',
  },
  {
    title: 'Radar Tático & Névoa de Guerra',
    description:
      'Explore os 48 distritos de Nocturna, investigue boatos ocultos e desbloqueie novos territórios conforme sua rede de contatos cresce.',
  },
  {
    title: 'Incursões & Caçadas AFK / Idle',
    description:
      'Despache seu personagem para caçadas de sangue ou operações táticas cronometradas enquanto trabalha ou estuda e receba relatórios ao retornar.',
  },
  {
    title: 'Relógio das 10 Horas Noturnas & Refúgio',
    description:
      'Gerencie seu tempo entre 20:00 e 06:00, contrate lacaios Ghouls, melhore a blindagem do seu Refúgio e evite a luz letal do amanhecer.',
  },
];

const gmFeatures = [
  {
    title: 'Editor Split-Screen de Cenas',
    description:
      'Construa crônicas interativas com árvore de cenas à esquerda e visualização imediata à direita, configurando testes e bifurcações de Sucesso ou Falha.',
  },
  {
    title: 'Criador de Incursões AFK & Distritos',
    description:
      'Configure missões assíncronas, recompensas, custos de horas noturnas e gatilhos de exploração diretamente nos bairros do mapa.',
  },
  {
    title: 'Monitor de Jogadores & Névoa de Guerra',
    description:
      'Acompanhe personagens ativos no servidor, inspecionando Fome, Humanidade, localização nos bairros e histórico de atividades.',
  },
  {
    title: 'Compêndio Canônico Integrado',
    description:
      'Acervo pronto para campanhas com 25 NPCs oficiais, 48 distritos mapeados e 55 equipamentos do Mercado Negro.',
  },
  {
    title: 'Relógios Globais de Tensão',
    badge: 'Em Breve',
    description:
      'Orquestrador de eventos globais da metrópole com disparo automático de consequências quando os segmentos se completam.',
  },
];

export function DualExperienceSection() {
  return (
    <section
      id="como-funciona"
      className="mx-auto max-w-7xl border-b border-lead px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="Arquitetura da Plataforma"
        title="Duas Experiências, Um Mesmo Mundo"
        subtitle="Após entrar na sua conta, o LiraRPG adapta a interface ao seu papel: uma jornada ágil e imersiva para jogadores solo ou uma central completa de criação para narradores."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Jogador */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <Card variant="blood" className="flex h-full flex-col justify-between p-7 sm:p-9">
            <div>
              <Badge variant="blood" className="mb-4">
                Modo Jogador • Mobile-First
              </Badge>
              <h3 className="font-serif text-2xl font-bold text-parchment mb-3">
                Aventura Solo &amp; Mundo Vivo
              </h3>
              <p className="font-lore text-sm text-parchment-muted mb-7 leading-relaxed">
                Projetado para sessões diárias rápidas, unindo narrativa ramificada com gestão
                estratégica de recursos noturnos.
              </p>

              <ul className="space-y-5">
                {playerFeatures.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blood shadow-[0_0_8px_#B80F0A]" />
                    <div>
                      <h4 className="font-serif text-sm font-bold text-gold-bright">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-lead">
              <Link
                to="/register"
                className={buttonVariants({
                  variant: 'blood',
                  size: 'lg',
                  className: 'w-full',
                })}
              >
                Criar Meu Vampiro →
              </Link>
            </div>
          </Card>
        </motion.div>

        {/* Narrador (GM Studio) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <Card variant="gold" className="flex h-full flex-col justify-between p-7 sm:p-9">
            <div>
              <Badge variant="gold" className="mb-4">
                Modo Narrador • GM Studio
              </Badge>
              <h3 className="font-serif text-2xl font-bold text-parchment mb-3">
                Estúdio do Narrador (GM Studio)
              </h3>
              <p className="font-lore text-sm text-parchment-muted mb-7 leading-relaxed">
                Ferramentas profissionais para construir histórias ramificadas, calibrar desafios e
                governar o ecossistema da metrópole.
              </p>

              <ul className="space-y-5">
                {gmFeatures.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-bright shadow-[0_0_8px_rgba(240,208,128,0.65)]" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-serif text-sm font-bold text-gold-bright">
                          {item.title}
                        </h4>
                        {item.badge && (
                          <Badge variant="muted" className="px-2 py-0.5 text-[10px]">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-lead">
              <Link
                to="/login"
                className={buttonVariants({
                  variant: 'gold',
                  size: 'lg',
                  className: 'w-full',
                })}
              >
                Acessar GM Studio →
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
