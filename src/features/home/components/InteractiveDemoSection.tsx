import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Dices,
  Flame,
  Minus,
  Plus,
  Radar,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { SectionHeading } from '@/shared/ui/SectionHeading';
import { cn } from '@/shared/lib/cn';

type DemoTab = 'dice' | 'radar' | 'story';

interface DieResult {
  id: number;
  kind: 'regular' | 'hunger';
  value: number;
}

interface RollEvaluation {
  rollId: number;
  dice: DieResult[];
  totalSuccesses: number;
  critPairs: number;
  verdictTitle: string;
  verdictTone: 'gold' | 'emerald' | 'blood' | 'amber' | 'muted';
  verdictDescription: string;
}

function evaluateV5Roll(
  dice: DieResult[],
  difficulty: number,
  rollId: number,
): RollEvaluation {
  const baseSuccesses = dice.filter((d) => d.value >= 6).length;
  const tens = dice.filter((d) => d.value === 10);
  const critPairs = Math.floor(tens.length / 2);
  const totalSuccesses = baseSuccesses + critPairs * 2;
  const isWin = totalSuccesses >= difficulty;
  const hasHungerTen = dice.some((d) => d.kind === 'hunger' && d.value === 10);
  const hasHungerOne = dice.some((d) => d.kind === 'hunger' && d.value === 1);

  if (isWin && critPairs > 0 && hasHungerTen) {
    return {
      rollId,
      dice,
      totalSuccesses,
      critPairs,
      verdictTitle: 'Crítico Despudorado (Messy Critical)',
      verdictTone: 'amber',
      verdictDescription:
        'Êxito esmagador impulsionado pela Besta: você vence o desafio, mas atrai atenção indesejada ou deixa marcas violentas.',
    };
  }

  if (isWin && critPairs > 0) {
    return {
      rollId,
      dice,
      totalSuccesses,
      critPairs,
      verdictTitle: 'Vitória Crítica',
      verdictTone: 'gold',
      verdictDescription:
        'Precisão cirúrgica dos Membros: pares de 10 concedem +2 sucessos adicionais sem despertar a Besta.',
    };
  }

  if (isWin) {
    return {
      rollId,
      dice,
      totalSuccesses,
      critPairs,
      verdictTitle: 'Sucesso',
      verdictTone: 'emerald',
      verdictDescription:
        'Você atingiu a dificuldade exigida mantendo controle sobre sua Fome na noite de Nocturna.',
    };
  }

  if (hasHungerOne) {
    return {
      rollId,
      dice,
      totalSuccesses,
      critPairs,
      verdictTitle: 'Falha Bestial (Bestial Failure)',
      verdictTone: 'blood',
      verdictDescription:
        'Um 1 nos Dados de Fome sabotou sua ação: a Besta exige cobrança imediata, ameaçando sua Máscara ou Compulsão.',
    };
  }

  return {
    rollId,
    dice,
    totalSuccesses,
    critPairs,
    verdictTitle: 'Falha',
    verdictTone: 'muted',
    verdictDescription:
      'Sucessos insuficientes para a dificuldade atual. Em crônica real, você poderia queimar Força de Vontade para rerrolar.',
  };
}

function generateV5Roll(
  pool: number,
  hunger: number,
  difficulty: number,
  rollId: number,
): RollEvaluation {
  const hungerCount = Math.min(pool, hunger);
  const regularCount = Math.max(0, pool - hungerCount);
  const dice: DieResult[] = [];
  let idx = 0;

  for (let i = 0; i < regularCount; i++) {
    dice.push({
      id: idx++,
      kind: 'regular',
      value: Math.floor(Math.random() * 10) + 1,
    });
  }
  for (let i = 0; i < hungerCount; i++) {
    dice.push({
      id: idx++,
      kind: 'hunger',
      value: Math.floor(Math.random() * 10) + 1,
    });
  }

  return evaluateV5Roll(dice, difficulty, rollId);
}

const initialDiceEvaluation = evaluateV5Roll(
  [
    { id: 0, kind: 'regular', value: 9 },
    { id: 1, kind: 'regular', value: 7 },
    { id: 2, kind: 'regular', value: 4 },
    { id: 3, kind: 'hunger', value: 10 },
    { id: 4, kind: 'hunger', value: 3 },
  ],
  3,
  0,
);

interface RadarDistrict {
  id: string;
  name: string;
  sector: string;
  zone: string;
  layer: string;
  faction: string;
  status: 'EXPLORED' | 'RUMOR';
  x: number;
  y: number;
  color: string;
  masqueradeRisk: number;
  siThreat: number;
  summary: string;
  actionOutcome: string;
}

const radarDistricts: RadarDistrict[] = [
  {
    id: 'itaim',
    name: 'Itaim Bibi',
    sector: '4B',
    zone: '04 • Zona Oeste',
    layer: 'A Cúpula de Vidro',
    faction: 'Camarilla • Ventrue',
    status: 'EXPLORED',
    x: 34,
    y: 66,
    color: '#F0D080',
    masqueradeRisk: 5,
    siThreat: 4,
    summary:
      'Eixo financeiro blindado sob o domínio corporativo do Dr. Otávio Prado. Drones privados e segurança armada monitoram cada cobertura.',
    actionOutcome:
      'Incursão simulada em Itaim Bibi (4B): rota de infiltração mapeada pelo estacionamento VIP (+12 XP • Cuidado com câmeras térmicas).',
  },
  {
    id: 'higienopolis',
    name: 'Higienópolis',
    sector: '1A',
    zone: '01 • Centro-Oeste',
    layer: 'A Cúpula de Vidro',
    faction: 'Camarilla • Toreador',
    status: 'EXPLORED',
    x: 41,
    y: 39,
    color: '#F87171',
    masqueradeRisk: 4,
    siThreat: 3,
    summary:
      'Casarões históricos e galerias onde o Príncipe Henrique Silveira e Helena Albuquerque tentam sustentar o Édito do Sangue Limpo.',
    actionOutcome:
      'Incursão simulada em Higienópolis (1A): contato discreto estabelecido no Elísio local (+1 Prestígio Camarilla).',
  },
  {
    id: 'se',
    name: 'Sé (Galerias)',
    sector: '1B',
    zone: '01 • Centro Histórico',
    layer: 'A Cidade Subterrânea',
    faction: 'Nosferatu • Subterrâneo',
    status: 'EXPLORED',
    x: 52,
    y: 49,
    color: '#34D399',
    masqueradeRisk: 1,
    siThreat: 2,
    summary:
      'Túneis de metrô desativados e galerias pluviais centenárias. Abrigo seguro contra o amanhecer e mercado de informações ocultas.',
    actionOutcome:
      'Incursão simulada na Sé (1B): passagem segura localizada até o Refúgio Subterrâneo (Risco zero à Máscara).',
  },
  {
    id: 'mooca',
    name: 'Mooca',
    sector: '2B',
    zone: '02 • Zona Leste',
    layer: 'O Asfalto Moedor',
    faction: 'Anarquistas • Brujah',
    status: 'EXPLORED',
    x: 68,
    y: 42,
    color: '#FBBF24',
    masqueradeRisk: 2,
    siThreat: 2,
    summary:
      'Galpões ferroviários e clubes underground tomados por coteries Anarquistas que rejeitam o controle dos hemocentros do Príncipe.',
    actionOutcome:
      'Incursão simulada na Mooca (2B): pista obtida sobre carregamento clandestino de sangue em galpão ferroviário.',
  },
  {
    id: 'belenzinho',
    name: 'Belenzinho',
    sector: '2D',
    zone: '02 • Zona Leste',
    layer: 'Névoa de Guerra',
    faction: 'Facção Desconhecida',
    status: 'RUMOR',
    x: 78,
    y: 30,
    color: '#94949E',
    masqueradeRisk: 3,
    siThreat: 3,
    summary:
      'Sinais não identificados sob os viadutos industriais. O distrito permanece coberto pela Névoa de Guerra até que você envie reconhecimento.',
    actionOutcome:
      'Reconhecimento enviado ao setor 2D (Belenzinho): movimentação de batedores Anarquistas detectada. Crie sua conta para desbloquear o bairro.',
  },
  {
    id: 'capao',
    name: 'Capão Redondo',
    sector: '3D',
    zone: '03 • Zona Sul',
    layer: 'Névoa de Guerra',
    faction: 'Fronteira em Disputa',
    status: 'RUMOR',
    x: 64,
    y: 76,
    color: '#94949E',
    masqueradeRisk: 2,
    siThreat: 4,
    summary:
      'Rumores persistentes de células de Caçadores mortais e patrulhas lupinas na fronteira sul. Exige investigação tática antes de incursões.',
    actionOutcome:
      'Reconhecimento enviado ao setor 3D (Capão Redondo): assinaturas térmicas da Segunda Inquisição confirmadas na periferia.',
  },
];

interface StoryChoice {
  id: 'persuasion' | 'stealth';
  label: string;
  poolHint: string;
  actionText: string;
  rollSummary: string;
  narrativeResult: string;
  impacts: { label: string; tone: 'gold' | 'blood' | 'emerald' | 'amber' }[];
}

const storyChoices: Record<'persuasion' | 'stealth', StoryChoice> = {
  persuasion: {
    id: 'persuasion',
    label: 'Persuasão + Carisma (Dif. 3)',
    poolHint: 'Abordagem Diplomática • Édito de Henrique Silveira',
    actionText:
      'Aproximar-se como inspetor autorizado do Édito do Sangue Limpo e exigir o manifesto de entrega.',
    rollSummary: 'Parada: 6 dados (2 de Fome) • 4 Sucessos • Sucesso Limpo',
    narrativeResult:
      'Sua postura aristocrática congela o chefe da escolta. Entre hesitações, ele confere seu falso selo da Camarilla, destranca a caixa térmica e entrega duas bolsas Tipo O-Negativo antes que o drone da Segunda Inquisição retorne pela avenida.',
    impacts: [
      { label: '+15 XP', tone: 'gold' },
      { label: 'Fome -2', tone: 'emerald' },
      { label: 'Máscara Intacta', tone: 'emerald' },
      { label: '+1 Prestígio Camarilla', tone: 'gold' },
    ],
  },
  stealth: {
    id: 'stealth',
    label: 'Furtividade + Destreza (Dif. 3)',
    poolHint: 'Infiltração Predatória • Sombra & Risco',
    actionText:
      'Escalar o duto lateral na escuridão, contornar a câmera de calor e drenar o estoque sem testemunhas.',
    rollSummary: 'Parada: 5 dados (2 de Fome) • 10+10 (10 de Fome) • Crítico Despudorado',
    narrativeResult:
      'Você desliza pelos cabos molhados como fumaça e rasga o lacre metálico com força sobre-humana. Sua Fome é saciada em segundos, mas o estalo do metal alerta um vigia — um rumor sobre um predador na Consolação começa a circular.',
    impacts: [
      { label: '+20 XP', tone: 'gold' },
      { label: 'Fome -2', tone: 'emerald' },
      { label: 'Atenção SI +1', tone: 'blood' },
      { label: 'Rumor Desbloqueado', tone: 'amber' },
    ],
  },
};

export function InteractiveDemoSection() {
  const [activeTab, setActiveTab] = useState<DemoTab>('dice');

  // Estado Aba 1: Dados V5
  const [pool, setPool] = useState(5);
  const [hunger, setHunger] = useState(2);
  const [difficulty, setDifficulty] = useState(3);
  const [rollResult, setRollResult] = useState<RollEvaluation>(initialDiceEvaluation);

  // Estado Aba 2: Mini Radar
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('itaim');
  const [radarFeedback, setRadarFeedback] = useState<string | null>(null);

  // Estado Aba 3: Micro-Cena Livro-Jogo
  const [selectedChoice, setSelectedChoice] = useState<'persuasion' | 'stealth' | null>(null);

  const selectedDistrict =
    radarDistricts.find((d) => d.id === selectedDistrictId) ?? radarDistricts[0];

  const handleRollDice = () => {
    setRollResult((prev) => generateV5Roll(pool, hunger, difficulty, prev.rollId + 1));
  };

  const handleSelectDistrict = (district: RadarDistrict) => {
    setSelectedDistrictId(district.id);
    setRadarFeedback(null);
  };

  return (
    <section
      id="demo"
      className="mx-auto max-w-7xl border-b border-lead px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="Experimente o Motor"
        title="Terminal Tático de Nocturna"
        subtitle="Teste agora, sem precisar de login, as três engrenagens que conduzem uma noite em Nocturna: os Dados de Fome oficiais V5, a varredura de distritos no Radar e uma micro-cena de Livro-Jogo."
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
      >
        <Card variant="accent" className="overflow-hidden bg-charcoal/95">
          {/* Barra Superior do Terminal */}
          <div className="flex flex-col gap-4 border-b border-lead bg-obsidian/90 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-blood" />
                <span className="h-2.5 w-2.5 rounded-full bg-gold-antique" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <span className="font-mono text-xs uppercase tracking-widest text-parchment-muted">
                nocturna_tactical_terminal // v5.0
              </span>
            </div>

            {/* Abas */}
            <div
              role="tablist"
              aria-label="Módulos interativos de demonstração"
              className="grid grid-cols-1 gap-1.5 rounded-xl border border-lead bg-charcoal p-1 sm:inline-flex sm:flex-row"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'dice'}
                onClick={() => setActiveTab('dice')}
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                  activeTab === 'dice'
                    ? 'bg-blood text-white shadow-[0_0_16px_rgba(138,3,3,0.45)]'
                    : 'text-parchment-muted hover:text-gold-bright',
                )}
              >
                <Dices className="h-3.5 w-3.5" />
                Dados de Fome V5
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'radar'}
                onClick={() => setActiveTab('radar')}
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                  activeTab === 'radar'
                    ? 'bg-blood text-white shadow-[0_0_16px_rgba(138,3,3,0.45)]'
                    : 'text-parchment-muted hover:text-gold-bright',
                )}
              >
                <Radar className="h-3.5 w-3.5" />
                Mini Radar Nocturna
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'story'}
                onClick={() => setActiveTab('story')}
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                  activeTab === 'story'
                    ? 'bg-blood text-white shadow-[0_0_16px_rgba(138,3,3,0.45)]'
                    : 'text-parchment-muted hover:text-gold-bright',
                )}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Livro-Jogo Solo
              </button>
            </div>
          </div>

          {/* Conteúdo das Abas */}
          <div className="p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {activeTab === 'dice' && (
                <motion.div
                  key="tab-dice"
                  role="tabpanel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-1 gap-8 lg:grid-cols-12"
                >
                  {/* Controles */}
                  <div className="lg:col-span-5 space-y-5 rounded-xl border border-lead bg-obsidian/85 p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                          Parada de Dados (Pool)
                        </span>
                        <span className="font-mono text-sm font-bold text-parchment">
                          {pool} D10
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Diminuir parada de dados"
                          onClick={() => setPool((p) => Math.max(3, p - 1))}
                          disabled={pool <= 3}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-lead bg-charcoal text-parchment hover:border-gold-antique disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <div className="grid flex-1 grid-cols-6 gap-1.5">
                          {[3, 4, 5, 6, 7, 8].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setPool(val)}
                              className={cn(
                                'h-9 rounded-lg border font-mono text-xs font-bold transition-colors cursor-pointer',
                                pool === val
                                  ? 'border-gold-bright bg-gold-antique/20 text-gold-bright'
                                  : 'border-lead bg-charcoal text-parchment-muted hover:text-parchment',
                              )}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          aria-label="Aumentar parada de dados"
                          onClick={() => setPool((p) => Math.min(8, p + 1))}
                          disabled={pool >= 8}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-lead bg-charcoal text-parchment hover:border-gold-antique disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-serif text-xs font-bold uppercase tracking-wider text-red-300">
                          Nível de Fome (Hunger)
                        </span>
                        <span className="font-mono text-sm font-bold text-red-300">
                          {hunger} / 5
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Diminuir nível de fome"
                          onClick={() => setHunger((h) => Math.max(0, h - 1))}
                          disabled={hunger <= 0}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-lead bg-charcoal text-parchment hover:border-blood disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <div className="grid flex-1 grid-cols-6 gap-1.5">
                          {[0, 1, 2, 3, 4, 5].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setHunger(val)}
                              className={cn(
                                'h-9 rounded-lg border font-mono text-xs font-bold transition-colors cursor-pointer',
                                hunger === val
                                  ? 'border-red-400 bg-blood text-white shadow-[0_0_12px_rgba(138,3,3,0.45)]'
                                  : 'border-lead bg-charcoal text-parchment-muted hover:text-red-200',
                              )}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          aria-label="Aumentar nível de fome"
                          onClick={() => setHunger((h) => Math.min(5, h + 1))}
                          disabled={hunger >= 5}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-lead bg-charcoal text-parchment hover:border-blood disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 font-sans text-[11px] text-parchment-muted">
                        Substituição V5 atual:{' '}
                        <strong className="text-parchment">
                          {Math.max(0, pool - Math.min(pool, hunger))} Normais
                        </strong>{' '}
                        +{' '}
                        <strong className="text-red-300">
                          {Math.min(pool, hunger)} de Fome
                        </strong>
                      </p>
                    </div>

                    <div>
                      <span className="font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm block mb-2">
                        Dificuldade do Teste
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[2, 3, 4].map((diff) => (
                          <button
                            key={diff}
                            type="button"
                            onClick={() => setDifficulty(diff)}
                            className={cn(
                              'rounded-lg border py-2 font-sans text-xs font-semibold transition-colors cursor-pointer',
                              difficulty === diff
                                ? 'border-gold-antique bg-gold-antique/15 text-gold-bright'
                                : 'border-lead bg-charcoal text-parchment-muted hover:text-parchment',
                            )}
                          >
                            Dif. {diff}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button
                      variant="blood"
                      size="lg"
                      onClick={handleRollDice}
                      className="w-full"
                    >
                      <Dices className="h-4 w-4" />
                      Rolar Dados V5
                    </Button>
                  </div>

                  {/* Resultados Visuais */}
                  <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-lead bg-obsidian/70 p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-lead/80">
                        <div>
                          <span className="font-sans text-[11px] uppercase tracking-widest text-parchment-muted block">
                            Resultado da Parada
                          </span>
                          <h3 className="font-serif text-lg font-bold text-parchment">
                            {rollResult.totalSuccesses}{' '}
                            {rollResult.totalSuccesses === 1 ? 'Sucesso' : 'Sucessos'}{' '}
                            <span className="text-sm font-normal text-parchment-muted">
                              (Meta: {difficulty})
                            </span>
                          </h3>
                        </div>

                        {rollResult.critPairs > 0 && (
                          <Badge variant="gold">
                            <Sparkles className="h-3.5 w-3.5" />
                            {rollResult.critPairs}{' '}
                            {rollResult.critPairs === 1 ? 'Par Crítico (+2)' : 'Pares Críticos'}
                          </Badge>
                        )}
                      </div>

                      {/* Grid dos Dados */}
                      <div
                        key={rollResult.rollId}
                        className="my-6 flex flex-wrap items-center justify-center sm:justify-start gap-3"
                      >
                        {rollResult.dice.map((die, idx) => {
                          const isSuccess = die.value >= 6;
                          const isTen = die.value === 10;
                          const isBestialOne = die.kind === 'hunger' && die.value === 1;

                          return (
                            <motion.div
                              key={`${rollResult.rollId}-${die.id}`}
                              initial={{ opacity: 0, scale: 0.72, rotate: -14 }}
                              animate={{ opacity: 1, scale: 1, rotate: 0 }}
                              transition={{
                                duration: 0.28,
                                delay: idx * 0.045,
                                type: 'spring',
                                stiffness: 260,
                                damping: 18,
                              }}
                              className="flex flex-col items-center gap-1.5"
                            >
                              <div
                                className={cn(
                                  'relative flex h-16 w-14 flex-col items-center justify-center rounded-xl border-2 font-serif shadow-lg transition-transform',
                                  die.kind === 'regular'
                                    ? isTen
                                      ? 'border-gold-bright bg-charcoal text-gold-bright shadow-[0_0_20px_rgba(240,208,128,0.3)]'
                                      : isSuccess
                                        ? 'border-gold-antique/70 bg-charcoal text-parchment'
                                        : 'border-lead bg-obsidian text-parchment-muted/65'
                                    : isBestialOne
                                      ? 'border-red-300 bg-blood text-white shadow-[0_0_22px_rgba(184,15,10,0.65)]'
                                      : isTen
                                        ? 'border-gold-bright bg-blood-deep text-gold-bright shadow-[0_0_20px_rgba(184,15,10,0.45)]'
                                        : isSuccess
                                          ? 'border-red-400/80 bg-blood-deep text-white'
                                          : 'border-blood/80 bg-blood-deep/60 text-red-200/75',
                                )}
                              >
                                <span className="text-xl font-bold leading-none">
                                  {die.value}
                                </span>
                                {isTen && (
                                  <span className="mt-0.5 text-[10px] font-bold tracking-wider">
                                    ☥ 10
                                  </span>
                                )}
                                {isBestialOne && (
                                  <span className="mt-0.5 text-[10px] font-bold">
                                    ☠ BESTA
                                  </span>
                                )}
                              </div>
                              <span
                                className={cn(
                                  'font-sans text-[10px] font-semibold uppercase tracking-wider',
                                  die.kind === 'hunger' ? 'text-red-400' : 'text-parchment-muted',
                                )}
                              >
                                {die.kind === 'hunger' ? 'Fome' : 'Normal'}
                              </span>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Veredito Oficial V5 */}
                    <div
                      className={cn(
                        'rounded-xl border p-4',
                        rollResult.verdictTone === 'gold' &&
                          'border-gold-bright/50 bg-gold-antique/10',
                        rollResult.verdictTone === 'emerald' &&
                          'border-emerald-500/45 bg-emerald-950/35',
                        rollResult.verdictTone === 'amber' &&
                          'border-amber-400/55 bg-amber-950/35',
                        rollResult.verdictTone === 'blood' &&
                          'border-red-500/60 bg-blood-deep/55',
                        rollResult.verdictTone === 'muted' &&
                          'border-lead bg-charcoal/80',
                      )}
                    >
                      <div className="flex items-center gap-2 font-serif text-sm font-bold text-parchment">
                        {rollResult.verdictTone === 'blood' ||
                        rollResult.verdictTone === 'amber' ? (
                          <Flame className="h-4 w-4 text-red-400 shrink-0" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-gold-bright shrink-0" />
                        )}
                        <span>{rollResult.verdictTitle}</span>
                      </div>
                      <p className="mt-1.5 font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                        {rollResult.verdictDescription}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'radar' && (
                <motion.div
                  key="tab-radar"
                  role="tabpanel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
                >
                  {/* Sonar Circular Tático */}
                  <div className="lg:col-span-6 flex flex-col items-center">
                    <div className="relative aspect-square w-full max-w-[360px] rounded-full border-2 border-cyan-500/40 bg-[radial-gradient(circle_at_center,rgba(8,60,90,0.22)_0%,rgba(6,10,18,0.96)_100%)] shadow-[0_0_40px_rgba(34,211,238,0.12),inset_0_0_60px_rgba(34,211,238,0.12)] overflow-hidden">
                      <svg
                        viewBox="0 0 100 100"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                        aria-hidden="true"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r="12"
                          fill="none"
                          stroke="rgba(34,211,238,0.22)"
                          strokeWidth="0.35"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="24"
                          fill="none"
                          stroke="rgba(34,211,238,0.24)"
                          strokeWidth="0.35"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="36"
                          fill="none"
                          stroke="rgba(34,211,238,0.22)"
                          strokeWidth="0.35"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="46"
                          fill="none"
                          stroke="rgba(34,211,238,0.18)"
                          strokeWidth="0.35"
                        />
                        <line
                          x1="50"
                          y1="3"
                          x2="50"
                          y2="97"
                          stroke="rgba(34,211,238,0.24)"
                          strokeWidth="0.35"
                        />
                        <line
                          x1="3"
                          y1="50"
                          x2="97"
                          y2="50"
                          stroke="rgba(34,211,238,0.24)"
                          strokeWidth="0.35"
                        />
                        <line
                          x1="16"
                          y1="16"
                          x2="84"
                          y2="84"
                          stroke="rgba(34,211,238,0.1)"
                          strokeWidth="0.3"
                        />
                        <line
                          x1="84"
                          y1="16"
                          x2="16"
                          y2="84"
                          stroke="rgba(34,211,238,0.1)"
                          strokeWidth="0.3"
                        />
                      </svg>

                      {/* Feixe de varredura */}
                      <div
                        className="animate-radar-sweep pointer-events-none absolute inset-0 rounded-full"
                        style={{
                          background:
                            'conic-gradient(from 0deg, transparent 74%, rgba(34, 211, 238, 0.12) 92%, rgba(34, 211, 238, 0.48) 100%)',
                        }}
                        aria-hidden="true"
                      />

                      {/* Quadrantes */}
                      <span className="pointer-events-none absolute top-4 left-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
                        01 • ZN
                      </span>
                      <span className="pointer-events-none absolute top-4 right-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
                        02 • ZL
                      </span>
                      <span className="pointer-events-none absolute bottom-4 right-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
                        03 • ZS
                      </span>
                      <span className="pointer-events-none absolute bottom-4 left-7 font-mono text-[10px] font-bold tracking-widest text-gold-bright/50">
                        04 • ZO
                      </span>

                      {/* Centro */}
                      <span
                        className="pointer-events-none absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
                        aria-hidden="true"
                      />

                      {/* Blips clicáveis */}
                      {radarDistricts.map((district) => {
                        const isSelected = district.id === selectedDistrict.id;
                        const isRumor = district.status === 'RUMOR';
                        return (
                          <button
                            key={district.id}
                            type="button"
                            onClick={() => handleSelectDistrict(district)}
                            aria-label={`Inspecionar distrito ${district.name}`}
                            style={{ left: `${district.x}%`, top: `${district.y}%` }}
                            className="group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 cursor-pointer focus-visible:outline-none"
                          >
                            <span
                              className={cn(
                                'relative flex items-center justify-center rounded-full transition-all duration-200',
                                isRumor
                                  ? 'h-4 w-4 border border-dashed border-parchment-muted bg-charcoal/90 text-[9px] font-bold text-parchment'
                                  : 'h-3.5 w-3.5',
                                isSelected && 'scale-125 ring-2 ring-white/80 ring-offset-2 ring-offset-obsidian',
                              )}
                              style={{
                                backgroundColor: isRumor ? undefined : district.color,
                                boxShadow: isRumor
                                  ? '0 0 10px rgba(148,148,158,0.4)'
                                  : `0 0 14px ${district.color}`,
                              }}
                            >
                              {isRumor && '?'}
                            </span>
                            <span className="pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-obsidian/90 px-1.5 py-0.5 font-mono text-[9px] text-parchment opacity-85 group-hover:opacity-100">
                              {isRumor ? `RUMOR (${district.sector})` : district.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-3 font-sans text-xs text-parchment-muted text-center">
                      Clique em qualquer ponto colorido (mapeado) ou <strong className="text-parchment">?</strong> (névoa de guerra).
                    </p>
                  </div>

                  {/* Dossiê Lateral do Distrito */}
                  <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-lead bg-obsidian/85 p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-lead">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                          {selectedDistrict.zone} • Setor {selectedDistrict.sector}
                        </span>
                        <Badge
                          variant={selectedDistrict.status === 'EXPLORED' ? 'gold' : 'muted'}
                        >
                          {selectedDistrict.status === 'EXPLORED'
                            ? 'Domínio Mapeado'
                            : 'Névoa de Guerra • Rumor ?'}
                        </Badge>
                      </div>

                      <h3 className="mt-4 font-decorative text-2xl font-bold text-gold-bright">
                        {selectedDistrict.name}
                      </h3>
                      <p className="mt-1 font-sans text-xs font-semibold uppercase tracking-wider text-parchment-muted">
                        {selectedDistrict.layer} • {selectedDistrict.faction}
                      </p>

                      <p className="mt-4 font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
                        {selectedDistrict.summary}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-lead bg-charcoal/70 p-3.5">
                        <div>
                          <span className="font-sans text-[11px] text-parchment-muted block">
                            Risco à Máscara
                          </span>
                          <span className="font-serif text-sm font-bold text-gold-bright">
                            {selectedDistrict.masqueradeRisk} / 5
                          </span>
                        </div>
                        <div>
                          <span className="font-sans text-[11px] text-parchment-muted block">
                            Vigilância SI
                          </span>
                          <span className="font-serif text-sm font-bold text-red-300">
                            Nível {selectedDistrict.siThreat} / 5
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      <Button
                        variant={selectedDistrict.status === 'RUMOR' ? 'gold' : 'blood'}
                        size="md"
                        onClick={() => setRadarFeedback(selectedDistrict.actionOutcome)}
                        className="w-full"
                      >
                        <Compass className="h-4 w-4" />
                        {selectedDistrict.status === 'RUMOR'
                          ? 'Enviar Reconhecimento'
                          : 'Simular Incursão Rápida'}
                      </Button>

                      {radarFeedback && (
                        <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/30 p-3.5 text-xs font-sans text-cyan-100 leading-relaxed">
                          <p>{radarFeedback}</p>
                          <Link
                            to="/register"
                            className="mt-2 inline-block font-serif font-bold uppercase tracking-wider text-gold-bright hover:underline"
                          >
                            Criar conta e explorar os 48 distritos →
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'story' && (
                <motion.div
                  key="tab-story"
                  role="tabpanel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="mx-auto max-w-4xl"
                >
                  <div className="rounded-xl border border-gold-antique/35 bg-obsidian/90 p-5 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-lead">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-antique">
                        Capítulo Zero • Posto Clandestino da Consolação • 22:40
                      </span>
                      <Badge variant="blood">Fome Atual: 3 / 5</Badge>
                    </div>

                    <p className="mt-5 font-lore text-base sm:text-lg leading-relaxed text-parchment-warm">
                      A garoa ácida escorre pela marquise fechada do hemocentro clandestino da
                      Consolação. Dois seguranças terceirizados do{' '}
                      <strong className="text-parchment">Dr. Otávio Prado</strong> conferem os
                      lacres térmicos das bolsas Tipo O-Negativo enquanto um drone da Segunda
                      Inquisição varre a avenida dois quarteirões acima. O{' '}
                      <em className="text-red-300">Édito do Sangue Limpo</em> proíbe caçar nas
                      calçadas — e sua Fome pulsa nas têmporas.
                    </p>

                    {!selectedChoice ? (
                      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {(['persuasion', 'stealth'] as const).map((key) => {
                          const choice = storyChoices[key];
                          return (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() => setSelectedChoice(choice.id)}
                              className="group rounded-xl border border-lead bg-charcoal p-5 text-left transition-all duration-200 hover:border-gold-antique/70 hover:bg-surface cursor-pointer"
                            >
                              <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-gold-bright block">
                                {choice.label}
                              </span>
                              <span className="mt-1 font-sans text-[11px] text-parchment-muted block">
                                {choice.poolHint}
                              </span>
                              <p className="mt-3 font-lore text-sm text-parchment leading-relaxed group-hover:text-white">
                                “{choice.actionText}”
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <motion.div
                        key={selectedChoice}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 rounded-xl border border-gold-antique/45 bg-charcoal/95 p-5 sm:p-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-lead">
                          <span className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
                            {storyChoices[selectedChoice].label}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-parchment-muted">
                            <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
                            {storyChoices[selectedChoice].rollSummary}
                          </span>
                        </div>

                        <p className="mt-4 font-lore text-sm sm:text-base leading-relaxed text-parchment-warm">
                          {storyChoices[selectedChoice].narrativeResult}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {storyChoices[selectedChoice].impacts.map((impact) => (
                            <Badge key={impact.label} variant={impact.tone === 'amber' ? 'gold' : impact.tone}>
                              {impact.label}
                            </Badge>
                          ))}
                        </div>

                        <div className="mt-6 pt-4 border-t border-lead flex flex-col sm:flex-row items-center justify-between gap-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setSelectedChoice(
                                selectedChoice === 'persuasion' ? 'stealth' : 'persuasion',
                              )
                            }
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Testar a Outra Escolha
                          </Button>

                          <Link
                            to="/register"
                            className={buttonVariants({ variant: 'blood', size: 'sm' })}
                          >
                            Criar Personagem e Jogar →
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>
      </motion.div>
    </section>
  );
}
