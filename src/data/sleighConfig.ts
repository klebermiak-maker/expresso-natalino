import {
  GradeLevel,
  PlayerProfile,
  SleighAccessoryId,
  SleighPaintId,
  SleighRunnerId,
  SleighTrailId,
  SleighUpgrades,
} from '../types/game';

export const STORAGE_KEY = 'expresso_natalino_itauba_v1';

export interface PaintOption {
  id: SleighPaintId;
  name: string;
  description: string;
  primaryHex: string;
  accentHex: string;
  cost: number;
}

export interface RunnerOption {
  id: SleighRunnerId;
  name: string;
  description: string;
  colorHex: string;
  metalness: number;
  roughness: number;
  cost: number;
}

export interface TrailOption {
  id: SleighTrailId;
  name: string;
  description: string;
  colorHex: string;
  cost: number;
}

export interface AccessoryOption {
  id: SleighAccessoryId;
  name: string;
  description: string;
  cost: number;
}

export interface UpgradeSpec {
  key: keyof SleighUpgrades;
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  effectLabel: (level: number) => string;
}

export const SLEIGH_PAINTS: PaintOption[] = [
  {
    id: 'natal',
    name: 'Vermelho Natalino',
    description: 'Acabamento tradicional laqueado com frisos dourados.',
    primaryHex: '#c81e2b',
    accentHex: '#eab308',
    cost: 0,
  },
  {
    id: 'ouro_itauba',
    name: 'Ouro de Itaúba',
    description: 'Pintura metálica solar inspirada no pôr do sol mato-grossense.',
    primaryHex: '#d97706',
    accentHex: '#fef08a',
    cost: 180,
  },
  {
    id: 'azul_polar',
    name: 'Azul Polar',
    description: 'Azul profundo metálico que brilha nas ruas nevadas.',
    primaryHex: '#1d4ed8',
    accentHex: '#7dd3fc',
    cost: 240,
  },
  {
    id: 'verde_mato',
    name: 'Esmeralda do Norte',
    description: 'Verde floresta nobre em homenagem às matas de Mato Grosso.',
    primaryHex: '#047857',
    accentHex: '#fde047',
    cost: 320,
  },
  {
    id: 'estrela_guia',
    name: 'Noite Estrelada',
    description: 'Índigo real com reflexos prateados e detalhes brilhantes.',
    primaryHex: '#4338ca',
    accentHex: '#f8fafc',
    cost: 450,
  },
];

export const SLEIGH_RUNNERS: RunnerOption[] = [
  {
    id: 'dourado',
    name: 'Ouro Polido',
    description: 'Patins clássicos de latão dourado de alta resistência.',
    colorHex: '#f5b82e',
    metalness: 0.9,
    roughness: 0.2,
    cost: 0,
  },
  {
    id: 'prata_glacial',
    name: 'Prata Glacial',
    description: 'Aço escovado gelado para deslizar na neve compacta.',
    colorHex: '#dbeafe',
    metalness: 0.94,
    roughness: 0.14,
    cost: 150,
  },
  {
    id: 'cobre',
    name: 'Cobre Artesanal',
    description: 'Brilho quente forjado na oficina natalina.',
    colorHex: '#d97742',
    metalness: 0.88,
    roughness: 0.24,
    cost: 220,
  },
  {
    id: 'cristal',
    name: 'Cristal Mágico',
    description: 'Lâminas translúcidas azul-celeste com brilho polar.',
    colorHex: '#38bdf8',
    metalness: 0.65,
    roughness: 0.1,
    cost: 380,
  },
];

export const SLEIGH_TRAILS: TrailOption[] = [
  {
    id: 'neve',
    name: 'Flocos de Neve',
    description: 'Poeira suave de neve levantada pelos patins.',
    colorHex: '#f1f5f9',
    cost: 0,
  },
  {
    id: 'ouro',
    name: 'Faíscas Douradas',
    description: 'Rastro luminoso de estrelas douradas pelo asfalto.',
    colorHex: '#facc15',
    cost: 160,
  },
  {
    id: 'aurora',
    name: 'Brisa Polar',
    description: 'Partículas turquesa inspiradas na aurora gelada.',
    colorHex: '#22d3ee',
    cost: 260,
  },
  {
    id: 'estrelas',
    name: 'Chuva de Natal',
    description: 'Brilho festivo escarlate e dourado em alta velocidade.',
    colorHex: '#fb7185',
    cost: 360,
  },
];

export const SLEIGH_ACCESSORIES: AccessoryOption[] = [
  {
    id: 'saco_classico',
    name: 'Saco Clássico',
    description: 'O tradicional saco vermelho transbordando presentes.',
    cost: 0,
  },
  {
    id: 'arvore_luzes',
    name: 'Pinheiro Iluminado',
    description: 'Mini árvore natalina iluminada na traseira do trenó.',
    cost: 200,
  },
  {
    id: 'lanterna_itauba',
    name: 'Farol de Itaúba',
    description: 'Lanterna dupla dourada que ilumina toda a avenida.',
    cost: 280,
  },
  {
    id: 'turbo_estelar',
    name: 'Turbinas Estelares',
    description: 'Propulsores duplos mágicos nas laterais do trenó.',
    cost: 420,
  },
];

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'speed',
    name: 'Turbinas de Neve',
    description: 'Aumenta a velocidade máxima e a duração do Turbo Mágico.',
    maxLevel: 5,
    baseCost: 120,
    costStep: 110,
    effectLabel: (lv) => `+${(lv - 1) * 12}% velocidade · Turbo ${(2.6 + (lv - 1) * 0.5).toFixed(1)}s`,
  },
  {
    key: 'magnet',
    name: 'Ímã de Presentes',
    description: 'Atrai presentes das pistas vizinhas direto para o trenó.',
    maxLevel: 5,
    baseCost: 110,
    costStep: 100,
    effectLabel: (lv) => `Raio de atração ${(2.2 + (lv - 1) * 1.15).toFixed(1)}m`,
  },
  {
    key: 'shield',
    name: 'Escudo Mágico',
    description: 'Garante proteção extra contra obstáculos nevados no trajeto.',
    maxLevel: 5,
    baseCost: 140,
    costStep: 125,
    effectLabel: (lv) => `${2 + Math.floor(lv / 2)} vidas · ${lv - 1} escudo${lv - 1 === 1 ? '' : 's'} inicial`,
  },
  {
    key: 'bnccBonus',
    name: 'Estrela do Saber (BNCC)',
    description: 'Multiplica os pontos e estrelas ao acertar desafios escolares.',
    maxLevel: 5,
    baseCost: 100,
    costStep: 95,
    effectLabel: (lv) => `Bônus ${(1 + (lv - 1) * 0.35).toFixed(2)}x nos desafios BNCC`,
  },
];

export interface ItaubaRouteStop {
  id: string;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  startMeters: number;
}

export const ITAUBA_ROUTE_LOOP_METERS = 2280;

export const ITAUBA_STREETS: ItaubaRouteStop[] = [
  {
    id: 'educandario',
    order: 1,
    name: 'Escola Municipal Educandário',
    shortName: 'Educandário',
    subtitle: 'Largada Oficial · Rua Madre Bárbara Maix · Centro',
    description: 'Ponto de partida da entrega natalina: Escola Municipal Educandário Nossa Senhora Aparecida.',
    startMeters: 0,
  },
  {
    id: 'centro',
    order: 2,
    name: 'Bairro Centro',
    shortName: 'Centro',
    subtitle: 'Avenida Tancredo Neves & Praça Municipal',
    description: 'Coração comercial e institucional de Itaúba - MT, iluminado com luzes de Natal.',
    startMeters: 220,
  },
  {
    id: 'cidade-alta',
    order: 3,
    name: 'Bairro Cidade Alta',
    shortName: 'Cidade Alta',
    subtitle: 'Vias Residenciais & Comércio Local',
    description: 'Um dos bairros mais populosos da cidade, com famílias esperando os presentes.',
    startMeters: 540,
  },
  {
    id: 'sol-nascente',
    order: 4,
    name: 'Bairro Sol Nascente',
    shortName: 'Sol Nascente',
    subtitle: 'Divisa Central & Ruas Residenciais',
    description: 'Bairro residencial vizinho à Cidade Alta e ao Centro, tomado pela neve mágica.',
    startMeters: 880,
  },
  {
    id: 'jardim-vitoria',
    order: 5,
    name: 'Bairro Jardim Vitória',
    shortName: 'Jardim Vitória',
    subtitle: 'Conjunto Residencial & Praça do Bairro',
    description: 'Bairro acolhedor com muitas crianças aguardando o trenó e os desafios BNCC.',
    startMeters: 1220,
  },
  {
    id: 'recanto-passaros',
    order: 6,
    name: 'Bairro Recanto dos Pássaros',
    shortName: 'Recanto dos Pássaros',
    subtitle: 'Ruas Arborizadas com Neve Natalina',
    description: 'Loteamento residencial tranquilo e arborizado na malha urbana de Itaúba.',
    startMeters: 1580,
  },
  {
    id: 'setor-industrial',
    order: 7,
    name: 'Setor Industrial',
    shortName: 'Setor Industrial',
    subtitle: 'Acesso Rodovia BR-163 · Fechamento do Circuito',
    description: 'Trecho final de alta velocidade ligando o polo produtivo de volta ao Educandário.',
    startMeters: 1940,
  },
];

export const GRADE_LABELS: Record<GradeLevel, { title: string; cycle: string }> = {
  1: { title: '1º Ano', cycle: 'Anos Iniciais' },
  2: { title: '2º Ano', cycle: 'Anos Iniciais' },
  3: { title: '3º Ano', cycle: 'Anos Iniciais' },
  4: { title: '4º Ano', cycle: 'Anos Iniciais' },
  5: { title: '5º Ano', cycle: 'Anos Iniciais' },
  6: { title: '6º Ano', cycle: 'Anos Finais' },
  7: { title: '7º Ano', cycle: 'Anos Finais' },
  8: { title: '8º Ano', cycle: 'Anos Finais' },
  9: { title: '9º Ano', cycle: 'Anos Finais' },
};

export const MIN_SPEED_FACTOR = 0.5;
export const MAX_SPEED_FACTOR = 1.5;

export interface SpeedPreset {
  id: string;
  label: string;
  factor: number;
}

export const SPEED_PRESETS: SpeedPreset[] = [
  { id: 'suave', label: 'Suave', factor: 0.65 },
  { id: 'normal', label: 'Normal', factor: 1.0 },
  { id: 'rapido', label: 'Rápido', factor: 1.25 },
  { id: 'expresso', label: 'Expresso', factor: 1.5 },
];

export function clampSpeedFactor(value: number): number {
  if (!Number.isFinite(value)) return 1.0;
  return Math.round(Math.min(MAX_SPEED_FACTOR, Math.max(MIN_SPEED_FACTOR, value)) * 100) / 100;
}

export function getSpeedLabel(factor: number): string {
  if (factor <= 0.75) return 'Suave';
  if (factor <= 1.1) return 'Normal';
  if (factor <= 1.35) return 'Rápido';
  return 'Expresso';
}

export const DEFAULT_PROFILE: PlayerProfile = {
  stars: 150,
  bestScore: 0,
  bestDistance: 0,
  totalGifts: 0,
  totalBnccCorrect: 0,
  totalBnccAnswered: 0,
  bnccHistory: [],
  selectedGrade: 5,
  selectedSubject: 'misto',
  upgrades: {
    speed: 1,
    magnet: 1,
    shield: 1,
    bnccBonus: 1,
  },
  customization: {
    paint: 'natal',
    runner: 'dourado',
    trail: 'neve',
    accessory: 'saco_classico',
  },
  unlockedPaints: ['natal'],
  unlockedRunners: ['dourado'],
  unlockedTrails: ['neve'],
  unlockedAccessories: ['saco_classico'],
  speedFactor: 1.0,
  muted: false,
  musicMuted: false,
  theme: 'dark',
};

export function loadPlayerProfile(): PlayerProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const theme = parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : 'dark';
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      bnccHistory: Array.isArray(parsed.bnccHistory) ? parsed.bnccHistory.slice(-40) : [],
      upgrades: { ...DEFAULT_PROFILE.upgrades, ...(parsed.upgrades ?? {}) },
      customization: { ...DEFAULT_PROFILE.customization, ...(parsed.customization ?? {}) },
      unlockedPaints: parsed.unlockedPaints?.length ? parsed.unlockedPaints : ['natal'],
      unlockedRunners: parsed.unlockedRunners?.length ? parsed.unlockedRunners : ['dourado'],
      unlockedTrails: parsed.unlockedTrails?.length ? parsed.unlockedTrails : ['neve'],
      unlockedAccessories: parsed.unlockedAccessories?.length ? parsed.unlockedAccessories : ['saco_classico'],
      speedFactor: clampSpeedFactor(parsed.speedFactor ?? 1.0),
      theme,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function savePlayerProfile(profile: PlayerProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function getUpgradeCost(spec: UpgradeSpec, currentLevel: number): number {
  return spec.baseCost + (currentLevel - 1) * spec.costStep;
}

export function getStreetForDistance(meters: number): {
  stop: ItaubaRouteStop;
  lap: number;
} {
  const safeMeters = Math.max(0, meters);
  const lap = Math.floor(safeMeters / ITAUBA_ROUTE_LOOP_METERS) + 1;
  const loopMeters = safeMeters % ITAUBA_ROUTE_LOOP_METERS;
  let current = ITAUBA_STREETS[0];
  for (const s of ITAUBA_STREETS) {
    if (loopMeters >= s.startMeters) {
      current = s;
    }
  }
  return { stop: current, lap };
}
