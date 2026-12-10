import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIER_BUDGETS } from '@/src/config/experienceConfig';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { PhotoFrame3D } from '@/src/objects/PhotoFrame3D';
import { createGoldenParticleMaterial } from '@/src/shaders/GoldenParticles';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { getMemoryPosition, normalizeProgress, seededRandom } from '@/src/utils/math';

export function MemoryUniverse() {
  const photos = useExperienceStore((s) => s.photos);
  const isMobile = useExperienceStore((s) => s.isMobile);
  const tier = useExperienceStore((s) => s.performanceTier);
  const budget = TIER_BUDGETS[tier];

  const starMat = useMemo(() => createGoldenParticleMaterial(38, 0.88), []);
  const starsRef = useRef<THREE.Points<THREE.BufferGeometry<THREE.NormalOrGLBufferAttributes>, THREE.Material | THREE.Material[]>>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);

  // Starfield & cosmic nebula dust spanning Memory Universe through Grand Celebration
  const starGeo = useMemo(() => {
    const rand = seededRandom(1204);
    const count = budget.starCount;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#ffe5a3'),
      new THREE.Color('#d2bcff'),
      new THREE.Color('#ffc4d6'),
      new THREE.Color('#fff7eb'),
    ];

    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 7 + Math.pow(rand(), 0.75) * 58;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 8 + Math.sin(angle) * radius * 0.7;
      positions[i * 3 + 2] = -188 - rand() * 280;
      scales[i] = 0.55 + rand() * 1.45;
      phases[i] = rand() * Math.PI * 2;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [budget.starCount]);

  // Luminous Golden Spiral Guide Ribbon connecting all memory photos (preserved spiral geometry)
  const spiralTubeGeo = useMemo(() => {
    const total = Math.max(photos.length, 2);
    const pts: THREE.Vector3[] = [new THREE.Vector3(0, 5.1, -195)];
    for (let i = 0; i < total; i++) {
      const p = getMemoryPosition(i, total, 4.6, 0.68, 1.65, isMobile);
      pts.push(new THREE.Vector3(p.x * 0.55, p.y - 1.5, p.z));
    }
    pts.push(new THREE.Vector3(0, 7.6, -290));
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 120, 0.045, 8, false);
  }, [photos.length, isMobile]);

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    const starsVisible = p >= SCENE_RANGES.portal.start;
    if (starsRef.current) {
      starsRef.current.visible = starsVisible;
    }

    const memRatio = normalizeProgress(p, SCENE_RANGES.memories.start, SCENE_RANGES.memories.end);
    experienceRuntime.activeSpiralIndex = Math.min(
      Math.max(0, Math.floor(memRatio * photos.length)),
      Math.max(0, photos.length - 1),
    );

    const t = clock.getElapsedTime();
    if (starsVisible) {
      starMat.uniforms.uTime.value = t;
    }

    if (ribbonRef.current) {
      const ribbonVisible = p >= SCENE_RANGES.portal.start && p <= SCENE_RANGES.memoryGarden.start + 0.06;
      ribbonRef.current.visible = ribbonVisible;
      if (ribbonVisible) {
        const mat = ribbonRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.34 + 0.1 * Math.sin(t * 1.8);
      }
    }
  });

  return (
    <group>
      {/* Cosmic Galaxy Stars & Floating Stardust */}
      <points ref={starsRef} geometry={starGeo} material={starMat} frustumCulled={false} />

      {/* Luminous Golden Spiral Thread (preserved design) */}
      <mesh ref={ribbonRef} geometry={spiralTubeGeo}>
        <meshBasicMaterial
          color="#f2cf88"
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Alternating Left/Right Spiral Memory Photographs */}
      {photos.map((photo, index) => (
        <PhotoFrame3D
          key={photo.id}
          photo={photo}
          index={index}
          total={photos.length}
          isMobile={isMobile}
        />
      ))}
    </group>
  );
}
