/**
 * Centralized Selective Glow configuration.
 * - Background environment, side flowers, butterflies, magical particles,
 *   and cake decorative rings carry HDR emissives that trigger selective bloom.
 * - ONLY the birthday cake body remains strictly non-emissive (`emissiveIntensity: 0`)
 *   and below the bloom luminance threshold so its frosting colors stay natural and crisp.
 */
export const visualGlowSettings = {
  bloom: {
    threshold: 0.86,
    highStrength: 0.56,
    mediumStrength: 0.44,
    radius: 0.58,
  },
  environment: {
    hemiBase: 0.96,
    skyHorizonGlow: 0.56,
    pathOrbEmissive: 1.35,
  },
  flowers: {
    petalEmissiveIntensity: 0.46,
    centerEmissiveIntensity: 1.25,
  },
  butterflies: {
    wingEmissiveBase: 0.68,
    wingEmissiveStep: 0.14,
    trailOpacity: 0.85,
  },
  trees: {
    foliageEmissiveIntensity: 0.16,
    blossomEmissiveIntensity: 1.15,
  },
  magicalParticles: {
    hdrBoost: 1.25,
    memoryLightIntensity: 1.35,
  },
  cakeBody: {
    emissiveIntensity: 0,
    envMapIntensity: 0.28,
    spotlightIntensity: 0.95,
  },
  cakeDecorativeRings: {
    wreathEmissiveIntensity: 1.35,
    petalEmissiveIntensity: 1.15,
    innerHaloEmissiveIntensity: 1.65,
  },
} as const;
