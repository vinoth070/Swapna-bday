import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { clamp01, normalizeProgress, seededRandom, smoothProgress } from '@/src/utils/math';

interface BalloonSpec {
  id: string;
  baseX: number;
  baseY: number;
  baseZ: number;
  riseHeight: number;
  scale: number;
  color: string;
  start: number;
  end: number;
  swayAmp: number;
  phase: number;
}

function createBalloonBodyGeometry(): THREE.LatheGeometry {
  // Sculpted natural teardrop balloon silhouette (never a flat circle or plain sphere)
  const pts = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.055, -0.56), // Knot lip
    new THREE.Vector2(0.03, -0.52),
    new THREE.Vector2(0.16, -0.4),
    new THREE.Vector2(0.36, -0.15),
    new THREE.Vector2(0.45, 0.14),
    new THREE.Vector2(0.38, 0.42),
    new THREE.Vector2(0.18, 0.58),
    new THREE.Vector2(0.0, 0.62),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

function createStringGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.56, 0),
    new THREE.Vector3(0.05, -1.05, 0.03),
    new THREE.Vector3(-0.04, -1.55, -0.02),
    new THREE.Vector3(0.03, -2.05, 0.02),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.011, 5, false);
}

export function BalloonSystem() {
  const tier = useExperienceStore((s) => s.performanceTier);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const groupRefs = useRef<(THREE.Group | null)[]>([]);

  const bodyGeo = useMemo(() => createBalloonBodyGeometry(), []);
  const stringGeo = useMemo(() => createStringGeometry(), []);

  const balloons = useMemo<BalloonSpec[]>(() => {
    const rand = seededRandom(4404);
    const palette = ['#f0b2c4', '#e8c782', '#c3b0e8', '#f7ede2', '#e08ba3', '#f5dca4'];
    const items: BalloonSpec[] = [];

    // Wave 1: Gentle celebration balloons rising during Garden -> Gift Garden transition (0.14 .. 0.35)
    const wave1Count = tier === 'LOW' ? 4 : 8;
    for (let i = 0; i < wave1Count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      items.push({
        id: `b-w1-${i}`,
        baseX: side * (5.2 + rand() * 5.5),
        baseY: -1.5,
        baseZ: -44 - i * 9.2,
        riseHeight: 9.5 + rand() * 4.5,
        scale: 0.78 + rand() * 0.35,
        color: palette[i % palette.length],
        start: 0.13 + (i / wave1Count) * 0.14,
        end: 0.24 + (i / wave1Count) * 0.13,
        swayAmp: 0.45 + rand() * 0.4,
        phase: rand() * Math.PI * 2,
      });
    }

    // Wave 2: Celestial Memory Garden & Story drifting pearl/gold balloons (0.72 .. 0.93)
    const wave2Count = tier === 'LOW' ? 5 : 10;
    for (let i = 0; i < wave2Count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      items.push({
        id: `b-w2-${i}`,
        baseX: side * (5.8 + rand() * 6.5),
        baseY: 2.0,
        baseZ: -302 - i * 10.0,
        riseHeight: 9.0 + rand() * 4.5,
        scale: 0.8 + rand() * 0.38,
        color: palette[(i + 2) % palette.length],
        start: 0.715 + (i / wave2Count) * 0.14,
        end: 0.84 + (i / wave2Count) * 0.11,
        swayAmp: 0.5 + rand() * 0.4,
        phase: rand() * Math.PI * 2,
      });
    }

    // Wave 3: Grand Final Celebration Balloon Ascent (0.92 .. 1.00)
    const wave3Count = tier === 'LOW' ? 8 : 16;
    for (let i = 0; i < wave3Count; i++) {
      const angle = (i / wave3Count) * Math.PI * 2;
      const r = 6.5 + (i % 3) * 3.8;
      items.push({
        id: `b-w3-${i}`,
        baseX: Math.cos(angle) * r,
        baseY: 5.5,
        baseZ: -438 + Math.sin(angle) * r,
        riseHeight: 7.5 + (i % 4) * 2.1,
        scale: 0.85 + rand() * 0.42,
        color: palette[i % palette.length],
        start: 0.925 + (i % 4) * 0.01,
        end: 1.0,
        swayAmp: 0.55 + rand() * 0.35,
        phase: rand() * Math.PI * 2,
      });
    }

    return items;
  }, [tier]);

  const stringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ead9be',
        roughness: 0.5,
        metalness: 0.3,
      }),
    [],
  );

  const balloonMats = useMemo(
    () =>
      balloons.map(
        (b) =>
          new THREE.MeshPhysicalMaterial({
            color: b.color,
            roughness: 0.24,
            metalness: 0.08,
            clearcoat: 0.88,
            clearcoatRoughness: 0.15,
            transparent: true,
            opacity: 0.95,
          }),
      ),
    [balloons],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = experienceRuntime.smoothedProgress;
    const motionScale = reducedMotion ? 0.25 : 1.0;

    for (let i = 0; i < balloons.length; i++) {
      const b = balloons[i];
      const grp = groupRefs.current[i];
      if (!grp) continue;

      // Deterministic scroll progress window (reversible forward & backward)
      const activeWin = p >= b.start - 0.05 && p <= b.end + 0.06;
      grp.visible = activeWin;
      if (!activeWin) continue;

      const riseT = smoothProgress(normalizeProgress(p, b.start, b.end));
      const fadeOut = 1 - smoothProgress(normalizeProgress(p, b.end + 0.02, b.end + 0.06));
      const fadeIn = smoothProgress(normalizeProgress(p, b.start - 0.04, b.start + 0.02));
      const visScale = clamp01(fadeIn * fadeOut);

      const swayX = Math.sin(t * 0.95 + b.phase + riseT * 3.0) * b.swayAmp * motionScale;
      const swayZ = Math.cos(t * 0.75 + b.phase) * 0.25 * motionScale;

      grp.position.set(
        b.baseX + swayX,
        b.baseY + riseT * b.riseHeight + Math.sin(t * 1.4 + b.phase) * 0.16 * motionScale,
        b.baseZ + swayZ,
      );
      grp.rotation.z = Math.sin(t * 0.9 + b.phase) * 0.09 * motionScale;
      grp.rotation.y = Math.cos(t * 0.55 + b.phase) * 0.18 * motionScale;
      grp.scale.setScalar(b.scale * Math.max(0.001, visScale));
    }
  });

  return (
    <group>
      {balloons.map((b, idx) => (
        <group
          key={b.id}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          visible={false}
        >
          <mesh geometry={bodyGeo} material={balloonMats[idx]} castShadow={false} />
          <mesh geometry={stringGeo} material={stringMat} />
        </group>
      ))}
    </group>
  );
}
