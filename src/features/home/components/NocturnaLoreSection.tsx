import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { SectionHeading } from '@/shared/ui/SectionHeading';

interface SocialLayer {
  tag: string;
  tagColor: string;
  title: string;
  districts: string;
  description: string;
  metrics: {
    wealth: number;
    crime: number;
    masqueradeRisk: number;
  };
}

const socialLayers: SocialLayer[] = [
  {
    tag: 'Riqueza Altíssima • Visibilidade Crítica',
    tagColor: 'text-gold-bright',
    title: 'A Cúpula de Vidro',
    districts: 'Itaim Bibi • Higienópolis • Vila Olímpia',
    description:
      'Eixos financeiros blindados com helipontos privados, drones de vigilância e milícias corporativas. Domínio dos Ventrue, Toreador e da Tecnocracia, onde quebrar a Máscara atrai resposta tática imediata.',
    metrics: { wealth: 5, crime: 1, masqueradeRisk: 5 },
  },
  {
    tag: 'Criminalidade Alta • Fronteira Sangrenta',
    tagColor: 'text-red-400',
    title: 'O Asfalto Moedor',
    districts: 'Mooca • Capão Redondo • Brasilândia',
    description:
      'Periferias e bairros industriais onde a violência cotidiana abafa o sobrenatural. Reduto dos Anarquistas Brujah que rejeitam as leis do Príncipe, células de Caçadores Imbuídos e fronteiras lupinas.',
    metrics: { wealth: 2, crime: 5, masqueradeRisk: 2 },
  },
  {
    tag: 'Refúgio Oculto • À Prova de Sol',
    tagColor: 'text-emerald-400',
    title: 'A Cidade Subterrânea',
    districts: 'Sé • Centro Velho • Galerias Coloniais',
    description:
      'Túneis de metrô desativados e galerias pluviais centenárias sob a metrópole. Território inquestionável dos Nosferatu e corretores de segredos, servindo como abrigo vital contra o amanhecer.',
    metrics: { wealth: 2, crime: 3, masqueradeRisk: 1 },
  },
];

function MetricBar({
  label,
  value,
  fillClass,
}: {
  label: string;
  value: number;
  fillClass: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between font-sans text-[11px] mb-1">
        <span className="text-parchment-muted">{label}</span>
        <span className="font-semibold text-parchment">{value}/5</span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <span
            key={level}
            className={`h-1.5 rounded-full ${level <= value ? fillClass : 'bg-lead/80'}`}
          />
        ))}
      </div>
    </div>
  );
}

export function NocturnaLoreSection() {
  return (
    <section
      id="cenarios"
      className="mx-auto max-w-7xl border-b border-lead px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="O Universo da Crônica"
        accent="blood"
        title="Nocturna: A Metrópole Maldita"
        subtitle="Erguida sob uma garoa ácida eterna e inspirada nas selvas de pedra da América Latina, Nocturna abriga 20 milhões de almas onde a desigualdade social dita rigorosamente quem sangra por quem."
      />

      {/* Bloco Editorial do Édito do Sangue Limpo */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
      >
        <Card variant="accent" className="mb-12 p-7 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Badge variant="blood" className="mb-4">
                <AlertTriangle className="h-3.5 w-3.5 text-red-300" />
                Ameaça Urbana: Nível 4 (Crítico) • Segunda Inquisição em Alerta
              </Badge>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-gold-bright mb-4">
                O Édito do Sangue Limpo e a Trégua Frágil
              </h3>

              <p className="font-lore text-sm sm:text-base text-parchment-warm leading-relaxed mb-4">
                Após o expurgo da Segunda Inquisição em 2018, o cínico Príncipe Toreador{' '}
                <strong className="font-semibold text-parchment">Henrique Silveira</strong> assumiu
                o trono — até se apaixonar pela ativista mortal{' '}
                <strong className="font-semibold text-gold-bright">Helena Albuquerque</strong>.
                Movido pelo desejo de proteger a humanidade dela, Henrique quebrou séculos de
                tradição da Camarilla e decretou o{' '}
                <em className="text-red-300">Édito do Sangue Limpo</em>, proibindo a caça forçada
                nas ruas e substituindo-a por uma rede clandestina de hemocentros.
              </p>

              <p className="font-lore text-sm sm:text-base text-parchment-muted leading-relaxed">
                Enquanto Helena costura acordos políticos para manter Lobisomens e Magos longe da
                guerra aberta, anciões Ventrue liderados pelo{' '}
                <strong className="font-semibold text-parchment">Dr. Otávio Prado</strong> financiam
                ataques ocultos para derrubar o Príncipe — e os esquadrões da Segunda Inquisição
                preparam o Protocolo de Purga.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-gold-antique/30 bg-obsidian/95 p-6 shadow-inner">
              <span className="font-decorative text-3xl leading-none text-gold-antique/60 block mb-2">
                “
              </span>
              <blockquote className="font-lore italic text-sm sm:text-base text-parchment-warm leading-relaxed">
                Você chora quando vê um rato morto nos trilhos do metrô? Não. Você desvia o olhar e
                segue para o trabalho. Nós somos os trilhos. A humanidade é o rato.
              </blockquote>
              <div className="mt-5 pt-3 border-t border-lead font-serif text-xs text-gold-antique">
                — Dr. Otávio Prado, Ancião Ventrue
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* As 3 Camadas Sociais */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {socialLayers.map((layer, index) => (
          <motion.div
            key={layer.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: index * 0.08 }}
          >
            <Card variant="default" className="flex h-full flex-col justify-between p-6 hover:border-gold-antique/45">
              <div>
                <span
                  className={`font-sans text-[11px] font-semibold uppercase tracking-wider block mb-2 ${layer.tagColor}`}
                >
                  {layer.tag}
                </span>
                <h3 className="font-serif text-xl font-bold text-parchment mb-1">
                  {layer.title}
                </h3>
                <p className="font-sans text-xs text-parchment-muted mb-4">{layer.districts}</p>
                <p className="font-lore text-sm text-parchment-warm leading-relaxed">
                  {layer.description}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-lead/80 space-y-2.5">
                <MetricBar
                  label="Riqueza"
                  value={layer.metrics.wealth}
                  fillClass="bg-gold-antique"
                />
                <MetricBar
                  label="Criminalidade"
                  value={layer.metrics.crime}
                  fillClass="bg-red-500"
                />
                <MetricBar
                  label="Risco à Máscara"
                  value={layer.metrics.masqueradeRisk}
                  fillClass="bg-amber-400"
                />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
