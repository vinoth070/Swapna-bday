import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CandleConfig } from '@/src/config/messages';
import { evaluateCandleState } from '@/src/experience/ExperienceController';
import { createCandleFlameMaterial } from '@/src/shaders/CandleFlame';
import { experienceRuntime } from '@/src/store/useExperienceStore';

interface Candle3DProps {
  config: CandleConfig;
  position: [number, number, number];
  seed: number;
  withLight?: boolean;
}

const SMOKE_PUFFS = 6;

export function Candle3D({ config, position, seed, withLight = false }: Candle3DProps) {
  const flameGroupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const smokeRefs = useRef<(THREE.Mesh | null)[]>([]);

  const flameMat = useMemo(() => {
    const m = createCandleFlameMaterial();
    m.uniforms.uSeed.value = seed;
    return m;
  }, [seed]);

  const smokeMats = useMemo(
    () =>
      Array.from({ length: SMOKE_PUFFS }).map(
        () =>
          new THREE.MeshBasicMaterial({
            color: '#d9d3e8',
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
      ),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = evaluateCandleState(experienceRuntime.smoothedProgress, config);

    flameMat.uniforms.uTime.value = t;
    flameMat.uniforms.uOpacity.value = state.flameOpacity;

    if (flameGroupRef.current) {
      const s = Math.max(0.001, state.flameScale);
      flameGroupRef.current.scale.set(s, s, s);
      flameGroupRef.current.visible = state.flameScale > 0.02;
    }

    if (lightRef.current) {
      lightRef.current.intensity = state.lightIntensity * (0.92 + 0.08 * Math.sin(t * 9 + seed));
    }

    for (let i = 0; i < SMOKE_PUFFS; i++) {
      const puff = smokeRefs.current[i];
      if (!puff) continue;
      if (state.smokeAmount <= 0.01) {
        puff.visible = false;
        continue;
      }
      puff.visible = true;
      const offset = i / SMOKE_PUFFS;
      const localLife = (state.smokeRise + offset * 0.25) % 1;
      puff.position.set(
        Math.sin(localLife * 5 + seed + i) * 0.06 * (1 + localLife),
        0.58 + localLife * 0.75,
        Math.cos(localLife * 4 + seed) * 0.04,
      );
      puff.scale.setScalar(0.04 + localLife * 0.09);
      smokeMats[i].opacity = state.smokeAmount * Math.sin(localLife * Math.PI) * 0.34;
    }
  });

  return (
    <group position={position}>
      {/* Gold Candle Holder Collar */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.072, 0.082, 0.06, 12]} />
        <meshStandardMaterial color="#e7c27b" roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Pearl-Ivory Wax Body */}
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.052, 0.44, 14]} />
        <meshStandardMaterial color="#fff7ec" roughness={0.42} metalness={0.05} />
      </mesh>

      {/* Subtle Gold Spiral Stripe */}
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.047, 0.053, 0.04, 14]} />
        <meshStandardMaterial color="#e6c27e" roughness={0.25} metalness={0.8} />
      </mesh>

      {/* Dark Wick */}
      <mesh position={[0, 0.505, 0]}>
        <cylinderGeometry args={[0.007, 0.009, 0.06, 6]} />
        <meshStandardMaterial color="#241a18" roughness={0.9} />
      </mesh>

      {/* Crossed Custom Shader Flame */}
      <group ref={flameGroupRef} position={[0, 0.62, 0]}>
        <mesh material={flameMat}>
          <planeGeometry args={[0.16, 0.26, 4, 8]} />
        </mesh>
        <mesh material={flameMat} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.16, 0.26, 4, 8]} />
        </mesh>
      </group>

      {withLight && (
        <pointLight
          ref={lightRef}
          position={[0, 0.68, 0]}
          color="#ffba5a"
          intensity={1.4}
          distance={6}
          decay={2}
        />
      )}

      {/* Deterministic Rising Smoke Plume */}
      {smokeMats.map((mat, i) => (
        <mesh
          key={i}
          ref={(el) => {
            smokeRefs.current[i] = el;
          }}
          visible={false}
          material={mat}
        >
          <sphereGeometry args={[1, 8, 8]} />
        </mesh>
      ))}
    </group>
  );
}
