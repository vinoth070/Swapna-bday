import * as THREE from 'three';
import { MemoryPhoto } from '@/src/config/memoryPhotos';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { clamp01, getMemoryPosition, getPathCenterX, groundHeightAt } from '@/src/utils/math';

export interface CameraKeyframe {
  t: number;
  pos: THREE.Vector3;
  look: THREE.Vector3;
}

const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _m0 = new THREE.Vector3();
const _m1 = new THREE.Vector3();
const _temp = new THREE.Vector3();

/**
 * C1-continuous Cubic Hermite spline evaluation over time-indexed keyframes.
 * Ensures exact milestone alignment at every `t` and 100% identical forward/backward paths.
 */
function sampleHermiteKeyframes(
  keyframes: CameraKeyframe[],
  t: number,
  field: 'pos' | 'look',
  out: THREE.Vector3,
): THREE.Vector3 {
  const clamped = clamp01(t);
  const n = keyframes.length;
  if (n === 0) return out.set(0, 2, 12);
  if (n === 1 || clamped <= keyframes[0].t) return out.copy(keyframes[0][field]);
  if (clamped >= keyframes[n - 1].t) return out.copy(keyframes[n - 1][field]);

  let i = 0;
  for (let k = 0; k < n - 1; k++) {
    if (clamped >= keyframes[k].t && clamped <= keyframes[k + 1].t) {
      i = k;
      break;
    }
  }

  const k0 = keyframes[i];
  const k1 = keyframes[i + 1];
  const dt = Math.max(k1.t - k0.t, 1e-6);
  const u = (clamped - k0.t) / dt;

  _p0.copy(k0[field]);
  _p1.copy(k1[field]);

  if (i > 0) {
    const kPrev = keyframes[i - 1];
    const span = Math.max(k1.t - kPrev.t, 1e-6);
    _m0.copy(k1[field]).sub(kPrev[field]).multiplyScalar(dt / span);
  } else {
    _m0.copy(_p1).sub(_p0);
  }

  if (i < n - 2) {
    const kNext = keyframes[i + 2];
    const span = Math.max(kNext.t - k0.t, 1e-6);
    _m1.copy(kNext[field]).sub(k0[field]).multiplyScalar(dt / span);
  } else {
    _m1.copy(_p1).sub(_p0);
  }

  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;

  out.copy(_p0).multiplyScalar(h00);
  _temp.copy(_m0).multiplyScalar(h10);
  out.add(_temp);
  _temp.copy(_p1).multiplyScalar(h01);
  out.add(_temp);
  _temp.copy(_m1).multiplyScalar(h11);
  out.add(_temp);

  return out;
}

export function buildCameraKeyframes(
  photos: MemoryPhoto[],
  isMobile: boolean,
): CameraKeyframe[] {
  const lateralScale = isMobile ? 0.58 : 1.0;

  const gardenY = (z: number, offset = 2.6) => groundHeightAt(getPathCenterX(z), z) + offset;

  const frames: CameraKeyframe[] = [
    // Scene 01: Enchanted Garden (0.00 -> 0.11)
    {
      t: 0.0,
      pos: new THREE.Vector3(0, gardenY(30, 3.2), 30),
      look: new THREE.Vector3(0, gardenY(8, 2.2), 6),
    },
    {
      t: 0.045,
      pos: new THREE.Vector3(getPathCenterX(20) * lateralScale, gardenY(20, 2.6), 20),
      look: new THREE.Vector3(getPathCenterX(0) * lateralScale, gardenY(0, 2.1), 0),
    },
    {
      t: 0.09,
      pos: new THREE.Vector3(getPathCenterX(4) * lateralScale, gardenY(4, 2.5), 4),
      look: new THREE.Vector3(getPathCenterX(-18) * lateralScale, gardenY(-18, 2.1), -18),
    },
    // Scene 02: Illuminated Pathway (0.11 -> 0.18)
    {
      t: 0.135,
      pos: new THREE.Vector3(getPathCenterX(-16) * lateralScale, gardenY(-16, 2.6), -16),
      look: new THREE.Vector3(getPathCenterX(-40) * lateralScale, gardenY(-40, 2.2), -40),
    },
    {
      t: 0.175,
      pos: new THREE.Vector3(getPathCenterX(-38) * lateralScale, 2.8, -38),
      look: new THREE.Vector3(0, 2.2, -56),
    },
    // Scene 03: Grand Gift Garden (0.18 -> 0.34, alternating gentle gaze toward each opening gift)
    {
      t: 0.205,
      pos: new THREE.Vector3(-0.7 * lateralScale, 2.75, -46),
      look: new THREE.Vector3(-3.3 * lateralScale, 2.0, -52),
    },
    {
      t: 0.232,
      pos: new THREE.Vector3(0.7 * lateralScale, 2.75, -58),
      look: new THREE.Vector3(3.2 * lateralScale, 2.0, -64),
    },
    {
      t: 0.26,
      pos: new THREE.Vector3(-0.7 * lateralScale, 2.8, -71),
      look: new THREE.Vector3(-3.3 * lateralScale, 2.0, -77),
    },
    {
      t: 0.286,
      pos: new THREE.Vector3(0.7 * lateralScale, 2.8, -84),
      look: new THREE.Vector3(3.2 * lateralScale, 2.0, -90),
    },
    {
      t: 0.312,
      pos: new THREE.Vector3(-0.65 * lateralScale, 2.85, -97),
      look: new THREE.Vector3(-3.0 * lateralScale, 2.1, -103),
    },
    {
      t: 0.334,
      pos: new THREE.Vector3(0.65 * lateralScale, 2.9, -110),
      look: new THREE.Vector3(2.9 * lateralScale, 2.1, -116),
    },
    // Scene 04: Approach & Heroic 3/4 Orbit around the Birthday Cake (0.34 -> 0.44)
    {
      t: 0.365,
      pos: new THREE.Vector3(0, 3.8, isMobile ? -122.2 : -124),
      look: new THREE.Vector3(0, 2.7, -142),
    },
    {
      t: 0.415,
      pos: new THREE.Vector3(6.0 * lateralScale, 4.45, isMobile ? -133.4 : -135.2),
      look: new THREE.Vector3(0, 2.9, -142),
    },
    // Scene 05: Candle Sequence (0.44 -> 0.52)
    {
      t: 0.455,
      pos: new THREE.Vector3(2.2 * lateralScale, 5.15, isMobile ? -131.6 : -133.2),
      look: new THREE.Vector3(0, 3.9, -142),
    },
    {
      t: 0.495,
      pos: new THREE.Vector3(-1.3 * lateralScale, 5.15, isMobile ? -131.8 : -133.4),
      look: new THREE.Vector3(0, 4.0, -142),
    },
    {
      t: 0.518,
      pos: new THREE.Vector3(0, 4.85, isMobile ? -133.2 : -134.8),
      look: new THREE.Vector3(0, 4.85, -142),
    },
    // Scene 06: Cake Golden Mandala Portal Transition (0.52 -> 0.59, z = -142 -> -196)
    {
      t: 0.538,
      pos: new THREE.Vector3(0, 4.85, -141.6),
      look: new THREE.Vector3(0, 4.85, -162),
    },
    {
      t: 0.564,
      pos: new THREE.Vector3(0, 5.05, -168),
      look: new THREE.Vector3(0, 5.25, -196),
    },
    {
      t: 0.588,
      pos: new THREE.Vector3(0, 5.35, -196),
      look: new THREE.Vector3(0, 5.5, -214),
    },
  ];

  // Scene 07: Dynamic Spiral Memory Universe waypoints (0.59 -> 0.72) — Preserved spiral path
  const totalPhotos = Math.max(photos.length, 1);
  const memStart = SCENE_RANGES.memories.start;
  const memSpan = SCENE_RANGES.memories.end - memStart;

  for (let idx = 0; idx < totalPhotos; idx++) {
    const ratio = (idx + 0.5) / totalPhotos;
    const t = memStart + ratio * memSpan;
    const photoPos = getMemoryPosition(idx, totalPhotos, 4.6, 0.68, 1.65, isMobile);
    const camZ = photoPos.z + (isMobile ? 10.4 : 7.8);
    const camX = photoPos.x * (isMobile ? 0.45 : 0.22);
    const camY = photoPos.y - (isMobile ? 0.25 : 0.15);

    frames.push({
      t,
      pos: new THREE.Vector3(camX, camY, camZ),
      look: new THREE.Vector3(photoPos.x * (isMobile ? 0.78 : 0.62), photoPos.y, photoPos.z),
    });
  }

  // Exit Spiral cleanly into Scene 08: Celestial Memory Garden (0.72 -> 0.80)
  const lastPhotoPos = getMemoryPosition(
    totalPhotos - 1,
    totalPhotos,
    4.6,
    0.68,
    1.65,
    isMobile,
  );
  frames.push(
    {
      t: 0.724,
      pos: new THREE.Vector3(0, Math.max(7.6, lastPhotoPos.y), -292),
      look: new THREE.Vector3(0, 7.2, -312),
    },
    {
      t: 0.744,
      pos: new THREE.Vector3(-0.75 * lateralScale, 8.2, -301),
      look: new THREE.Vector3(-2.4 * lateralScale, 7.8, -310),
    },
    {
      t: 0.765,
      pos: new THREE.Vector3(0.75 * lateralScale, 8.4, -319),
      look: new THREE.Vector3(2.4 * lateralScale, 8.0, -328),
    },
    {
      t: 0.784,
      pos: new THREE.Vector3(-0.65 * lateralScale, 8.6, -337),
      look: new THREE.Vector3(-2.3 * lateralScale, 8.2, -346),
    },
    // Scene 09: Emotional Storytelling Chapters Promenade over Water & Blossoms (0.80 -> 0.94)
    {
      t: 0.82,
      pos: new THREE.Vector3(0, 8.8, -356),
      look: new THREE.Vector3(0, 8.6, -382),
    },
    {
      t: 0.875,
      pos: new THREE.Vector3(0, 9.2, -378),
      look: new THREE.Vector3(0, 9.1, -404),
    },
    {
      t: 0.932,
      pos: new THREE.Vector3(0, 9.6, -400),
      look: new THREE.Vector3(0, 9.6, -424),
    },
    // Scene 10: Passing through the Grand Floral Archway (z=-410) & Sweeping Celebration Reveal (0.94 -> 1.00)
    {
      t: 0.955,
      pos: new THREE.Vector3(0, 10.1, -412),
      look: new THREE.Vector3(0, 9.6, -438),
    },
    {
      t: 0.978,
      pos: new THREE.Vector3(0, isMobile ? 12.6 : 11.4, -416),
      look: new THREE.Vector3(0, 9.5, -438),
    },
    {
      t: 1.0,
      pos: new THREE.Vector3(0, isMobile ? 14.4 : 12.8, isMobile ? -403 : -408),
      look: new THREE.Vector3(0, 9.4, -438),
    },
  );

  frames.sort((a, b) => a.t - b.t);
  return frames;
}

export function evaluateCameraPath(
  keyframes: CameraKeyframe[],
  progress: number,
  outPosition: THREE.Vector3,
  outLookAt: THREE.Vector3,
): void {
  sampleHermiteKeyframes(keyframes, progress, 'pos', outPosition);
  sampleHermiteKeyframes(keyframes, progress, 'look', outLookAt);
}
