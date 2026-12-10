import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIER_BUDGETS } from '@/src/config/experienceConfig';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { ButterflyFlock } from '@/src/objects/Butterfly';
import { OrganicTrees, TreePlacement } from '@/src/objects/OrganicTrees';
import { createGoldenParticleMaterial } from '@/src/shaders/GoldenParticles';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import { normalizeProgress, seededRandom, smoothProgress } from '@/src/utils/math';

interface FireworkSpec {
  origin: [number, number, number];
  color: string;
  phaseOffset: number;
}

const FIREWORKS: FireworkSpec[] = [
  { origin: [-9, 17, -445], color: '#ffe194', phaseOffset: 0.0 },
  { origin: [9, 18.5, -447], color: '#f9a8c4', phaseOffset: 0.33 },
  { origin: [0, 20.5, -452], color: '#d5bdff', phaseOffset: 0.66 },
  { origin: [-13, 15.5, -440], color: '#ffd27a', phaseOffset: 0.18 },
  { origin: [13, 16.5, -442], color: '#ffc2d9', phaseOffset: 0.52 },
];

type R3FPoints = THREE.Points<
  THREE.BufferGeometry<THREE.NormalOrGLBufferAttributes>,
  THREE.Material | THREE.Material[]
>;

export function FinalCelebration() {
  const tier = useExperienceStore((s) => s.performanceTier);
  const budget = TIER_BUDGETS[tier];

  const rootRef = useRef<THREE.Group>(null);
  const confettiRef = useRef<THREE.InstancedMesh>(null);
  const fireworkRefs = useRef<(R3FPoints | null)[]>([]);
  const celebrationMat = useMemo(() => createGoldenParticleMaterial(46, 0.9), []);

  // Grand Floral Archway Curve at z = -410
  const archGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.6, 5.2, -410),
      new THREE.Vector3(-3.8, 11.4, -410),
      new THREE.Vector3(0, 13.6, -410),
      new THREE.Vector3(3.8, 11.4, -410),
      new THREE.Vector3(4.6, 5.2, -410),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.28, 12, false);
  }, []);

  // Realistic organic trees flanking the Celebration Stage instead of low-poly icosahedrons
  const stageTrees = useMemo<TreePlacement[]>(() => {
    const items: TreePlacement[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      if (Math.sin(a) > 0.48) continue;
      const r = 13.8;
      items.push({
        x: Math.cos(a) * r,
        y: 6.5,
        z: -438 + Math.sin(a) * r,
        scale: 0.95,
        species: i % 3,
        seed: 750 + i * 29,
      });
    }
    return items;
  }, []);

  // Firework burst geometry
  const fireworkBurstGeo = useMemo(() => {
    const rand = seededRandom(717);
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - 2 * rand());
      const theta = rand() * Math.PI * 2;
      const r = 1.5 + rand() * 3.8;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  // Falling Celebration Confetti & Petals
  const confettiData = useMemo(() => {
    const rand = seededRandom(1122);
    const count = tier === 'LOW' ? 90 : 180;
    const palette = [
      new THREE.Color('#ffe094'),
      new THREE.Color('#f6a6c1'),
      new THREE.Color('#cbb2ff'),
      new THREE.Color('#fff4db'),
    ];
    return Array.from({ length: count }).map((_, i) => ({
      x: (rand() - 0.5) * 32,
      yBase: 8 + rand() * 14,
      z: -422 - rand() * 32,
      speed: 0.8 + rand() * 1.4,
      sway: 0.5 + rand() * 1.2,
      phase: rand() * Math.PI * 2,
      color: palette[i % palette.length],
    }));
  }, [tier]);

  useEffect(() => {
    if (!confettiRef.current) return;
    confettiData.forEach((c, i) => {
      confettiRef.current!.setColorAt(i, c.color);
    });
    if (confettiRef.current.instanceColor) confettiRef.current.instanceColor.needsUpdate = true;
  }, [confettiData]);

  // Ambient Celebration Golden Sparks
  const sparkGeo = useMemo(() => {
    const rand = seededRandom(999);
    const count = Math.floor(budget.fireflyCount * 0.6);
    const pos = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color('#ffe299');
    const c2 = new THREE.Color('#f8b5cd');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 38;
      pos[i * 3 + 1] = 6 + rand() * 16;
      pos[i * 3 + 2] = -414 - rand() * 44;
      scales[i] = 0.7 + rand() * 1.3;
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
  }, [budget.fireflyCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    const isVisible = p >= SCENE_RANGES.emotionalStory.start + 0.04;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    const celebT = smoothProgress(
      normalizeProgress(p, SCENE_RANGES.celebration.start - 0.025, 1.0),
    );

    celebrationMat.uniforms.uTime.value = t;

    for (let i = 0; i < FIREWORKS.length; i++) {
      const fw = fireworkRefs.current[i];
      if (!fw) continue;
      if (celebT < 0.05) {
        fw.visible = false;
        continue;
      }
      fw.visible = true;
      const cycle = (t * 0.36 + FIREWORKS[i].phaseOffset) % 1;
      const expand = smoothProgress(cycle);
      fw.scale.setScalar(0.18 + expand * 1.35);
      const mat = fw.material as THREE.PointsMaterial;
      mat.opacity = celebT * Math.sin(cycle * Math.PI) * 0.88;
    }

    if (confettiRef.current) {
      confettiRef.current.visible = celebT > 0.02;
      if (celebT > 0.02) {
        for (let i = 0; i < confettiData.length; i++) {
          const c = confettiData[i];
          const fall = (t * c.speed + c.phase) % 12;
          dummy.position.set(
            c.x + Math.sin(t * 1.4 + c.phase) * c.sway,
            c.yBase + 6 - fall,
            c.z + Math.cos(t * 1.1 + c.phase) * 0.6,
          );
          dummy.rotation.set(t * 1.8 + c.phase, t * 2.2 + i, t * 1.1);
          dummy.scale.setScalar(0.14 * celebT);
          dummy.updateMatrix();
          confettiRef.current.setMatrixAt(i, dummy.matrix);
        }
        confettiRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* Grand Illuminated Floral Archway Entrance (z = -410) */}
      <group>
        <mesh geometry={archGeo}>
          <meshStandardMaterial
            color="#e2be76"
            emissive="#b37f2c"
            emissiveIntensity={0.32}
            roughness={0.28}
            metalness={0.82}
          />
        </mesh>
        {Array.from({ length: 15 }).map((_, i) => {
          const u = i / 14;
          const ang = Math.PI * (1 - u);
          const x = Math.cos(ang) * 4.5;
          const y = 7.4 + Math.sin(ang) * 6.2;
          return (
            <mesh key={i} position={[x, y, -410]}>
              <sphereGeometry args={[0.25, 10, 10]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#f6a7bd' : '#fff0dc'}
                emissive={i % 2 === 0 ? '#c95c7f' : '#e0a94f'}
                emissiveIntensity={0.42}
                roughness={0.35}
              />
            </mesh>
          );
        })}
      </group>

      {/* Grand Floral Celebration Stage (centered at [0, 6.2, -438]) */}
      <group position={[0, 6.2, -438]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[15.5, 17, 0.7, 56]} />
          <meshStandardMaterial color="#271d3d" roughness={0.62} metalness={0.14} />
        </mesh>
        <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[14.8, 15.45, 64]} />
          <meshStandardMaterial
            color="#e2bd74"
            emissive="#b88432"
            emissiveIntensity={0.35}
            roughness={0.26}
            metalness={0.84}
          />
        </mesh>

        {/* Central Lotus Altar / Crown */}
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[3.4, 3.9, 0.35, 36]} />
          <meshStandardMaterial color="#ede0d2" roughness={0.5} metalness={0.08} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <torusGeometry args={[1.6, 0.08, 14, 48]} />
          <meshStandardMaterial
            color="#f7d894"
            emissive="#c9933c"
            emissiveIntensity={0.48}
            roughness={0.24}
            metalness={0.86}
          />
        </mesh>

        <pointLight position={[0, 8, 2]} color="#ffdca3" intensity={1.9} distance={34} decay={1.5} />
      </group>

      {/* Organic Perimeter Celebration Trees */}
      <OrganicTrees placements={stageTrees} castShadow={budget.enableShadows} />

      {/* Golden Fireworks Bursts */}
      {FIREWORKS.map((fw, idx) => (
        <points
          key={idx}
          ref={(el) => {
            fireworkRefs.current[idx] = el;
          }}
          position={fw.origin}
          geometry={fireworkBurstGeo}
          visible={false}
        >
          <pointsMaterial
            color={fw.color}
            size={0.22}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      ))}

      {/* Falling Confetti */}
      <instancedMesh
        ref={confettiRef}
        args={[undefined, undefined, confettiData.length]}
        frustumCulled={false}
      >
        <planeGeometry args={[1, 0.6]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </instancedMesh>

      {/* Celebration Sparkles & Butterflies */}
      <points geometry={sparkGeo} material={celebrationMat} frustumCulled={false} />
      <ButterflyFlock
        count={Math.min(10, budget.butterflyCount)}
        originZ={-425}
        spreadZ={26}
        baseY={9.2}
        seedOffset={808}
        visibleRange={[0.88, 1.0]}
      />
    </group>
  );
}
