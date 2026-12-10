import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { visualGlowSettings } from '@/src/config/glowConfig';
import { experienceRuntime } from '@/src/store/useExperienceStore';
import { createButterflyWingGlowTexture } from '@/src/utils/textureLoader';
import { seededRandom } from '@/src/utils/math';

interface ButterflyFlockProps {
  count: number;
  originZ?: number;
  spreadZ?: number;
  baseY?: number;
  seedOffset?: number;
  visibleRange?: [number, number];
}

interface ButterflyMeta {
  centerX: number;
  centerY: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  bobAmp: number;
  speed: number;
  flapSpeed: number;
  phase: number;
  scale: number;
  color: THREE.Color;
}

const _sparkDummy = new THREE.Object3D();

function createWingGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.18, 0.24, 0.44, 0.22, 0.42, 0.04);
  shape.bezierCurveTo(0.38, -0.04, 0.2, -0.05, 0.14, -0.06);
  shape.bezierCurveTo(0.28, -0.1, 0.34, -0.24, 0.18, -0.28);
  shape.bezierCurveTo(0.08, -0.29, 0.02, -0.16, 0, -0.08);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv[i * 2] = THREE.MathUtils.clamp(x / 0.45, 0, 1);
    uv[i * 2 + 1] = THREE.MathUtils.clamp((y + 0.3) / 0.56, 0, 1);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export function ButterflyFlock({
  count,
  originZ = 10,
  spreadZ = 55,
  baseY = 2.2,
  seedOffset = 101,
  visibleRange,
}: ButterflyFlockProps) {
  const flockRef = useRef<THREE.Group>(null);
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const leftWingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rightWingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sparkleRef = useRef<THREE.InstancedMesh>(null);

  const wingGlowTex = useMemo(() => createButterflyWingGlowTexture(), []);

  const { metas, wingGeo, bodyGeo } = useMemo(() => {
    const rand = seededRandom(seedOffset);
    const palette = ['#f5c97b', '#efb1c4', '#c5b4f0', '#ffe3a8', '#f29cb8'];
    const items: ButterflyMeta[] = [];

    for (let i = 0; i < count; i++) {
      items.push({
        centerX: (rand() - 0.5) * 18,
        centerY: baseY + rand() * 3.4,
        centerZ: originZ - rand() * spreadZ,
        radiusX: 1.8 + rand() * 3.8,
        radiusZ: 1.6 + rand() * 3.5,
        bobAmp: 0.3 + rand() * 0.5,
        speed: 0.35 + rand() * 0.45,
        flapSpeed: 8.5 + rand() * 5.0,
        phase: rand() * Math.PI * 2,
        scale: 0.65 + rand() * 0.55,
        color: new THREE.Color(palette[i % palette.length]),
      });
    }

    const wGeo = createWingGeometry();
    const bGeo = new THREE.CapsuleGeometry(0.022, 0.18, 4, 6);
    bGeo.rotateX(Math.PI / 2);

    return { metas: items, wingGeo: wGeo, bodyGeo: bGeo };
  }, [count, originZ, spreadZ, baseY, seedOffset]);

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2c1e38',
        roughness: 0.5,
        metalness: 0.2,
      }),
    [],
  );

  const wingMats = useMemo(
    () =>
      metas.map(
        (m, i) =>
          new THREE.MeshStandardMaterial({
            color: m.color,
            map: wingGlowTex,
            emissive: m.color,
            emissiveMap: wingGlowTex,
            emissiveIntensity:
              visualGlowSettings.butterflies.wingEmissiveBase +
              (i % 4) * visualGlowSettings.butterflies.wingEmissiveStep,
            roughness: 0.3,
            metalness: 0.12,
            side: THREE.DoubleSide,
            toneMapped: false,
          }),
      ),
    [metas, wingGlowTex],
  );

  useFrame(({ clock }) => {
    if (visibleRange) {
      const p = experienceRuntime.smoothedProgress;
      const isVisible = p >= visibleRange[0] && p <= visibleRange[1];
      if (flockRef.current) {
        flockRef.current.visible = isVisible;
      }
      if (!isVisible) return;
    }

    const t = clock.getElapsedTime();
    const sparkMesh = sparkleRef.current;

    for (let i = 0; i < metas.length; i++) {
      const m = metas[i];
      const grp = groupRefs.current[i];
      if (!grp) continue;

      const angle = t * m.speed + m.phase;
      const nx = m.centerX + Math.sin(angle) * m.radiusX;
      const nz = m.centerZ + Math.cos(angle * 0.85) * m.radiusZ;
      const ny = m.centerY + Math.sin(angle * 1.9) * m.bobAmp;

      const dx = Math.cos(angle) * m.radiusX * m.speed;
      const dz = -Math.sin(angle * 0.85) * m.radiusZ * m.speed * 0.85;
      grp.position.set(nx, ny, nz);
      grp.rotation.y = Math.atan2(dx, dz);
      grp.rotation.z = Math.sin(angle * 2.0) * 0.12;

      const flap = Math.sin(t * m.flapSpeed + m.phase) * 0.92;
      const lw = leftWingRefs.current[i];
      const rw = rightWingRefs.current[i];
      if (lw) lw.rotation.y = -flap - 0.18;
      if (rw) rw.rotation.y = flap + 0.18;

      // Update 3 trailing micro-sparkles slightly behind this butterfly's path
      if (sparkMesh) {
        for (let k = 0; k < 3; k++) {
          const backAng = angle - (k + 1) * 0.14;
          const sx = m.centerX + Math.sin(backAng) * m.radiusX + Math.sin(t * 2.6 + k + i) * 0.08;
          const sz = m.centerZ + Math.cos(backAng * 0.85) * m.radiusZ;
          const sy = m.centerY + Math.sin(backAng * 1.9) * m.bobAmp - k * 0.04;
          const sc = (0.95 - k * 0.25) * m.scale * (0.7 + 0.3 * Math.sin(t * 4.5 + i + k));
          _sparkDummy.position.set(sx, sy, sz);
          _sparkDummy.scale.setScalar(Math.max(0.15, sc));
          _sparkDummy.updateMatrix();
          sparkMesh.setMatrixAt(i * 3 + k, _sparkDummy.matrix);
        }
      }
    }

    if (sparkMesh) {
      sparkMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const sparkleCount = metas.length * 3;

  return (
    <group ref={flockRef}>
      {metas.map((m, i) => (
        <group
          key={i}
          ref={(el) => {
            groupRefs.current[i] = el;
          }}
          scale={m.scale}
        >
          <mesh geometry={bodyGeo} material={bodyMat} />
          <mesh
            ref={(el) => {
              rightWingRefs.current[i] = el;
            }}
            geometry={wingGeo}
            material={wingMats[i]}
            rotation={[Math.PI / 2 - 0.2, 0, 0]}
          />
          <mesh
            ref={(el) => {
              leftWingRefs.current[i] = el;
            }}
            geometry={wingGeo}
            material={wingMats[i]}
            scale={[-1, 1, 1]}
            rotation={[Math.PI / 2 - 0.2, 0, 0]}
          />
        </group>
      ))}

      {sparkleCount > 0 && (
        <instancedMesh
          key={`sparkle-${sparkleCount}`}
          ref={sparkleRef}
          args={[undefined, undefined, sparkleCount]}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.026, 6, 6]} />
          <meshBasicMaterial
            color="#ffe8b0"
            transparent
            opacity={visualGlowSettings.butterflies.trailOpacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </instancedMesh>
      )}
    </group>
  );
}
