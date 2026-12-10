import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GARDEN_GIFTS } from '@/src/config/gifts';
import { GiftBox3D } from '@/src/objects/GiftBox3D';
import { experienceRuntime } from '@/src/store/useExperienceStore';
import { groundHeightAt, seededRandom } from '@/src/utils/math';

interface AccentGiftSpec {
  pos: [number, number, number];
  scale: number;
  boxColor: string;
  ribbonColor: string;
  rotY: number;
}

export function GiftGarden() {
  const rootRef = useRef<THREE.Group>(null);

  // Decorative supporting gift clusters flanking the hero gifts for depth & richness
  const accentGifts = useMemo<AccentGiftSpec[]>(() => {
    const rand = seededRandom(313);
    const boxPalette = ['#e5c384', '#9a82c4', '#d9899c', '#f3eadb', '#523c78'];
    const ribbonPalette = ['#fff2db', '#e7c178', '#f5d2df'];
    const items: AccentGiftSpec[] = [];

    for (let i = 0; i < 16; i++) {
      const z = -47 - (i / 16) * 74;
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (7.8 + rand() * 6.5);
      const y = groundHeightAt(x, z);
      items.push({
        pos: [x, y, z],
        scale: 0.45 + rand() * 0.45,
        boxColor: boxPalette[i % boxPalette.length],
        ribbonColor: ribbonPalette[i % ribbonPalette.length],
        rotY: rand() * Math.PI,
      });
    }
    return items;
  }, []);

  useFrame(() => {
    const p = experienceRuntime.smoothedProgress;
    if (rootRef.current) {
      rootRef.current.visible = p >= 0.08 && p <= 0.44;
    }
  });

  return (
    <group ref={rootRef}>
      {/* 6 Hero Scroll-Driven Opening Gifts along Left & Right of the Pathway */}
      {GARDEN_GIFTS.map((gift, idx) => (
        <GiftBox3D key={gift.id} config={gift} seatOnTerrain index={idx + 1} />
      ))}

      {/* Supporting Midground & Background Gift Clusters */}
      {accentGifts.map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.rotY, 0]} scale={g.scale}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 1.1, 1.3]} />
            <meshStandardMaterial color={g.boxColor} roughness={0.38} metalness={0.14} />
          </mesh>
          <mesh position={[0, 1.18, 0]} castShadow>
            <boxGeometry args={[1.38, 0.22, 1.38]} />
            <meshStandardMaterial color={g.boxColor} roughness={0.35} metalness={0.16} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[1.34, 1.24, 0.18]} />
            <meshStandardMaterial color={g.ribbonColor} roughness={0.24} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[0.18, 1.24, 1.34]} />
            <meshStandardMaterial color={g.ribbonColor} roughness={0.24} metalness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
