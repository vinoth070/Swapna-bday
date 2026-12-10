import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIER_BUDGETS } from '@/src/config/experienceConfig';
import { visualGlowSettings } from '@/src/config/glowConfig';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { OrganicTrees, TreePlacement } from '@/src/objects/OrganicTrees';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { seededRandom } from '@/src/utils/math';
import { createStoneTexture, createWaterNormalTexture } from '@/src/utils/textureLoader';

interface MemoryLightSpec {
  baseX: number;
  baseY: number;
  baseZ: number;
  driftAmpX: number;
  driftAmpY: number;
  driftSpeed: number;
  phase: number;
  baseScale: number;
  morphsToStar: boolean;
  color: THREE.Color;
}

/**
 * The Celestial Memory Garden (z = -284 to -412)
 * Replaces the previously empty space after the Spiral Photo Journey with:
 * - A calm reflective water mirror pool with subtle animated ripple normals
 * - Natural terraced garden banks & layered twilight horizon silhouettes
 * - Illuminated stone boardwalk & golden moon-gate arches leading to the finale
 * - Organic multi-branch trees & water-edge lotus clusters
 * - Floating Memory Lights that brighten & morph organically when approached
 */
export function MemoryGardenScene() {
  const tier = useExperienceStore((s) => s.performanceTier);
  const budget = TIER_BUDGETS[tier];

  const rootRef = useRef<THREE.Group>(null);
  const lightCoresRef = useRef<THREE.InstancedMesh>(null);
  const lightHalosRef = useRef<THREE.InstancedMesh>(null);
  const starSymbolsRef = useRef<THREE.InstancedMesh>(null);
  const lotusRef = useRef<THREE.InstancedMesh>(null);

  const waterNormalTex = useMemo(() => createWaterNormalTexture(), []);
  const stoneTex = useMemo(() => createStoneTexture(), []);

  // Layered distant twilight hills framing the Celestial Memory Garden horizon
  const horizonGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(170, 145, 36, 28);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.abs(x);
      // Central basin sits below water surface (y = 5.65); outer banks rise into natural hills
      let h = 4.9;
      if (distFromCenter > 7.5) {
        const bankT = Math.min((distFromCenter - 7.5) / 14, 1);
        h += bankT * bankT * 4.4;
        h += Math.sin(x * 0.16 + z * 0.11) * 1.15 + Math.cos(z * 0.22) * 0.65;
      }
      if (distFromCenter > 26) {
        h += ((distFromCenter - 26) / 30) * 6.5 + Math.sin(z * 0.09 + x * 0.08) * 1.8;
      }
      pos.setY(i, h);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Stone boardwalk slabs connecting Spiral Exit (z=-286) to Grand Floral Archway (z=-410)
  const boardwalkStones = useMemo(() => {
    const items: { z: number; y: number; w: number }[] = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const z = THREE.MathUtils.lerp(-286, -408, u);
      const y = THREE.MathUtils.lerp(5.95, 6.42, u);
      items.push({ z, y, w: 3.4 + Math.sin(u * Math.PI) * 0.45 });
    }
    return items;
  }, []);

  // Organic multi-branch trees along left and right garden banks
  const gardenTrees = useMemo<TreePlacement[]>(() => {
    const rand = seededRandom(824);
    const items: TreePlacement[] = [];
    const total = Math.max(8, Math.floor(budget.treeCount * 0.48));
    for (let i = 0; i < total; i++) {
      const u = i / total;
      const z = -290 - u * 116 + (rand() - 0.5) * 4;
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (9.5 + rand() * 11);
      const bankY = 6.2 + Math.min(Math.abs(x) - 8, 8) * 0.28;
      items.push({
        x,
        y: bankY,
        z,
        scale: 0.95 + rand() * 0.65,
        species: i % 3,
        seed: 2400 + i * 37,
      });
    }
    return items;
  }, [budget.treeCount]);

  // Water-edge lotus clusters
  const lotusData = useMemo(() => {
    const rand = seededRandom(519);
    const count = tier === 'LOW' ? 18 : 34;
    const palette = [
      new THREE.Color('#f7b5c9'),
      new THREE.Color('#ffe5ef'),
      new THREE.Color('#f2cd88'),
    ];
    return Array.from({ length: count }).map((_, i) => ({
      x: (i % 2 === 0 ? -1 : 1) * (2.6 + rand() * 4.5),
      y: 5.76,
      z: -288 - rand() * 115,
      scale: 0.22 + rand() * 0.22,
      color: palette[i % palette.length],
    }));
  }, [tier]);

  useEffect(() => {
    if (!lotusRef.current) return;
    const dummy = new THREE.Object3D();
    lotusData.forEach((l, i) => {
      dummy.position.set(l.x, l.y, l.z);
      dummy.scale.set(l.scale * 1.3, l.scale * 0.55, l.scale * 1.3);
      dummy.rotation.y = i * 0.7;
      dummy.updateMatrix();
      lotusRef.current!.setMatrixAt(i, dummy.matrix);
      lotusRef.current!.setColorAt(i, l.color);
    });
    lotusRef.current.instanceMatrix.needsUpdate = true;
    if (lotusRef.current.instanceColor) lotusRef.current.instanceColor.needsUpdate = true;
  }, [lotusData]);

  // Floating Memory Lights across the Celestial Memory Garden
  const memoryLights = useMemo<MemoryLightSpec[]>(() => {
    const rand = seededRandom(903);
    const palette = [
      new THREE.Color('#ffe19c'),
      new THREE.Color('#f5b4cc'),
      new THREE.Color('#ccb6f7'),
      new THREE.Color('#fff2d6'),
    ];
    return Array.from({ length: budget.memoryLightCount }).map((_, i) => ({
      baseX: (i % 2 === 0 ? -1 : 1) * (2.4 + rand() * 6.8),
      baseY: 7.0 + rand() * 4.2,
      baseZ: -288 - (i / budget.memoryLightCount) * 116,
      driftAmpX: 0.45 + rand() * 0.85,
      driftAmpY: 0.35 + rand() * 0.65,
      driftSpeed: 0.45 + rand() * 0.55,
      phase: rand() * Math.PI * 2,
      baseScale: 0.11 + rand() * 0.08,
      morphsToStar: i % 3 === 0,
      color: palette[i % palette.length],
    }));
  }, [budget.memoryLightCount]);

  useEffect(() => {
    if (lightCoresRef.current) {
      memoryLights.forEach((l, i) => lightCoresRef.current!.setColorAt(i, l.color));
      if (lightCoresRef.current.instanceColor) lightCoresRef.current.instanceColor.needsUpdate = true;
    }
    if (lightHalosRef.current) {
      memoryLights.forEach((l, i) => lightHalosRef.current!.setColorAt(i, l.color));
      if (lightHalosRef.current.instanceColor) lightHalosRef.current.instanceColor.needsUpdate = true;
    }
    if (starSymbolsRef.current) {
      memoryLights.forEach((l, i) => starSymbolsRef.current!.setColorAt(i, l.color));
      if (starSymbolsRef.current.instanceColor) starSymbolsRef.current.instanceColor.needsUpdate = true;
    }
  }, [memoryLights]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const starDummy = useMemo(() => new THREE.Object3D(), []);
  const haloDummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock, camera }) => {
    const p = experienceRuntime.smoothedProgress;
    const isVisible = p >= SCENE_RANGES.memories.start + 0.04 && p <= 0.99;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = clock.getElapsedTime();

    // Gentle water surface shimmer
    waterNormalTex.offset.x = t * 0.012;
    waterNormalTex.offset.y = t * 0.018;

    if (lightCoresRef.current && lightHalosRef.current && starSymbolsRef.current) {
      const camZ = camera.position.z;
      for (let i = 0; i < memoryLights.length; i++) {
        const l = memoryLights[i];
        const x = l.baseX + Math.sin(t * l.driftSpeed + l.phase) * l.driftAmpX;
        const y = l.baseY + Math.cos(t * l.driftSpeed * 1.15 + l.phase) * l.driftAmpY;
        const z = l.baseZ;

        const distZ = Math.abs(camZ - z);
        const proximity = THREE.MathUtils.clamp(1 - distZ / 18, 0, 1);
        const pulse = 1 + Math.sin(t * 2.2 + l.phase) * 0.16;
        const coreScale = l.baseScale * pulse * (1 + proximity * 0.65);

        dummy.position.set(x, y, z);
        dummy.scale.setScalar(coreScale);
        dummy.updateMatrix();
        lightCoresRef.current.setMatrixAt(i, dummy.matrix);

        haloDummy.position.set(x, y, z);
        haloDummy.scale.setScalar(coreScale * (2.6 + proximity * 1.5));
        haloDummy.updateMatrix();
        lightHalosRef.current.setMatrixAt(i, haloDummy.matrix);

        if (l.morphsToStar && proximity > 0.15) {
          starDummy.position.set(x, y, z);
          starDummy.rotation.set(t * 0.8 + i, t * 1.1 + i, 0);
          starDummy.scale.setScalar(proximity * 0.34);
          starDummy.updateMatrix();
        } else {
          starDummy.position.set(x, y, z);
          starDummy.scale.setScalar(0.0001);
          starDummy.updateMatrix();
        }
        starSymbolsRef.current.setMatrixAt(i, starDummy.matrix);
      }
      lightCoresRef.current.instanceMatrix.needsUpdate = true;
      lightHalosRef.current.instanceMatrix.needsUpdate = true;
      starSymbolsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* Natural Surrounding Twilight Valley & Terraced Garden Banks */}
      <mesh geometry={horizonGeo} position={[0, 0, -350]} receiveShadow>
        <meshStandardMaterial color="#181629" roughness={0.94} metalness={0.02} />
      </mesh>

      {/* Reflective Celestial Water Pool */}
      <mesh position={[0, 5.72, -348]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 128]} />
        <meshPhysicalMaterial
          color="#161b34"
          roughness={0.14}
          metalness={0.28}
          clearcoat={0.85}
          clearcoatRoughness={0.12}
          normalMap={waterNormalTex}
          normalScale={new THREE.Vector2(0.28, 0.28)}
        />
      </mesh>

      {/* Subtle Warm Sky Reflection Streak on Water */}
      <mesh position={[0, 5.73, -348]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 124]} />
        <meshBasicMaterial
          color="#292246"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>

      {/* Illuminated Stone Boardwalk through the Water Garden */}
      {boardwalkStones.map((stone, idx) => (
        <group key={idx} position={[0, stone.y, stone.z]}>
          <mesh receiveShadow>
            <boxGeometry args={[stone.w, 0.16, 1.9]} />
            <meshStandardMaterial
              map={stoneTex}
              color="#7a7486"
              roughness={0.82}
              metalness={0.05}
            />
          </mesh>
          {idx % 4 === 0 && (
            <>
              <mesh position={[-stone.w / 2 - 0.12, 0.22, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 0.38, 8]} />
                <meshStandardMaterial color="#d4b270" roughness={0.35} metalness={0.75} />
              </mesh>
              <mesh position={[-stone.w / 2 - 0.12, 0.45, 0]}>
                <sphereGeometry args={[0.09, 8, 8]} />
                <meshStandardMaterial
                  color="#ffe4ad"
                  emissive="#ffd788"
                  emissiveIntensity={1.25}
                  roughness={0.28}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[stone.w / 2 + 0.12, 0.22, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 0.38, 8]} />
                <meshStandardMaterial color="#d4b270" roughness={0.35} metalness={0.75} />
              </mesh>
              <mesh position={[stone.w / 2 + 0.12, 0.45, 0]}>
                <sphereGeometry args={[0.09, 8, 8]} />
                <meshStandardMaterial
                  color="#ffe4ad"
                  emissive="#ffd788"
                  emissiveIntensity={1.25}
                  roughness={0.28}
                  toneMapped={false}
                />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Graceful Moon-Gate Architectural Arches along the Memory Walk */}
      {[-302, -342, -382].map((az, idx) => (
        <group key={idx} position={[0, 6.2 + idx * 0.12, az]}>
          <mesh position={[0, 4.4, 0]}>
            <torusGeometry args={[4.4, 0.14, 12, 48, Math.PI]} />
            <meshStandardMaterial
              color="#dfb872"
              emissive="#8a6220"
              emissiveIntensity={0.28}
              roughness={0.28}
              metalness={0.82}
            />
          </mesh>
          <mesh position={[-4.4, 2.2, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 4.4, 10]} />
            <meshStandardMaterial color="#c9b8a8" roughness={0.58} metalness={0.1} />
          </mesh>
          <mesh position={[4.4, 2.2, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 4.4, 10]} />
            <meshStandardMaterial color="#c9b8a8" roughness={0.58} metalness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Realistic Organic Multi-Branch Trees on Garden Banks */}
      <OrganicTrees placements={gardenTrees} />

      {/* Instanced Floating Water Lotus Blooms */}
      <instancedMesh ref={lotusRef} args={[undefined, undefined, lotusData.length]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.48} metalness={0.05} />
      </instancedMesh>

      {/* Instanced Floating Memory Lights (Core + Soft Halo + Morphing Star Accents) */}
      <instancedMesh
        ref={lightCoresRef}
        key={`ml-core-${memoryLights.length}`}
        args={[undefined, undefined, memoryLights.length]}
      >
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <instancedMesh
        ref={lightHalosRef}
        key={`ml-halo-${memoryLights.length}`}
        args={[undefined, undefined, memoryLights.length]}
      >
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>

      <instancedMesh
        ref={starSymbolsRef}
        key={`ml-star-${memoryLights.length}`}
        args={[undefined, undefined, memoryLights.length]}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          emissive="#ffe29c"
          emissiveIntensity={visualGlowSettings.magicalParticles.memoryLightIntensity}
          roughness={0.2}
          metalness={0.65}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
