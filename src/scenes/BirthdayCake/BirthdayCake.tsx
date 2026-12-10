import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { visualGlowSettings } from '@/src/config/glowConfig';
import { CAKE_CANDLES } from '@/src/config/messages';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { Candle3D } from '@/src/objects/Candle3D';
import { createGoldenParticleMaterial } from '@/src/shaders/GoldenParticles';
import { experienceRuntime } from '@/src/store/useExperienceStore';
import { normalizeProgress, smoothProgress } from '@/src/utils/math';

const ROSE_CENTER_GEO = new THREE.SphereGeometry(0.09, 8, 8);
const ROSE_PETAL_GEO = new THREE.SphereGeometry(0.065, 7, 7);
const ROSE_LEAF_GEO = new THREE.SphereGeometry(0.06, 6, 6);
const ROSE_LEAF_MAT = new THREE.MeshStandardMaterial({
  color: '#5c8a66',
  roughness: 0.58,
  emissive: '#000000',
  emissiveIntensity: 0,
  envMapIntensity: visualGlowSettings.cakeBody.envMapIntensity,
});

function SugarRose({
  position,
  rotation = [0, 0, 0],
  color = '#f29eb4',
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  scale?: number;
}) {
  const petalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.48,
        metalness: 0.03,
        emissive: '#000000',
        emissiveIntensity: 0,
        envMapIntensity: visualGlowSettings.cakeBody.envMapIntensity,
      }),
    [color],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={ROSE_CENTER_GEO} material={petalMat} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={i}
            geometry={ROSE_PETAL_GEO}
            material={petalMat}
            position={[Math.cos(a) * 0.085, 0.01, Math.sin(a) * 0.085]}
            rotation={[0.45, a, 0.2]}
          />
        );
      })}
      <mesh
        geometry={ROSE_LEAF_GEO}
        material={ROSE_LEAF_MAT}
        position={[0.12, -0.04, 0]}
        rotation={[0, 0, -0.35]}
        scale={[1.4, 0.4, 0.7]}
      />
    </group>
  );
}

export function BirthdayCake() {
  const rootRef = useRef<THREE.Group>(null);
  const rotatingTierRef = useRef<THREE.Group>(null);
  const portalOrnamentRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const wishBurstRef = useRef<THREE.Points<THREE.BufferGeometry<THREE.NormalOrGLBufferAttributes>, THREE.Material | THREE.Material[]>>(null);
  const tier1PearlsRef = useRef<THREE.InstancedMesh>(null);
  const tier2PearlsRef = useRef<THREE.InstancedMesh>(null);
  const tier3PearlsRef = useRef<THREE.InstancedMesh>(null);

  const ringSparkleMat = useMemo(() => createGoldenParticleMaterial(26, 0.92), []);

  const ringSparkleGeo = useMemo(() => {
    const count = 28;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const cGold = new THREE.Color('#ffe499');
    const cRose = new THREE.Color('#ffbfd6');

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 0.76 + (i % 3) * 0.18;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.sin(a) * r;
      positions[i * 3 + 2] = ((i % 5) - 2) * 0.04;
      scales[i] = 0.7 + (i % 3) * 0.28;
      phases[i] = i * 0.65;
      const c = i % 4 === 0 ? cRose : cGold;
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
  }, []);

  const burstGeo = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.1 + (i % 5) * 0.45;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r * 0.8 + 4.3;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  // Populate instanced cake pearls once
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (tier1PearlsRef.current) {
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 2.74, 1.24, Math.sin(a) * 2.74);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        tier1PearlsRef.current.setMatrixAt(i, dummy.matrix);
      }
      tier1PearlsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (tier2PearlsRef.current) {
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 2.0, 2.4, Math.sin(a) * 2.0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        tier2PearlsRef.current.setMatrixAt(i, dummy.matrix);
      }
      tier2PearlsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (tier3PearlsRef.current) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 1.37, 3.4, Math.sin(a) * 1.37);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        tier3PearlsRef.current.setMatrixAt(i, dummy.matrix);
      }
      tier3PearlsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    const isVisible = p >= 0.25 && p <= 0.63;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    ringSparkleMat.uniforms.uTime.value = t;

    if (rotatingTierRef.current) {
      const portalAlign = smoothProgress(
        normalizeProgress(p, SCENE_RANGES.candles.end - 0.025, SCENE_RANGES.portal.start + 0.005),
      );
      const freeSpin = t * 0.22;
      const wrapped = ((freeSpin % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const signedSpin = wrapped > Math.PI ? wrapped - Math.PI * 2 : wrapped;
      rotatingTierRef.current.rotation.y = THREE.MathUtils.lerp(signedSpin, 0, portalAlign);
    }

    if (portalOrnamentRef.current) {
      const glowPulse = 1 + Math.sin(t * 2.2) * 0.035;
      const portalZoom = smoothProgress(
        normalizeProgress(p, SCENE_RANGES.portal.start - 0.005, SCENE_RANGES.portal.start + 0.035),
      );
      portalOrnamentRef.current.scale.setScalar(glowPulse * (1 + portalZoom * 0.55));
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.25;
      outerRingRef.current.rotation.x = Math.sin(t * 0.6) * 0.14;
    }

    if (wishBurstRef.current) {
      const candleP = normalizeProgress(p, SCENE_RANGES.candles.start, SCENE_RANGES.candles.end);
      const burstT = smoothProgress(normalizeProgress(candleP, 0.88, 1.0));
      const fadeOut =
        1 -
        smoothProgress(
          normalizeProgress(p, SCENE_RANGES.portal.start, SCENE_RANGES.portal.start + 0.025),
        );
      const visibility = burstT * fadeOut;
      wishBurstRef.current.visible = visibility > 0.01;
      wishBurstRef.current.scale.setScalar(0.5 + burstT * 1.15);
      wishBurstRef.current.rotation.y = t * 0.4;
      const mat = wishBurstRef.current.material as THREE.PointsMaterial;
      mat.opacity = visibility * 0.85;
    }
  });

  const bodyEnv = visualGlowSettings.cakeBody.envMapIntensity;

  return (
    <group ref={rootRef} position={[0, 0, -142]}>
      {/* Grand Circular Pavilion Columns & Glowing Lantern Orbs */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        if (Math.abs(Math.sin(angle) - 1) < 0.15) return null;
        const r = 11.5;
        return (
          <group key={i} position={[Math.cos(angle) * r, 0, Math.sin(angle) * r]}>
            <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.34, 4.4, 12]} />
              <meshStandardMaterial color="#e6dcd0" roughness={0.62} metalness={0.05} />
            </mesh>
            <mesh position={[0, 4.55, 0]}>
              <sphereGeometry args={[0.28, 10, 10]} />
              <meshStandardMaterial
                color="#ffe4ad"
                emissive="#ffd688"
                emissiveIntensity={1.25}
                roughness={0.3}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Sculpted Porcelain & Gold Pedestal Stand (Strictly Non-Glowing) */}
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.4, 3.8, 0.36, 48]} />
        <meshStandardMaterial
          color="#e4d9c9"
          roughness={0.58}
          metalness={0.06}
          emissive="#000000"
          emissiveIntensity={0}
          envMapIntensity={bodyEnv}
        />
      </mesh>
      <mesh position={[0, 0.55, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.1, 2.6, 0.48, 36]} />
        <meshStandardMaterial
          color="#d7c9b6"
          roughness={0.6}
          metalness={0.06}
          emissive="#000000"
          emissiveIntensity={0}
          envMapIntensity={bodyEnv}
        />
      </mesh>
      <mesh position={[0, 0.92, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.15, 2.85, 0.28, 48]} />
        <meshStandardMaterial
          color="#cfa862"
          roughness={0.38}
          metalness={0.68}
          emissive="#000000"
          emissiveIntensity={0}
          envMapIntensity={bodyEnv}
        />
      </mesh>

      {/* Soft Warm Cake Accent Light (calibrated below bloom luminance threshold) */}
      <pointLight
        position={[0, 7.0, 4.8]}
        color="#ffe2b5"
        intensity={visualGlowSettings.cakeBody.spotlightIntensity}
        distance={16}
        decay={1.8}
      />

      {/* Rotating Cake Turntable — Cake Body Remains Crisp, Natural & Non-Glowing */}
      <group ref={rotatingTierRef} position={[0, 1.06, 0]}>
        {/* TIER 1 (Bottom): Natural Cream Buttercream */}
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.75, 2.82, 1.24, 48]} />
          <meshPhysicalMaterial
            color="#ebd9c5"
            roughness={0.64}
            metalness={0.01}
            clearcoat={0.06}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.83, 0.06, 12, 48]} />
          <meshStandardMaterial
            color="#d1aa62"
            roughness={0.34}
            metalness={0.72}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </mesh>

        {/* Tier 1 Instanced Piped Pearls */}
        <instancedMesh ref={tier1PearlsRef} args={[undefined, undefined, 28]}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshStandardMaterial
            color="#efe3d6"
            roughness={0.5}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </instancedMesh>

        {/* Tier 1 Sugar Roses */}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <SugarRose
              key={i}
              position={[Math.cos(a) * 2.55, 1.31, Math.sin(a) * 2.55]}
              color={i % 2 === 0 ? '#e3849d' : '#ebb8c5'}
              scale={1.15}
            />
          );
        })}

        {/* TIER 2 (Middle): Natural Blush-Rose Icing */}
        <mesh position={[0, 1.82, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.0, 2.06, 1.16, 44]} />
          <meshPhysicalMaterial
            color="#e7b2c0"
            roughness={0.6}
            metalness={0.02}
            clearcoat={0.08}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </mesh>
        <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.07, 0.055, 12, 44]} />
          <meshStandardMaterial
            color="#d1aa62"
            roughness={0.34}
            metalness={0.72}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </mesh>

        {/* Tier 2 Instanced Pearls */}
        <instancedMesh ref={tier2PearlsRef} args={[undefined, undefined, 22]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial
            color="#ebd09c"
            roughness={0.42}
            metalness={0.45}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </instancedMesh>

        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          return (
            <SugarRose
              key={i}
              position={[Math.cos(a) * 1.82, 2.47, Math.sin(a) * 1.82]}
              color="#efe2d5"
              scale={0.95}
            />
          );
        })}

        {/* TIER 3 (Top): Natural Pearl Ivory Icing */}
        <mesh position={[0, 2.9, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.38, 1.42, 1.0, 40]} />
          <meshPhysicalMaterial
            color="#f0e2d2"
            roughness={0.58}
            metalness={0.02}
            clearcoat={0.08}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </mesh>
        <mesh position={[0, 2.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.43, 0.048, 12, 40]} />
          <meshStandardMaterial
            color="#d1aa62"
            roughness={0.34}
            metalness={0.74}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </mesh>

        {/* Tier 3 Instanced Pearls */}
        <instancedMesh ref={tier3PearlsRef} args={[undefined, undefined, 16]}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial
            color="#dab46d"
            roughness={0.36}
            metalness={0.62}
            emissive="#000000"
            emissiveIntensity={0}
            envMapIntensity={bodyEnv}
          />
        </instancedMesh>

        {/* 8 Scroll-Driven Birthday Candles */}
        {CAKE_CANDLES.map((c, idx) => (
          <Candle3D
            key={c.id}
            config={c}
            position={[Math.cos(c.angle) * c.radius, 3.4, Math.sin(c.angle) * c.radius]}
            seed={idx * 1.7}
            withLight={idx % 4 === 0}
          />
        ))}

        {/* Golden Floral Mandala Decorative Rings above the Cake — Selective HDR Glow */}
        <group ref={portalOrnamentRef} position={[0, 3.79, 0]}>
          <mesh>
            <torusGeometry args={[0.72, 0.06, 14, 48]} />
            <meshStandardMaterial
              color="#ffe09a"
              emissive="#ebb956"
              emissiveIntensity={visualGlowSettings.cakeDecorativeRings.wreathEmissiveIntensity}
              roughness={0.22}
              metalness={0.8}
              toneMapped={false}
            />
          </mesh>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.84, Math.sin(a) * 0.84, 0]}
                rotation={[0, 0, a - Math.PI / 2]}
                scale={[0.35, 0.75, 0.25]}
              >
                <coneGeometry args={[0.25, 0.45, 6]} />
                <meshStandardMaterial
                  color="#ffe7ad"
                  emissive="#f5c96e"
                  emissiveIntensity={visualGlowSettings.cakeDecorativeRings.petalEmissiveIntensity}
                  roughness={0.24}
                  metalness={0.78}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
          <mesh>
            <circleGeometry args={[0.65, 36]} />
            <meshBasicMaterial
              color="#d5b8ff"
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[0.42, 0.025, 10, 32]} />
            <meshStandardMaterial
              color="#fff4d6"
              emissive="#ffe098"
              emissiveIntensity={visualGlowSettings.cakeDecorativeRings.innerHaloEmissiveIntensity}
              roughness={0.18}
              toneMapped={false}
            />
          </mesh>

          {/* Subtle Rotating Outer Golden Halo Ring + Orbiting Sparkles */}
          <mesh ref={outerRingRef}>
            <torusGeometry args={[1.08, 0.022, 10, 48]} />
            <meshStandardMaterial
              color="#ffe5a6"
              emissive="#ffc96e"
              emissiveIntensity={1.4}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          <points geometry={ringSparkleGeo} material={ringSparkleMat} />
        </group>
      </group>

      {/* Golden Celebration Burst when All 8 Candles Extinguish */}
      <points ref={wishBurstRef} geometry={burstGeo} visible={false}>
        <pointsMaterial
          color="#ffe099"
          size={0.14}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
