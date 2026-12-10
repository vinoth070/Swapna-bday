import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MEMORY_COSMOS_GIFTS } from '@/src/config/gifts';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { GiftBox3D } from '@/src/objects/GiftBox3D';
import { experienceRuntime } from '@/src/store/useExperienceStore';
import { seededRandom } from '@/src/utils/math';

export function GiftMemories() {
  const rootRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Floating translucent crystal-gold decorative accents harmonizing over the Celestial Memory Garden
  const floatingOrnaments = useMemo(() => {
    const rand = seededRandom(612);
    return Array.from({ length: 12 }).map((_, i) => ({
      pos: [
        (i % 2 === 0 ? -1 : 1) * (6.2 + rand() * 5.2),
        7.4 + rand() * 4.2,
        -304 - (i / 12) * 48,
      ] as [number, number, number],
      scale: 0.42 + rand() * 0.48,
      color: i % 3 === 0 ? '#e7c37c' : i % 3 === 1 ? '#b89ee6' : '#f0a6bb',
    }));
  }, []);

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    const isVisible = p >= SCENE_RANGES.memories.end - 0.05 && p <= SCENE_RANGES.emotionalStory.start + 0.06;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    for (let i = 0; i < ringRefs.current.length; i++) {
      const m = ringRefs.current[i];
      if (!m) continue;
      m.rotation.x = t * 0.25 + i;
      m.rotation.y = t * 0.32 + i * 0.7;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* 3 Hero Memory Gifts Opening via Scroll over the Water Garden */}
      {MEMORY_COSMOS_GIFTS.map((gift, idx) => (
        <GiftBox3D key={gift.id} config={gift} seatOnTerrain={false} index={idx + 10} />
      ))}

      {/* Supporting Floating Crystal Cubes & Golden Rings */}
      {floatingOrnaments.map((orn, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            ringRefs.current[idx] = el;
          }}
          position={orn.pos}
          scale={orn.scale}
        >
          {idx % 2 === 0 ? (
            <boxGeometry args={[1, 1, 1]} />
          ) : (
            <torusGeometry args={[0.7, 0.08, 12, 28]} />
          )}
          <meshPhysicalMaterial
            color={orn.color}
            roughness={0.22}
            metalness={0.32}
            transparent
            opacity={0.52}
            clearcoat={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}
