export type PerformanceTier = 'HIGH' | 'MEDIUM' | 'LOW';

export interface ExperienceConfig {
  recipientTitle: string;
  scrollDistancePx: number;
  cakeCenter: [number, number, number];
  portalCenter: [number, number, number];
  celebrationCenter: [number, number, number];
}

export const EXPERIENCE_CONFIG: ExperienceConfig = {
  recipientTitle: 'Amma',
  scrollDistancePx: 24000,
  cakeCenter: [0, 0, -142],
  portalCenter: [0, 4.85, -142],
  celebrationCenter: [0, 8, -438],
};

export interface TierBudgets {
  dpr: [number, number];
  flowerCount: number;
  grassCount: number;
  treeCount: number;
  fireflyCount: number;
  petalCount: number;
  starCount: number;
  butterflyCount: number;
  memoryLightCount: number;
  enableShadows: boolean;
  shadowMapSize: number;
  enablePostProcessing: boolean;
}

export const TIER_BUDGETS: Record<PerformanceTier, TierBudgets> = {
  HIGH: {
    dpr: [1, 1.5],
    flowerCount: 950,
    grassCount: 1200,
    treeCount: 34,
    fireflyCount: 360,
    petalCount: 160,
    starCount: 1400,
    butterflyCount: 14,
    memoryLightCount: 44,
    enableShadows: true,
    shadowMapSize: 1024,
    enablePostProcessing: true,
  },
  MEDIUM: {
    dpr: [1, 1.25],
    flowerCount: 620,
    grassCount: 750,
    treeCount: 24,
    fireflyCount: 240,
    petalCount: 110,
    starCount: 900,
    butterflyCount: 10,
    memoryLightCount: 32,
    enableShadows: true,
    shadowMapSize: 512,
    enablePostProcessing: true,
  },
  LOW: {
    dpr: [1, 1],
    flowerCount: 360,
    grassCount: 400,
    treeCount: 16,
    fireflyCount: 140,
    petalCount: 70,
    starCount: 550,
    butterflyCount: 6,
    memoryLightCount: 20,
    enableShadows: false,
    shadowMapSize: 512,
    enablePostProcessing: false,
  },
};
