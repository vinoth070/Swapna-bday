import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { visualGlowSettings } from '@/src/config/glowConfig';
import { createBarkTexture, createFoliageTexture } from '@/src/utils/textureLoader';
import { seededRandom } from '@/src/utils/math';

export interface TreePlacement {
  x: number;
  y: number;
  z: number;
  scale: number;
  species: number; // 0: spreading oak, 1: blossom tree, 2: slender cypress-willow
  seed: number;
}

interface OrganicTreesProps {
  placements: TreePlacement[];
  castShadow?: boolean;
}

function createTrunkGeometry(): THREE.LatheGeometry {
  // Flared root base tapering organically upward
  const pts = [
    new THREE.Vector2(0.74, 0),
    new THREE.Vector2(0.49, 0.48),
    new THREE.Vector2(0.36, 1.45),
    new THREE.Vector2(0.29, 2.85),
    new THREE.Vector2(0.21, 4.15),
    new THREE.Vector2(0.11, 5.05),
    new THREE.Vector2(0.01, 5.3),
  ];
  return new THREE.LatheGeometry(pts, 9);
}

function createOrganicFoliageGeometry(): THREE.IcosahedronGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ruffle =
      1.0 +
      0.24 * Math.sin(vx * 3.7 + vy * 2.3) +
      0.18 * Math.cos(vz * 4.1 - vx * 1.9);
    pos.setXYZ(i, vx * ruffle, vy * ruffle * 0.78, vz * ruffle);
  }
  geo.computeVertexNormals();
  return geo;
}

export function OrganicTrees({ placements, castShadow = true }: OrganicTreesProps) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const branchRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const blossomRef = useRef<THREE.InstancedMesh>(null);
  const lanternRef = useRef<THREE.InstancedMesh>(null);

  const barkTex = useMemo(() => createBarkTexture(), []);
  const foliageTex = useMemo(() => createFoliageTexture(), []);

  const trunkGeo = useMemo(() => createTrunkGeometry(), []);
  const branchGeo = useMemo(() => new THREE.CylinderGeometry(0.065, 0.155, 2.4, 6), []);
  const canopyGeo = useMemo(() => createOrganicFoliageGeometry(), []);

  const { branchMatrices, canopyMatrices, canopyColors, blossomMatrices, lanternMatrices } = useMemo(() => {
    const bMats: THREE.Matrix4[] = [];
    const cMats: THREE.Matrix4[] = [];
    const cCols: THREE.Color[] = [];
    const blMats: THREE.Matrix4[] = [];
    const lMats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const foliagePalettes = [
      [new THREE.Color('#2d4239'), new THREE.Color('#3b5446'), new THREE.Color('#273832')],
      [new THREE.Color('#4d3556'), new THREE.Color('#69456b'), new THREE.Color('#3b2847')],
      [new THREE.Color('#2e3d4f'), new THREE.Color('#3e5063'), new THREE.Color('#253140')],
    ];

    for (const tree of placements) {
      const rand = seededRandom(tree.seed);
      const s = tree.scale;
      const yaw = rand() * Math.PI * 2;
      const palette = foliagePalettes[tree.species % foliagePalettes.length];

      // 4 primary angled limbs + upper secondary sub-branches for natural layered silhouettes
      const limbCount = 4;
      for (let b = 0; b < limbCount; b++) {
        const bAngle = yaw + (b / limbCount) * Math.PI * 2 + (rand() - 0.5) * 0.45;
        const tilt = tree.species === 2 ? 0.36 : 0.62 + rand() * 0.28;
        const limbH = (2.8 + b * 0.42) * s;
        const reach = Math.sin(tilt) * 1.15 * s;

        dummy.position.set(
          tree.x + Math.cos(bAngle) * reach,
          tree.y + limbH + Math.cos(tilt) * 0.7 * s,
          tree.z + Math.sin(bAngle) * reach,
        );
        dummy.rotation.set(0, -bAngle, -tilt);
        dummy.scale.set(s * 0.85, s * (0.85 + rand() * 0.35), s * 0.85);
        dummy.updateMatrix();
        bMats.push(dummy.matrix.clone());

        // Secondary delicate upper sub-branch for two out of four limbs
        if (b % 2 === 0) {
          const subAng = bAngle + 0.42;
          const subTilt = tilt * 0.65;
          dummy.position.set(
            tree.x + Math.cos(subAng) * (reach * 1.35),
            tree.y + (limbH + 1.15 * s),
            tree.z + Math.sin(subAng) * (reach * 1.35),
          );
          dummy.rotation.set(0, -subAng, -subTilt);
          dummy.scale.set(s * 0.48, s * 0.65, s * 0.48);
          dummy.updateMatrix();
          bMats.push(dummy.matrix.clone());
        }

        // 2 asymmetric open leaf clusters per primary limb
        for (let k = 0; k < 2; k++) {
          const cx = tree.x + Math.cos(bAngle) * (reach * (1.42 + k * 0.5) + (rand() - 0.5) * 0.45 * s);
          const cy = tree.y + (4.05 + b * 0.35 + k * 0.62) * s;
          const cz = tree.z + Math.sin(bAngle) * (reach * (1.42 + k * 0.5) + (rand() - 0.5) * 0.45 * s);
          const rx = (tree.species === 2 ? 1.05 : 1.5 + rand() * 0.55) * s;
          const ry = (tree.species === 2 ? 1.45 : 0.92 + rand() * 0.35) * s;
          dummy.position.set(cx, cy, cz);
          dummy.rotation.set(rand() * 0.5, rand() * Math.PI, rand() * 0.5);
          dummy.scale.set(rx, ry, rx * (0.82 + rand() * 0.32));
          dummy.updateMatrix();
          cMats.push(dummy.matrix.clone());
          cCols.push(palette[(b + k) % palette.length]);

          // Delicate glowing blossom bud near canopy tips (especially on twilight blossom trees)
          if (tree.species === 1 || k === 1) {
            dummy.position.set(
              cx + (rand() - 0.5) * 0.85 * s,
              cy - 0.15 * s,
              cz + (rand() - 0.5) * 0.85 * s,
            );
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar((0.08 + rand() * 0.05) * s);
            dummy.updateMatrix();
            blMats.push(dummy.matrix.clone());
          }
        }
      }

      // Asymmetric layered upper crown tiers
      dummy.position.set(
        tree.x + (rand() - 0.5) * 0.35 * s,
        tree.y + (tree.species === 2 ? 6.2 : 5.5) * s,
        tree.z + (rand() - 0.5) * 0.35 * s,
      );
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(
        (tree.species === 2 ? 1.15 : 1.78) * s,
        (tree.species === 2 ? 1.85 : 1.12) * s,
        (tree.species === 2 ? 1.15 : 1.78) * s,
      );
      dummy.updateMatrix();
      cMats.push(dummy.matrix.clone());
      cCols.push(palette[0]);

      // Subtle warm fairy lantern hanging from a primary limb
      const lanAngle = yaw + 0.6;
      dummy.position.set(
        tree.x + Math.cos(lanAngle) * 1.45 * s,
        tree.y + 3.45 * s,
        tree.z + Math.sin(lanAngle) * 1.45 * s,
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(0.15 * s);
      dummy.updateMatrix();
      lMats.push(dummy.matrix.clone());
    }

    return {
      branchMatrices: bMats,
      canopyMatrices: cMats,
      canopyColors: cCols,
      blossomMatrices: blMats,
      lanternMatrices: lMats,
    };
  }, [placements]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (trunkRef.current) {
      placements.forEach((p, i) => {
        const rand = seededRandom(p.seed + 7);
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set((rand() - 0.5) * 0.06, rand() * Math.PI * 2, (rand() - 0.5) * 0.06);
        dummy.scale.set(p.scale, p.scale, p.scale);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      trunkRef.current.computeBoundingSphere();
    }

    if (branchRef.current) {
      branchMatrices.forEach((m, i) => branchRef.current!.setMatrixAt(i, m));
      branchRef.current.instanceMatrix.needsUpdate = true;
      branchRef.current.computeBoundingSphere();
    }

    if (canopyRef.current) {
      canopyMatrices.forEach((m, i) => {
        canopyRef.current!.setMatrixAt(i, m);
        canopyRef.current!.setColorAt(i, canopyColors[i]);
      });
      canopyRef.current.instanceMatrix.needsUpdate = true;
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
      canopyRef.current.computeBoundingSphere();
    }

    if (blossomRef.current) {
      blossomMatrices.forEach((m, i) => blossomRef.current!.setMatrixAt(i, m));
      blossomRef.current.instanceMatrix.needsUpdate = true;
      blossomRef.current.computeBoundingSphere();
    }

    if (lanternRef.current) {
      lanternMatrices.forEach((m, i) => lanternRef.current!.setMatrixAt(i, m));
      lanternRef.current.instanceMatrix.needsUpdate = true;
      lanternRef.current.computeBoundingSphere();
    }
  }, [placements, branchMatrices, canopyMatrices, canopyColors, blossomMatrices, lanternMatrices]);

  if (placements.length === 0) return null;

  return (
    <group>
      <instancedMesh
        key={`trunks-${placements.length}`}
        ref={trunkRef}
        args={[trunkGeo, undefined, placements.length]}
        castShadow={castShadow}
        receiveShadow
      >
        <meshStandardMaterial map={barkTex} roughness={0.92} metalness={0.02} />
      </instancedMesh>

      <instancedMesh
        key={`branches-${branchMatrices.length}`}
        ref={branchRef}
        args={[branchGeo, undefined, branchMatrices.length]}
        castShadow={castShadow}
      >
        <meshStandardMaterial map={barkTex} roughness={0.92} metalness={0.02} />
      </instancedMesh>

      <instancedMesh
        key={`canopies-${canopyMatrices.length}`}
        ref={canopyRef}
        args={[canopyGeo, undefined, canopyMatrices.length]}
        castShadow={castShadow}
        receiveShadow
      >
        <meshStandardMaterial
          map={foliageTex}
          emissive="#2a3d38"
          emissiveIntensity={visualGlowSettings.trees.foliageEmissiveIntensity}
          roughness={0.82}
          metalness={0.03}
        />
      </instancedMesh>

      {blossomMatrices.length > 0 && (
        <instancedMesh
          key={`blossoms-${blossomMatrices.length}`}
          ref={blossomRef}
          args={[undefined, undefined, blossomMatrices.length]}
        >
          <sphereGeometry args={[1, 6, 6]} />
          <meshStandardMaterial
            color="#ffe0d0"
            emissive="#ffd6b8"
            emissiveIntensity={visualGlowSettings.trees.blossomEmissiveIntensity}
            roughness={0.3}
            toneMapped={false}
          />
        </instancedMesh>
      )}

      <instancedMesh
        key={`lanterns-${lanternMatrices.length}`}
        ref={lanternRef}
        args={[undefined, undefined, lanternMatrices.length]}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial
          color="#ffe6ab"
          emissive="#ffd98c"
          emissiveIntensity={1.45}
          roughness={0.22}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
