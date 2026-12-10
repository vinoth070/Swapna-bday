import * as THREE from 'three';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { GiftAnimationConfig } from '@/src/config/gifts';
import { CandleConfig } from '@/src/config/messages';
import { clamp01, normalizeProgress, smoothProgress, smootherProgress } from '@/src/utils/math';

export type GiftVisualState =
  | 'Hidden'
  | 'Approaching'
  | 'Highlighted'
  | 'Opening'
  | 'Revealed'
  | 'PassingBehindCamera';

export interface GiftFrameState {
  state: GiftVisualState;
  approach: number;
  highlight: number;
  reveal: number;
  lidAngle: number;
  bowLoosen: number;
  innerGlow: number;
  memoryScale: number;
  particleLift: number;
}

export function evaluateGiftState(progress: number, gift: GiftAnimationConfig): GiftFrameState {
  const approachStart = Math.max(0, gift.start - 0.032);
  const approach = smoothProgress(normalizeProgress(progress, approachStart, gift.start));
  const reveal = smootherProgress(normalizeProgress(progress, gift.start, gift.reveal));
  const highlight =
    Math.sin(clamp01(normalizeProgress(progress, approachStart, gift.end)) * Math.PI);
  const passing = normalizeProgress(progress, gift.end, gift.end + 0.03);

  let state: GiftVisualState = 'Hidden';
  if (progress < approachStart) state = 'Hidden';
  else if (progress < gift.start) state = 'Approaching';
  else if (progress < gift.reveal * 0.98 && reveal < 0.15) state = 'Highlighted';
  else if (reveal < 0.98) state = 'Opening';
  else if (passing < 0.5) state = 'Revealed';
  else state = 'PassingBehindCamera';

  return {
    state,
    approach,
    highlight,
    reveal,
    lidAngle: -reveal * Math.PI * 0.48,
    bowLoosen: smoothProgress(normalizeProgress(reveal, 0, 0.35)),
    innerGlow: smoothProgress(normalizeProgress(reveal, 0.12, 0.8)),
    memoryScale: smootherProgress(normalizeProgress(reveal, 0.25, 1)),
    particleLift: smoothProgress(normalizeProgress(reveal, 0.2, 1)),
  };
}

export interface CandleFrameState {
  flameScale: number;
  flameOpacity: number;
  lightIntensity: number;
  smokeAmount: number;
  smokeRise: number;
  extinguishedProgress: number;
}

export function evaluateCandleState(
  globalProgress: number,
  candle: CandleConfig,
): CandleFrameState {
  const candleSceneProgress = normalizeProgress(
    globalProgress,
    SCENE_RANGES.candles.start,
    SCENE_RANGES.candles.end,
  );
  const ext = smoothProgress(
    normalizeProgress(candleSceneProgress, candle.start, candle.end),
  );

  const lit = 1 - ext;
  const flameScale = Math.max(0, lit);
  const flameOpacity = Math.pow(lit, 0.75);
  const lightIntensity = lit * 0.95;

  const smokeWindow = normalizeProgress(candleSceneProgress, candle.start + 0.01, candle.end + 0.14);
  const smokeAmount = Math.sin(smokeWindow * Math.PI) * (ext > 0.05 ? 1 : 0);
  const smokeRise = smokeWindow;

  return {
    flameScale,
    flameOpacity,
    lightIntensity,
    smokeAmount,
    smokeRise,
    extinguishedProgress: ext,
  };
}

export interface EnvironmentMood {
  backgroundColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  keyColor: THREE.Color;
  keyIntensity: number;
}

const MOOD_GARDEN_BG = new THREE.Color('#0c0a1d');
const MOOD_GARDEN_FOG = new THREE.Color('#130f29');
const MOOD_GIFT_BG = new THREE.Color('#130d24');
const MOOD_GIFT_FOG = new THREE.Color('#1c1433');
const MOOD_CAKE_BG = new THREE.Color('#140d24');
const MOOD_CAKE_FOG = new THREE.Color('#1e1435');
const MOOD_PORTAL_BG = new THREE.Color('#160a2b');
const MOOD_PORTAL_FOG = new THREE.Color('#21113f');
const MOOD_MEMORY_BG = new THREE.Color('#0c071e');
const MOOD_MEMORY_FOG = new THREE.Color('#130b2b');
const MOOD_CELESTIAL_BG = new THREE.Color('#13112b');
const MOOD_CELESTIAL_FOG = new THREE.Color('#1c183c');
const MOOD_STORY_BG = new THREE.Color('#181330');
const MOOD_STORY_FOG = new THREE.Color('#231a40');
const MOOD_CELEBRATION_BG = new THREE.Color('#1c112d');
const MOOD_CELEBRATION_FOG = new THREE.Color('#28183d');

const HEMI_SKY_COOL = new THREE.Color('#a6b4f0');
const HEMI_SKY_WARM = new THREE.Color('#f7d9b0');
const HEMI_SKY_VIOLET = new THREE.Color('#c2aaf2');
const HEMI_GROUND_DARK = new THREE.Color('#241c36');

const KEY_MOON = new THREE.Color('#d2dcff');
const KEY_GOLD = new THREE.Color('#ffdfad');
const KEY_ROSE_GOLD = new THREE.Color('#ffe2ca');

export function evaluateEnvironmentMood(progress: number, target: EnvironmentMood): void {
  const p = clamp01(progress);

  if (p < SCENE_RANGES.gifts.start) {
    const t = smoothProgress(normalizeProgress(p, 0, SCENE_RANGES.gifts.start));
    target.backgroundColor.copy(MOOD_GARDEN_BG).lerp(MOOD_GIFT_BG, t);
    target.fogColor.copy(MOOD_GARDEN_FOG).lerp(MOOD_GIFT_FOG, t);
    target.fogDensity = THREE.MathUtils.lerp(0.01, 0.0088, t);
    target.hemiSky.copy(HEMI_SKY_COOL).lerp(HEMI_SKY_WARM, t * 0.45);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = THREE.MathUtils.lerp(0.96, 1.05, t);
    target.keyColor.copy(KEY_MOON).lerp(KEY_GOLD, t * 0.5);
    target.keyIntensity = THREE.MathUtils.lerp(1.22, 1.35, t);
  } else if (p < SCENE_RANGES.cake.start) {
    const t = smoothProgress(normalizeProgress(p, SCENE_RANGES.gifts.start, SCENE_RANGES.cake.start));
    target.backgroundColor.copy(MOOD_GIFT_BG).lerp(MOOD_CAKE_BG, t);
    target.fogColor.copy(MOOD_GIFT_FOG).lerp(MOOD_CAKE_FOG, t);
    target.fogDensity = THREE.MathUtils.lerp(0.0088, 0.008, t);
    target.hemiSky.copy(HEMI_SKY_COOL).lerp(HEMI_SKY_WARM, 0.45 + t * 0.35);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = 1.04;
    target.keyColor.copy(KEY_GOLD);
    target.keyIntensity = THREE.MathUtils.lerp(1.32, 1.18, t);
  } else if (p < SCENE_RANGES.portal.start) {
    target.backgroundColor.copy(MOOD_CAKE_BG);
    target.fogColor.copy(MOOD_CAKE_FOG);
    target.fogDensity = 0.0076;
    target.hemiSky.copy(HEMI_SKY_WARM);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = 0.94;
    target.keyColor.copy(KEY_GOLD);
    target.keyIntensity = 1.12;
  } else if (p < SCENE_RANGES.memories.start) {
    const t = smoothProgress(normalizeProgress(p, SCENE_RANGES.portal.start, SCENE_RANGES.memories.start));
    target.backgroundColor.copy(MOOD_PORTAL_BG).lerp(MOOD_MEMORY_BG, t);
    target.fogColor.copy(MOOD_PORTAL_FOG).lerp(MOOD_MEMORY_FOG, t);
    target.fogDensity = THREE.MathUtils.lerp(0.011, 0.006, t);
    target.hemiSky.copy(HEMI_SKY_VIOLET);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = 0.88;
    target.keyColor.copy(KEY_ROSE_GOLD);
    target.keyIntensity = 1.25;
  } else if (p < SCENE_RANGES.memoryGarden.start) {
    target.backgroundColor.copy(MOOD_MEMORY_BG);
    target.fogColor.copy(MOOD_MEMORY_FOG);
    target.fogDensity = 0.006;
    target.hemiSky.copy(HEMI_SKY_VIOLET);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = 0.88;
    target.keyColor.copy(KEY_ROSE_GOLD);
    target.keyIntensity = 1.28;
  } else if (p < SCENE_RANGES.emotionalStory.start) {
    const t = smoothProgress(
      normalizeProgress(p, SCENE_RANGES.memoryGarden.start, SCENE_RANGES.emotionalStory.start),
    );
    target.backgroundColor.copy(MOOD_MEMORY_BG).lerp(MOOD_CELESTIAL_BG, t);
    target.fogColor.copy(MOOD_MEMORY_FOG).lerp(MOOD_CELESTIAL_FOG, t);
    target.fogDensity = THREE.MathUtils.lerp(0.006, 0.0072, t);
    target.hemiSky.copy(HEMI_SKY_VIOLET).lerp(HEMI_SKY_WARM, t * 0.45);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = THREE.MathUtils.lerp(0.88, 1.0, t);
    target.keyColor.copy(KEY_ROSE_GOLD).lerp(KEY_GOLD, t * 0.5);
    target.keyIntensity = THREE.MathUtils.lerp(1.28, 1.4, t);
  } else if (p < SCENE_RANGES.celebration.start) {
    const t = smoothProgress(
      normalizeProgress(p, SCENE_RANGES.emotionalStory.start, SCENE_RANGES.celebration.start),
    );
    target.backgroundColor.copy(MOOD_CELESTIAL_BG).lerp(MOOD_STORY_BG, t);
    target.fogColor.copy(MOOD_CELESTIAL_FOG).lerp(MOOD_STORY_FOG, t);
    target.fogDensity = THREE.MathUtils.lerp(0.0072, 0.0065, t);
    target.hemiSky.copy(HEMI_SKY_WARM);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = THREE.MathUtils.lerp(1.0, 1.12, t);
    target.keyColor.copy(KEY_GOLD);
    target.keyIntensity = THREE.MathUtils.lerp(1.4, 1.55, t);
  } else {
    const t = smoothProgress(normalizeProgress(p, SCENE_RANGES.celebration.start, 1));
    target.backgroundColor.copy(MOOD_STORY_BG).lerp(MOOD_CELEBRATION_BG, t);
    target.fogColor.copy(MOOD_STORY_FOG).lerp(MOOD_CELEBRATION_FOG, t);
    target.fogDensity = THREE.MathUtils.lerp(0.0065, 0.0052, t);
    target.hemiSky.copy(HEMI_SKY_WARM);
    target.hemiGround.copy(HEMI_GROUND_DARK);
    target.hemiIntensity = 1.18;
    target.keyColor.copy(KEY_GOLD);
    target.keyIntensity = 1.6;
  }
}
