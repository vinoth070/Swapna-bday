import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIER_BUDGETS } from '@/src/config/experienceConfig';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { createGoldenParticleMaterial } from '@/src/shaders/GoldenParticles';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { seededRandom } from '@/src/utils/math';

export function EmotionalMessages() {
  const tier = useExperienceStore((s) => s.performanceTier);
  const budget = TIER_BUDGETS[tier];
  const rootRef = useRef<THREE.Group>(null);
  const petalMat = useMemo(() => createGoldenParticleMaterial(44, 0.85), []);
  const blossomRefs = useRef<(THREE.Mesh | null)[]>([]);

  const petalGeo = useMemo(() => {
    const rand = seededRandom(942);
    const count = Math.floor(budget.petalCount * 1.15);
    const pos = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color('#f7b5c8');
    const c2 = new THREE.Color('#ffe5b4');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 26;
      pos[i * 3 + 1] = 6.5 + rand() * 9.5;
      pos[i * 3 + 2] = -345 - rand() * 64;
      scales[i] = 0.7 + rand() * 1.25;
      phases[i] = rand() * Math.PI * 2;
      const c = i % 3 === 0 ? c2 : c1;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [budget.petalCount]);

  const floatingBlossoms = useMemo(() => {
    const rand = seededRandom(408);
    return Array.from({ length: 20 }).map((_, i) => ({
      pos: [
        (i % 2 === 0 ? -1 : 1) * (4.8 + rand() * 8.5),
        7.6 + rand() * 5.2,
        -350 - (i / 20) * 56,
      ] as [number, number, number],
      scale: 0.24 + rand() * 0.26,
      color: i % 2 === 0 ? '#f6adc2' : '#fff0e6',
    }));
  }, []);

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    const isVisible = p >= SCENE_RANGES.memoryGarden.start + 0.02 && p <= 0.99;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    petalMat.uniforms.uTime.value = t;
    for (let i = 0; i < blossomRefs.current.length; i++) {
      const m = blossomRefs.current[i];
      if (!m) continue;
      m.position.y = floatingBlossoms[i].pos[1] + Math.sin(t * 0.8 + i) * 0.45;
      m.rotation.y = t * 0.4 + i;
      m.rotation.x = Math.sin(t * 0.5 + i) * 0.3;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      <points geometry={petalGeo} material={petalMat} frustumCulled={false} />
      {floatingBlossoms.map((b, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            blossomRefs.current[idx] = el;
          }}
          position={b.pos}
          scale={[b.scale * 1.4, b.scale * 0.45, b.scale]}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={b.color}
            emissive={b.color}
            emissiveIntensity={0.22}
            roughness={0.45}
          />
        </mesh>
      ))}
    </group>
  );
}
