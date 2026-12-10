import * as THREE from 'three';

export function clamp01(value: number): number {
  return THREE.MathUtils.clamp(value, 0, 1);
}

export function normalizeProgress(value: number, start: number, end: number): number {
  if (end <= start) return value >= end ? 1 : 0;
  return clamp01((value - start) / (end - start));
}

export function smoothProgress(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

export function smootherProgress(value: number): number {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function lerpVector(from: THREE.Vector3, to: THREE.Vector3, t: number): THREE.Vector3 {
  return from.clone().lerp(to, clamp01(t));
}

/**
 * Deterministic pseudo-random generator for reproducible foliage, stars, and particles.
 */
export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Shared terrain height function for Scene 01-03 so every stone, flower, tree,
 * and gift pedestal sits flush on the rolling meadow while keeping the central path smooth.
 */
export function getPathCenterX(z: number): number {
  // Smooth S-curve pathway from z = 32 down to z = -142
  if (z < -126) {
    const blend = smoothProgress((z - -142) / 16);
    return Math.sin(-126 * 0.055) * 4.2 * blend;
  }
  const envelope = smoothProgress(clamp01((32 - z) / 22));
  return Math.sin(z * 0.055) * 4.2 * envelope;
}

export function groundHeightAt(x: number, z: number): number {
  // Outside the garden/cake plateau, terrain drops away smoothly
  if (z < -165) return -18;

  const pathX = getPathCenterX(z);
  const distFromPath = Math.abs(x - pathX);

  // Flatten near the stone pathway & around the circular cake plaza (z = -142)
  const distToPlaza = Math.hypot(x, z + 142);
  const plazaFlat = 1 - smoothProgress(clamp01((distToPlaza - 14) / 12));
  const pathFlat = 1 - smoothProgress(clamp01((distFromPath - 3.6) / 7.5));
  const flatFactor = Math.max(plazaFlat, pathFlat);

  // Gentle rolling hills
  const hills =
    Math.sin(x * 0.085 + 0.4) * Math.cos(z * 0.075) * 1.9 +
    Math.sin(x * 0.035 - z * 0.04) * 2.8 +
    Math.cos(x * 0.16 + z * 0.14) * 0.35;

  // Raise distant perimeter hills naturally so there are no empty void edges
  const radialOut = Math.max(0, distFromPath - 24);
  const ridge = Math.min(radialOut * 0.24, 11) * (0.7 + 0.3 * Math.sin(z * 0.09 + x * 0.07));

  return (hills + ridge) * (1 - flatFactor * 0.92);
}

/**
 * Computes a 3D helical position for the Memory Universe photo spiral.
 */
export function getMemoryPosition(
  index: number,
  total: number,
  radius: number,
  heightStep: number,
  turns: number,
  isMobile = false,
): THREE.Vector3 {
  const safeTotal = Math.max(total, 1);
  const ratio = index / safeTotal;
  const theta = ratio * Math.PI * 2 * turns;
  const sideSign = index % 2 === 0 ? -1 : 1;

  const lateralReach = isMobile ? radius * 0.42 : radius;
  const dynamicRadius = lateralReach + Math.sin(theta * 0.5) * (isMobile ? 0.35 : 0.65);

  // Centerline travels from z = -202 to z = -282 while gently rising and sweeping
  const z = -204 - ratio * 76;
  const x = sideSign * ((isMobile ? 1.55 : 2.6) + Math.abs(Math.cos(theta * 0.5)) * (dynamicRadius * 0.55));
  const y = 5.4 + index * heightStep + Math.sin(theta) * (isMobile ? 0.48 : 0.9);

  return new THREE.Vector3(x, y, z);
}
