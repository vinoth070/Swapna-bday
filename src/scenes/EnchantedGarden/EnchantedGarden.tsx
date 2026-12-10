import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIER_BUDGETS } from '@/src/config/experienceConfig';
import { visualGlowSettings } from '@/src/config/glowConfig';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { ButterflyFlock } from '@/src/objects/Butterfly';
import { OrganicTrees, TreePlacement } from '@/src/objects/OrganicTrees';
import { createAtmosphereSkyMaterial } from '@/src/shaders/AtmosphereSky';
import { createGoldenParticleMaterial } from '@/src/shaders/GoldenParticles';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { createStoneTexture } from '@/src/utils/textureLoader';
import { getPathCenterX, groundHeightAt, seededRandom } from '@/src/utils/math';

export function EnchantedGarden() {
  const tier = useExperienceStore((s) => s.performanceTier);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const budget = TIER_BUDGETS[tier];

  const worldGroupRef = useRef<THREE.Group>(null);
  const skyMat = useMemo(() => createAtmosphereSkyMaterial(), []);
  const fireflyMat = useMemo(() => createGoldenParticleMaterial(46, 0.94), []);
  const petalMat = useMemo(() => createGoldenParticleMaterial(32, 0.74), []);
  const stoneTex = useMemo(() => createStoneTexture(), []);

  const flowerStemRef = useRef<THREE.InstancedMesh>(null);
  const flowerBloomRef = useRef<THREE.InstancedMesh>(null);
  const flowerCenterRef = useRef<THREE.InstancedMesh>(null);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const boulderRef = useRef<THREE.InstancedMesh>(null);
  const stoneRef = useRef<THREE.InstancedMesh>(null);
  const pathGlowRef = useRef<THREE.InstancedMesh>(null);

  // Rolling Natural Terrain Geometry (z = 48 .. -166)
  const terrainGeo = useMemo(() => {
    const width = 148;
    const depth = 224;
    const segX = 64;
    const segZ = 96;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -58);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const colMeadow = new THREE.Color('#1d2a25');
    const colMoss = new THREE.Color('#27332a');
    const colPathSoil = new THREE.Color('#2a2335');
    const colHill = new THREE.Color('#161b26');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = groundHeightAt(x, z);
      pos.setY(i, y);

      const distPath = Math.abs(x - getPathCenterX(z));
      const pathMix = Math.max(0, 1 - distPath / 6.5);
      const noiseTint = 0.5 + 0.5 * Math.sin(x * 0.27 + z * 0.31);
      tmp.copy(colMeadow).lerp(colMoss, noiseTint * 0.55);
      tmp.lerp(colHill, Math.min(1, Math.max(0, y / 7.5)));
      tmp.lerp(colPathSoil, pathMix * 0.72);

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Winding Natural Stone Pathway + Edge Boulders
  const { stoneMatrices, lanternPositions, boulderMatrices } = useMemo(() => {
    const rand = seededRandom(42);
    const matrices: THREE.Matrix4[] = [];
    const lanterns: THREE.Vector3[] = [];
    const boulders: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    for (let z = 32; z >= -126; z -= 1.35) {
      const cx = getPathCenterX(z);
      const y = groundHeightAt(cx, z);
      const nextX = getPathCenterX(z - 1.0);
      const yaw = Math.atan2(nextX - cx, -1.0);

      for (let side = -1; side <= 1; side += 2) {
        dummy.position.set(
          cx + side * (0.58 + (rand() - 0.5) * 0.28),
          y + 0.03,
          z + (rand() - 0.5) * 0.35,
        );
        dummy.rotation.set((rand() - 0.5) * 0.04, yaw + (rand() - 0.5) * 0.35, (rand() - 0.5) * 0.04);
        dummy.scale.set(0.82 + rand() * 0.44, 1, 0.7 + rand() * 0.38);
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());

        // Occasional natural mossy edging stones along path margin
        if (rand() > 0.58) {
          const bx = cx + side * (2.25 + rand() * 1.4);
          dummy.position.set(bx, groundHeightAt(bx, z) + 0.08, z + (rand() - 0.5) * 0.6);
          dummy.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.4);
          const bs = 0.22 + rand() * 0.34;
          dummy.scale.set(bs * 1.35, bs * 0.7, bs);
          dummy.updateMatrix();
          boulders.push(dummy.matrix.clone());
        }
      }

      if (Math.abs(Math.round(z) % 9) === 0) {
        const side = Math.round(z / 9) % 2 === 0 ? 1 : -1;
        const lx = cx + side * 2.55;
        lanterns.push(new THREE.Vector3(lx, groundHeightAt(lx, z) + 0.18, z));
      }
    }

    // Natural stone ring border around the Cake Garden Plaza (z = -142) instead of flat circle disk
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      if (Math.sin(ang) > 0.88 && Math.abs(Math.cos(ang)) < 0.35) continue;
      const rx = Math.cos(ang) * 13.6;
      const rz = -142 + Math.sin(ang) * 13.6;
      dummy.position.set(rx, groundHeightAt(rx, rz) + 0.14, rz);
      dummy.rotation.set(rand() * 0.2, ang, rand() * 0.2);
      const s = 0.45 + rand() * 0.4;
      dummy.scale.set(s * 1.5, s * 0.65, s * 1.1);
      dummy.updateMatrix();
      boulders.push(dummy.matrix.clone());
    }

    return { stoneMatrices: matrices, lanternPositions: lanterns, boulderMatrices: boulders };
  }, []);

  // Grass Patches & Botanical Ground Cover
  const grassMatrices = useMemo(() => {
    const rand = seededRandom(519);
    const mats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < budget.grassCount; i++) {
      const z = 34 - rand() * 172;
      const cx = getPathCenterX(z);
      const side = rand() > 0.5 ? 1 : -1;
      const dist = 2.15 + Math.pow(rand(), 1.2) * 26;
      const x = cx + side * dist;
      if (Math.hypot(x, z + 142) < 12.2) continue;
      const y = groundHeightAt(x, z);
      const h = 0.25 + rand() * 0.42;

      dummy.position.set(x, y + h * 0.42, z);
      dummy.rotation.set((rand() - 0.5) * 0.3, rand() * Math.PI * 2, (rand() - 0.5) * 0.3);
      dummy.scale.set(0.8 + rand() * 0.8, h, 0.8 + rand() * 0.8);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
    }
    return mats;
  }, [budget.grassCount]);

  // Multi-Species Roadside Borders & Meadow Drift Flower Clusters with Luminous Centers
  const flowerData = useMemo(() => {
    const rand = seededRandom(777);
    const stems: THREE.Matrix4[] = [];
    const blooms: THREE.Matrix4[] = [];
    const centers: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const centerColors: THREE.Color[] = [];
    const palette = [
      new THREE.Color('#f28ca8'), // Luminous rose pink
      new THREE.Color('#b697e8'), // Moonlit lavender
      new THREE.Color('#fff1dc'), // Warm jasmine
      new THREE.Color('#f7c66f'), // Marigold gold
      new THREE.Color('#f7acc3'), // Soft blush
    ];
    const pollenGold = new THREE.Color('#ffe088');
    const pollenWarm = new THREE.Color('#ffd0b2');

    const dummy = new THREE.Object3D();
    for (let i = 0; i < budget.flowerCount; i++) {
      // 38% clustered along natural winding roadside borders; 62% sweeping organic meadow drifts
      const isRoadside = i % 5 < 2;
      const clusterZ = 32 - Math.floor(i / 5) * (164 / (budget.flowerCount / 5));
      const z = clusterZ + (rand() - 0.5) * (isRoadside ? 2.4 : 4.2);
      const cx = getPathCenterX(z);
      const side = (Math.floor(i / 5) % 2 === 0 ? 1 : -1) * (rand() > 0.14 ? 1 : -1);
      const meadowWave = 0.5 + 0.5 * Math.sin(z * 0.14 + side * 1.1);
      const dist = isRoadside
        ? 2.05 + rand() * 2.35
        : 4.5 + Math.pow(rand(), 1.15) * (14 + meadowWave * 10);
      const x = cx + side * dist + (rand() - 0.5) * (isRoadside ? 0.85 : 1.6);
      if (Math.hypot(x, z + 142) < 12.6) continue;

      const y = groundHeightAt(x, z);
      const h = isRoadside ? 0.24 + rand() * 0.34 : 0.28 + rand() * 0.48;
      const sc = isRoadside ? 0.68 + rand() * 0.65 : 0.72 + rand() * 0.85;
      const tiltX = (rand() - 0.5) * 0.28;
      const tiltZ = (rand() - 0.5) * 0.28;

      dummy.position.set(x, y + h * 0.5, z);
      dummy.rotation.set(tiltX, rand() * Math.PI * 2, tiltZ);
      dummy.scale.set(sc, h, sc);
      dummy.updateMatrix();
      stems.push(dummy.matrix.clone());

      // Varied flower head proportions (tall spikes vs open rose/lotus cups)
      const isSpike = i % 4 === 1;
      const headX = x + Math.sin(tiltZ) * h * 0.35;
      const headY = y + h + 0.04;
      const headZ = z + Math.sin(tiltX) * h * 0.35;
      dummy.position.set(headX, headY, headZ);
      dummy.scale.set(sc * (isSpike ? 0.68 : 1.12), sc * (isSpike ? 1.55 : 0.76), sc * (isSpike ? 0.68 : 1.12));
      dummy.updateMatrix();
      blooms.push(dummy.matrix.clone());
      colors.push(palette[(Math.floor(i / 5) + (i % 3)) % palette.length]);

      // Subtle glowing stamen/heart in the center of each flower
      dummy.position.set(headX, headY + (isSpike ? 0.055 : 0.038) * sc, headZ);
      dummy.scale.setScalar(sc * (isSpike ? 0.36 : 0.48));
      dummy.updateMatrix();
      centers.push(dummy.matrix.clone());
      centerColors.push(i % 3 === 0 ? pollenWarm : pollenGold);
    }

    return { stems, blooms, centers, colors, centerColors };
  }, [budget.flowerCount]);

  // Organic Multi-Branch Tree Placements
  const treePlacements = useMemo<TreePlacement[]>(() => {
    const rand = seededRandom(909);
    const list: TreePlacement[] = [];
    for (let i = 0; i < budget.treeCount; i++) {
      const z = 25 - (i / budget.treeCount) * 162 + (rand() - 0.5) * 5;
      const cx = getPathCenterX(z);
      const side = i % 2 === 0 ? -1 : 1;
      const x = cx + side * (10.4 + rand() * 20);
      if (Math.hypot(x, z + 142) < 15.2) continue;
      list.push({
        x,
        y: groundHeightAt(x, z) - 0.15,
        z,
        scale: 0.88 + rand() * 0.85,
        species: i % 3,
        seed: 1000 + i * 31,
      });
    }
    return list;
  }, [budget.treeCount]);

  useEffect(() => {
    if (stoneRef.current) {
      stoneMatrices.forEach((m, i) => stoneRef.current!.setMatrixAt(i, m));
      stoneRef.current.instanceMatrix.needsUpdate = true;
      stoneRef.current.computeBoundingSphere();
    }
    if (boulderRef.current) {
      boulderMatrices.forEach((m, i) => boulderRef.current!.setMatrixAt(i, m));
      boulderRef.current.instanceMatrix.needsUpdate = true;
      boulderRef.current.computeBoundingSphere();
    }
    if (grassRef.current) {
      grassMatrices.forEach((m, i) => grassRef.current!.setMatrixAt(i, m));
      grassRef.current.instanceMatrix.needsUpdate = true;
      grassRef.current.computeBoundingSphere();
    }
    if (pathGlowRef.current) {
      const d = new THREE.Object3D();
      lanternPositions.forEach((p, i) => {
        d.position.copy(p);
        d.scale.setScalar(1);
        d.updateMatrix();
        pathGlowRef.current!.setMatrixAt(i, d.matrix);
      });
      pathGlowRef.current.instanceMatrix.needsUpdate = true;
      pathGlowRef.current.computeBoundingSphere();
    }
    if (flowerStemRef.current && flowerBloomRef.current) {
      flowerData.stems.forEach((m, i) => flowerStemRef.current!.setMatrixAt(i, m));
      flowerData.blooms.forEach((m, i) => {
        flowerBloomRef.current!.setMatrixAt(i, m);
        flowerBloomRef.current!.setColorAt(i, flowerData.colors[i]);
      });
      flowerStemRef.current.instanceMatrix.needsUpdate = true;
      flowerStemRef.current.computeBoundingSphere();
      flowerBloomRef.current.instanceMatrix.needsUpdate = true;
      if (flowerBloomRef.current.instanceColor) flowerBloomRef.current.instanceColor.needsUpdate = true;
      flowerBloomRef.current.computeBoundingSphere();
    }
    if (flowerCenterRef.current) {
      flowerData.centers.forEach((m, i) => {
        flowerCenterRef.current!.setMatrixAt(i, m);
        flowerCenterRef.current!.setColorAt(i, flowerData.centerColors[i]);
      });
      flowerCenterRef.current.instanceMatrix.needsUpdate = true;
      if (flowerCenterRef.current.instanceColor) flowerCenterRef.current.instanceColor.needsUpdate = true;
      flowerCenterRef.current.computeBoundingSphere();
    }
  }, [stoneMatrices, boulderMatrices, grassMatrices, lanternPositions, flowerData]);

  // Fireflies + Floating Pollen/Petals
  const fireflyGeo = useMemo(() => {
    const rand = seededRandom(555);
    const count = budget.fireflyCount;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color('#ffd882');
    const c2 = new THREE.Color('#f7b5d1');
    const c3 = new THREE.Color('#cbb6ff');

    for (let i = 0; i < count; i++) {
      const z = 36 - rand() * 172;
      const x = getPathCenterX(z) + (rand() - 0.5) * 40;
      const y = groundHeightAt(x, z) + 0.5 + rand() * 7.2;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      scales[i] = 0.72 + rand() * 1.3;
      phases[i] = rand() * Math.PI * 2;
      const c = i % 5 === 0 ? c2 : i % 7 === 0 ? c3 : c1;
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
  }, [budget.fireflyCount]);

  const petalGeo = useMemo(() => {
    const rand = seededRandom(888);
    const count = budget.petalCount;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const c = new THREE.Color('#f6a6bc');

    for (let i = 0; i < count; i++) {
      const z = 34 - rand() * 165;
      const x = getPathCenterX(z) + (rand() - 0.5) * 26;
      positions[i * 3] = x;
      positions[i * 3 + 1] = 1.5 + rand() * 7.5;
      positions[i * 3 + 2] = z;
      scales[i] = 0.75 + rand() * 1.05;
      phases[i] = rand() * Math.PI * 2;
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
  }, [budget.petalCount]);

  const flowerBloomMat = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.48,
      metalness: 0.05,
      emissive: '#3b2436',
      emissiveIntensity: visualGlowSettings.flowers.petalEmissiveIntensity,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      mat.userData.shader = shader;
      shader.vertexShader = 'uniform float uTime;\nvarying float vFlowerGlow;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float idVal = float(gl_InstanceID);
        vFlowerGlow = 0.75 + 0.35 * (0.5 + 0.5 * sin(uTime * 1.6 + idVal * 0.9));
        transformed.x += sin(uTime * 1.3 + idVal * 0.7) * 0.05;
        transformed.z += cos(uTime * 1.0 + idVal * 0.5) * 0.04;
        `,
      );
      shader.fragmentShader = 'varying float vFlowerGlow;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        totalEmissiveRadiance *= vFlowerGlow;
        `,
      );
    };
    return mat;
  }, []);

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    const inGardenRange = p <= SCENE_RANGES.portal.end + 0.02;
    if (worldGroupRef.current) {
      worldGroupRef.current.visible = inGardenRange;
    }

    const t = clock.getElapsedTime();
    skyMat.uniforms.uTime.value = reducedMotion ? t * 0.2 : t;
    if (!inGardenRange) return;

    fireflyMat.uniforms.uTime.value = reducedMotion ? t * 0.25 : t;
    petalMat.uniforms.uTime.value = reducedMotion ? t * 0.25 : t;
    if (flowerBloomMat.userData.shader) {
      flowerBloomMat.userData.shader.uniforms.uTime.value = reducedMotion ? t * 0.25 : t;
    }
  });

  return (
    <group>
      {/* Persistent Twilight Sky Dome */}
      <mesh material={skyMat}>
        <sphereGeometry args={[300, 28, 20]} />
      </mesh>

      {/* Garden Environment (culled cleanly once past the Portal) */}
      <group ref={worldGroupRef}>
        {/* Moon & Subtle Halo */}
        <group position={[-24, 34, -148]}>
          <mesh>
            <sphereGeometry args={[6.8, 28, 28]} />
            <meshBasicMaterial color="#fff3da" toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[10.4, 20, 20]} />
            <meshBasicMaterial
              color="#d4c4fa"
              transparent
              opacity={0.14}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>

        {/* Distant Layered Mountain Ridges */}
        {[
          { pos: [-70, -4, -95] as [number, number, number], r: 42, h: 32 },
          { pos: [72, -4, -108] as [number, number, number], r: 46, h: 36 },
          { pos: [-54, -4, -175] as [number, number, number], r: 48, h: 35 },
          { pos: [60, -4, -180] as [number, number, number], r: 44, h: 31 },
        ].map((m, i) => (
          <mesh key={i} position={m.pos}>
            <coneGeometry args={[m.r, m.h, 11]} />
            <meshStandardMaterial color="#161229" roughness={0.96} />
          </mesh>
        ))}

        {/* Rolling Meadow Terrain */}
        <mesh geometry={terrainGeo} receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
        </mesh>

        {/* Natural Stone Terrace beneath the Cake */}
        <mesh position={[0, 0.02, -142]} receiveShadow>
          <cylinderGeometry args={[12.8, 13.6, 0.16, 36]} />
          <meshStandardMaterial map={stoneTex} color="#4d4459" roughness={0.85} metalness={0.06} />
        </mesh>

        {/* Winding Stone Pathway Pavers */}
        <instancedMesh
          ref={stoneRef}
          args={[undefined, undefined, stoneMatrices.length]}
          receiveShadow
        >
          <cylinderGeometry args={[0.56, 0.62, 0.14, 7]} />
          <meshStandardMaterial map={stoneTex} color="#9e96a6" roughness={0.82} metalness={0.05} />
        </instancedMesh>

        {/* Natural Mossy Edging Stones & Boulders */}
        <instancedMesh
          key={`boulders-${boulderMatrices.length}`}
          ref={boulderRef}
          args={[undefined, undefined, boulderMatrices.length]}
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial map={stoneTex} color="#5e616b" roughness={0.88} metalness={0.04} />
        </instancedMesh>

        {/* Low-Level Path Illumination Orbs (Selective Glow HDR) */}
        <instancedMesh ref={pathGlowRef} args={[undefined, undefined, lanternPositions.length]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial
            color="#ffdf9c"
            emissive="#ffd98a"
            emissiveIntensity={visualGlowSettings.environment.pathOrbEmissive}
            roughness={0.25}
            toneMapped={false}
          />
        </instancedMesh>

        {/* Grass Tufts */}
        <instancedMesh
          key={`grass-${grassMatrices.length}`}
          ref={grassRef}
          args={[undefined, undefined, grassMatrices.length]}
        >
          <coneGeometry args={[0.075, 1, 4]} />
          <meshStandardMaterial color="#2a4536" roughness={0.88} />
        </instancedMesh>

        {/* Multi-Species Flower Meadows */}
        <instancedMesh
          key={`stem-${flowerData.stems.length}`}
          ref={flowerStemRef}
          args={[undefined, undefined, flowerData.stems.length]}
        >
          <cylinderGeometry args={[0.02, 0.035, 1, 5]} />
          <meshStandardMaterial color="#2d4c39" roughness={0.84} />
        </instancedMesh>

        <instancedMesh
          key={`bloom-${flowerData.blooms.length}`}
          ref={flowerBloomRef}
          args={[undefined, flowerBloomMat, flowerData.blooms.length]}
        >
          <dodecahedronGeometry args={[0.14, 0]} />
        </instancedMesh>

        {/* Luminous Flower Hearts/Centers */}
        <instancedMesh
          key={`center-${flowerData.centers.length}`}
          ref={flowerCenterRef}
          args={[undefined, undefined, flowerData.centers.length]}
        >
          <sphereGeometry args={[0.085, 6, 6]} />
          <meshStandardMaterial
            color="#fff2d0"
            emissive="#ffd98a"
            emissiveIntensity={visualGlowSettings.flowers.centerEmissiveIntensity}
            roughness={0.25}
            toneMapped={false}
          />
        </instancedMesh>

        {/* Organic Multi-Branch Trees */}
        <OrganicTrees placements={treePlacements} castShadow={budget.enableShadows} />

        {/* Fireflies & Drifting Rose Petals */}
        <points geometry={fireflyGeo} material={fireflyMat} frustumCulled={false} />
        <points geometry={petalGeo} material={petalMat} frustumCulled={false} />

        {/* Butterflies */}
        <ButterflyFlock
          count={budget.butterflyCount}
          originZ={16}
          spreadZ={70}
          baseY={2.1}
          seedOffset={202}
          visibleRange={[0, 0.56]}
        />
      </group>
    </group>
  );
}
