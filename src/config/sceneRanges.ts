import { TranslationKey } from '@/src/content/translations';

export interface SceneRange {
  readonly start: number;
  readonly end: number;
  readonly labelKey: TranslationKey;
}

export const SCENE_RANGES = {
  garden: { start: 0.0, end: 0.11, labelKey: 'sceneGarden' },
  pathway: { start: 0.11, end: 0.18, labelKey: 'scenePathway' },
  gifts: { start: 0.18, end: 0.34, labelKey: 'sceneGifts' },
  cake: { start: 0.34, end: 0.44, labelKey: 'sceneCake' },
  candles: { start: 0.44, end: 0.52, labelKey: 'sceneCandles' },
  portal: { start: 0.52, end: 0.59, labelKey: 'scenePortal' },
  memories: { start: 0.59, end: 0.72, labelKey: 'sceneMemories' },
  memoryGarden: { start: 0.72, end: 0.80, labelKey: 'sceneMemoryGarden' },
  emotionalStory: { start: 0.80, end: 0.94, labelKey: 'sceneEmotionalStory' },
  celebration: { start: 0.94, end: 1.0, labelKey: 'sceneCelebration' },
} as const satisfies Record<string, SceneRange>;

export type SceneKey = keyof typeof SCENE_RANGES;

export function getActiveScene(progress: number): { key: SceneKey; labelKey: TranslationKey } {
  const keys = Object.keys(SCENE_RANGES) as SceneKey[];
  for (const key of keys) {
    const range = SCENE_RANGES[key];
    if (progress >= range.start && progress <= range.end) {
      return { key, labelKey: range.labelKey };
    }
  }
  return { key: 'celebration', labelKey: 'sceneCelebration' };
}
