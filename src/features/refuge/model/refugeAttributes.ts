import type {
  CharacterHaven,
  HavenUpgradeType,
} from '@/features/character/types/characterDetail';

export interface RefugeAttributeDef {
  key: HavenUpgradeType;
  field: keyof Pick<
    CharacterHaven,
    | 'securityLevel'
    | 'luxuryLevel'
    | 'obscurityLevel'
    | 'sizeLevel'
    | 'escapeRoutesLevel'
    | 'networkLevel'
    | 'domainLevel'
  >;
  label: string;
  description: string;
  barColorClass: string;
  iconColorClass: string;
}

export const REFUGE_ATTRIBUTES_CATALOG: RefugeAttributeDef[] = [
  {
    key: 'security',
    field: 'securityLevel',
    label: 'SEGURANÇA',
    description: 'Defesa contra invasões, roubos offline e proteção solar.',
    barColorClass: 'bg-[#e4bf70]',
    iconColorClass: 'text-[#e4bf70]',
  },
  {
    key: 'luxury',
    field: 'luxuryLevel',
    label: 'CONFORTO / LUXO',
    description: 'Melhora recuperação de Força de Vontade e testes sociais.',
    barColorClass: 'bg-[#e4bf70]',
    iconColorClass: 'text-[#e4bf70]',
  },
  {
    key: 'obscurity',
    field: 'obscurityLevel',
    label: 'OCULTAÇÃO / DISCRIÇÃO',
    description: 'Dificulta rastreamento da Segunda Inquisição e rivais.',
    barColorClass: 'bg-sky-400',
    iconColorClass: 'text-sky-300',
  },
  {
    key: 'size',
    field: 'sizeLevel',
    label: 'TAMANHO / CAPACIDADE',
    description: 'Define vagas para Lacaios, Geladeira, Arsenal e Garagem.',
    barColorClass: 'bg-emerald-400',
    iconColorClass: 'text-emerald-300',
  },
  {
    key: 'escape_routes',
    field: 'escapeRoutesLevel',
    label: 'ACESSO / ROTAS DE FUGA',
    description: 'Saídas secretas, túneis e bônus para recuar em cercos.',
    barColorClass: 'bg-rose-400',
    iconColorClass: 'text-rose-300',
  },
  {
    key: 'network',
    field: 'networkLevel',
    label: 'REDE / INFRAESTRUTURA',
    description: 'Bônus em operações digitais/SchreckNET e Geladeira Médica.',
    barColorClass: 'bg-cyan-400',
    iconColorClass: 'text-cyan-300',
  },
  {
    key: 'domain',
    field: 'domainLevel',
    label: 'DOMÍNIO / CONTROLE LOCAL',
    description: 'Dados extras na Caçada Local e menor risco à Máscara.',
    barColorClass: 'bg-amber-400',
    iconColorClass: 'text-amber-300',
  },
];

export function getHavenAttributeValue(
  haven: CharacterHaven | null | undefined,
  field: RefugeAttributeDef['field'],
): number {
  const raw = haven?.[field];
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 1;
  return Math.min(5, Math.max(1, raw));
}
