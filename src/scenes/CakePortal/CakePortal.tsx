import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { createPortalTunnelMaterial } from '@/src/shaders/PortalShader';
import { experienceRuntime } from '@/src/store/useExperienceStore';
import { normalizeProgress, smoothProgress } from '@/src/utils/math';

export function CakePortal() {
  const groupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<(THREE.Mesh | null)[]>([]);
  const tunnelMat = useMemo(() => createPortalTunnelMaterial(), []);

  // Curved 3D tunnel connecting Cake Mandala (z = -142) to Memory Universe (z = -196)
  const { tunnelGeo, ringSpecs } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.85, -142),
      new THREE.Vector3(0, 4.92, -156),
      new THREE.Vector3(0, 5.05, -170),
      new THREE.Vector3(0, 5.2, -184),
      new THREE.Vector3(0, 5.35, -197),
    ]);

    const tGeo = new THREE.TubeGeometry(curve, 64, 4.6, 28, false);
    const rings: { pos: THREE.Vector3; quat: THREE.Quaternion; radius: number }[] = [];
    const up = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i < 14; i++) {
      const u = (i + 0.5) / 14;
      const pos = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, tangent);
      const radius = 1.4 + Math.sin(u * Math.PI) * 2.8;
      rings.push({ pos, quat, radius });
    }

    return { tunnelGeo: tGeo, ringSpecs: rings };
  }, []);

  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffe0a3',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = experienceRuntime.smoothedProgress;

    const enter = smoothProgress(normalizeProgress(p, SCENE_RANGES.portal.start - 0.015, SCENE_RANGES.portal.start + 0.025));
    const exit = 1 - smoothProgress(normalizeProgress(p, SCENE_RANGES.portal.end - 0.015, SCENE_RANGES.portal.end + 0.02));
    const intensity = enter * exit;

    if (groupRef.current) {
      groupRef.current.visible = intensity > 0.01;
    }

    tunnelMat.uniforms.uTime.value = t;
    tunnelMat.uniforms.uIntensity.value = intensity;
    ringMat.opacity = intensity * 0.55;

    for (let i = 0; i < ringsRef.current.length; i++) {
      const r = ringsRef.current[i];
      if (!r) continue;
      r.rotation.z = t * (i % 2 === 0 ? 0.5 : -0.45) + i * 0.4;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={tunnelGeo} material={tunnelMat} />
      {ringSpecs.map((spec, i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringsRef.current[i] = el;
          }}
          position={spec.pos}
          quaternion={spec.quat}
          material={ringMat}
        >
          <torusGeometry args={[spec.radius, 0.035, 10, 42]} />
        </mesh>
      ))}
    </group>
  );
}
