import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GiftAnimationConfig, GiftRevealType } from '@/src/config/gifts';
import { evaluateGiftState } from '@/src/experience/ExperienceController';
import { experienceRuntime } from '@/src/store/useExperienceStore';
import { createGiftInnerGlowMaterial } from '@/src/shaders/AtmosphereSky';
import {
  createNeutralMemoryPlaceholderTexture,
  loadMemoryPhotoTexture,
} from '@/src/utils/textureLoader';
import { groundHeightAt } from '@/src/utils/math';

interface GiftBox3DProps {
  config: GiftAnimationConfig;
  seatOnTerrain?: boolean;
  index?: number;
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.35);
  shape.bezierCurveTo(0.45, -0.05, 0.55, 0.42, 0.24, 0.52);
  shape.bezierCurveTo(0.08, 0.57, 0.0, 0.4, 0, 0.32);
  shape.bezierCurveTo(0.0, 0.4, -0.08, 0.57, -0.24, 0.52);
  shape.bezierCurveTo(-0.55, 0.42, -0.45, -0.05, 0, -0.35);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

function createStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  const outer = 0.48;
  const inner = 0.21;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function GiftRevealArtifact({
  type,
  accentColor,
  photoSrc,
  index = 1,
}: {
  type: GiftRevealType;
  accentColor: string;
  photoSrc?: string;
  index?: number;
}) {
  const [photoTex, setPhotoTex] = useState<THREE.Texture>(() =>
    createNeutralMemoryPlaceholderTexture('Cherished Gift', index),
  );
  const [aspect, setAspect] = useState(0.75);

  useEffect(() => {
    if (type !== 'photo' || !photoSrc) return;
    let alive = true;
    loadMemoryPhotoTexture(photoSrc, 'Cherished Gift', index, 0.75, 4, 768).then((res) => {
      if (!alive) return;
      setPhotoTex(res.texture);
      setAspect(res.aspectRatio);
    });
    return () => {
      alive = false;
    };
  }, [type, photoSrc, index]);

  const heartGeo = useMemo(() => (type === 'heart' ? createHeartGeometry() : null), [type]);
  const starGeo = useMemo(() => (type === 'star' ? createStarGeometry() : null), [type]);

  if (type === 'heart' && heartGeo) {
    return (
      <mesh geometry={heartGeo} scale={0.92}>
        <meshStandardMaterial
          color="#ff88a8"
          emissive="#c9466e"
          emissiveIntensity={0.65}
          roughness={0.22}
          metalness={0.25}
        />
      </mesh>
    );
  }

  if (type === 'star' && starGeo) {
    return (
      <mesh geometry={starGeo} scale={0.95}>
        <meshStandardMaterial
          color="#ffe399"
          emissive="#c98e2b"
          emissiveIntensity={0.65}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    );
  }

  if (type === 'photo') {
    const h = 1.05;
    const w = Math.min(1.2, h * aspect);
    return (
      <group>
        <mesh>
          <boxGeometry args={[w + 0.14, h + 0.14, 0.06]} />
          <meshStandardMaterial color="#e0b96e" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={photoTex} />
        </mesh>
      </group>
    );
  }

  if (type === 'petals') {
    return (
      <group>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const r = 0.25 + (i % 3) * 0.11;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * r, (i % 4) * 0.11 - 0.12, Math.sin(a) * r]}
              rotation={[0.4 + i * 0.2, a, 0.3]}
              scale={[1.1, 0.45, 0.85]}
            >
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#f295b0' : '#ffd5e0'}
                emissive="#a84a68"
                emissiveIntensity={0.25}
                roughness={0.38}
              />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (type === 'crest') {
    return (
      <group>
        <mesh>
          <torusGeometry args={[0.36, 0.055, 14, 36]} />
          <meshStandardMaterial
            color="#f0c97a"
            emissive="#b88430"
            emissiveIntensity={0.5}
            roughness={0.22}
            metalness={0.85}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.55}
            roughness={0.18}
            metalness={0.65}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.05, 12, 28]} />
        <meshStandardMaterial
          color="#f0cc84"
          emissive="#b37f2c"
          emissiveIntensity={0.45}
          roughness={0.22}
          metalness={0.88}
        />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.3, 0.12, Math.sin(a) * 0.3]}>
            <coneGeometry args={[0.075, 0.26, 8]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#c48e32"
              emissiveIntensity={0.5}
              roughness={0.2}
              metalness={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function GiftBox3D({ config, seatOnTerrain = true, index = 1 }: GiftBox3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const boxSpinRef = useRef<THREE.Group>(null);
  const lidPivotRef = useRef<THREE.Group>(null);
  const bowRef = useRef<THREE.Group>(null);
  const artifactRef = useRef<THREE.Group>(null);
  const glowMeshRef = useRef<THREE.Mesh>(null);
  const burstRef = useRef<THREE.Points>(null);

  const glowMat = useMemo(
    () => createGiftInnerGlowMaterial(config.accentColor),
    [config.accentColor],
  );

  const baseY = useMemo(() => {
    if (!seatOnTerrain) return config.position[1];
    return groundHeightAt(config.position[0], config.position[2]);
  }, [config.position, seatOnTerrain]);

  const burstGeo = useMemo(() => {
    const count = 24;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 0.15 + ((i * 37) % 10) * 0.045;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.2 + (i % 7) * 0.18;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const boxWidth = 1.45;
  const boxHeight = 1.15;
  const lidHeight = 0.26;
  const pedestalHeight = config.pedestal ? 0.65 : 0;
  const isHex = config.styleVariant === 'hexagonal';
  const isCrystal = config.styleVariant === 'crystal';
  const isFloral = config.styleVariant === 'floral';
  const isChest = config.styleVariant === 'chest';

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    // Distance/progress visibility culling to preserve framerate
    const isNearWindow = p >= config.start - 0.11 && p <= config.end + 0.11;
    if (rootRef.current) {
      rootRef.current.visible = isNearWindow;
    }
    if (!isNearWindow) return;

    const t = clock.getElapsedTime();
    const state = evaluateGiftState(p, config);

    if (boxSpinRef.current) {
      boxSpinRef.current.rotation.y =
        Math.sin(t * 0.35 + index) * 0.16 +
        state.highlight * 0.22 * Math.sign(config.rotationSpeed || 1);
      boxSpinRef.current.position.y =
        pedestalHeight + (seatOnTerrain ? 0 : Math.sin(t * 1.1 + index) * 0.14);
    }

    if (lidPivotRef.current) {
      lidPivotRef.current.rotation.x = state.lidAngle;
      lidPivotRef.current.position.y = boxHeight + state.reveal * 0.18;
    }

    if (bowRef.current) {
      const s = 1 + state.bowLoosen * 0.22;
      bowRef.current.scale.set(s, 1 - state.bowLoosen * 0.15, s);
      bowRef.current.rotation.y = state.bowLoosen * 0.4;
    }

    glowMat.uniforms.uOpacity.value = state.innerGlow * 0.72;
    glowMat.uniforms.uTime.value = t;

    if (artifactRef.current) {
      const s = Math.max(0.001, state.memoryScale);
      artifactRef.current.scale.setScalar(s);
      artifactRef.current.position.y =
        boxHeight * 0.55 + state.memoryScale * 1.15 + Math.sin(t * 2.0 + index) * 0.08;
      artifactRef.current.rotation.y = config.revealType === 'photo' ? Math.sin(t * 0.5) * 0.18 : t * 0.65;
      artifactRef.current.visible = state.memoryScale > 0.02;
    }

    if (burstRef.current) {
      burstRef.current.visible = state.particleLift > 0.02;
      burstRef.current.position.y = boxHeight * 0.7 + state.particleLift * 0.9;
      burstRef.current.rotation.y = t * 0.5;
      const mat = burstRef.current.material as THREE.PointsMaterial;
      mat.opacity = Math.sin(state.particleLift * Math.PI) * 0.85;
    }
  });

  return (
    <group
      ref={rootRef}
      position={[config.position[0], baseY, config.position[2]]}
      scale={config.scale}
    >
      {/* Stone & Brass Garden Pedestal */}
      {config.pedestal && (
        <group>
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <cylinderGeometry args={[1.18, 1.32, 0.2, 20]} />
            <meshStandardMaterial color="#d8cfc3" roughness={0.68} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.38, 0]} receiveShadow>
            <cylinderGeometry args={[0.92, 1.05, 0.38, 20]} />
            <meshStandardMaterial color="#cec4b7" roughness={0.7} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.6, 0]} receiveShadow>
            <cylinderGeometry args={[1.1, 0.96, 0.1, 20]} />
            <meshStandardMaterial color="#d9b778" roughness={0.32} metalness={0.78} />
          </mesh>
        </group>
      )}

      {/* Main Physical Gift Assembly */}
      <group ref={boxSpinRef} position={[0, pedestalHeight, 0]}>
        {/* Box Body: Hexagonal hatbox, translucent crystal box, or classic satin box */}
        {isHex ? (
          <mesh position={[0, boxHeight / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.82, 0.82, boxHeight, 6]} />
            <meshPhysicalMaterial
              color={config.boxColor}
              roughness={0.36}
              metalness={0.12}
              sheen={0.7}
              sheenColor="#fff4e4"
            />
          </mesh>
        ) : (
          <mesh position={[0, boxHeight / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[boxWidth, boxHeight, boxWidth]} />
            <meshPhysicalMaterial
              color={config.boxColor}
              roughness={isCrystal ? 0.14 : 0.38}
              metalness={isCrystal ? 0.15 : 0.1}
              transparent={isCrystal}
              opacity={isCrystal ? 0.68 : 1}
              sheen={0.7}
              sheenColor="#fff4e4"
              clearcoat={isCrystal ? 0.9 : 0.2}
            />
          </mesh>
        )}

        {/* Satin Ribbons on Box Body */}
        <mesh position={[0, boxHeight / 2, 0]}>
          <boxGeometry args={[boxWidth + 0.03, boxHeight + 0.01, 0.2]} />
          <meshStandardMaterial color={config.ribbonColor} roughness={0.25} metalness={0.65} />
        </mesh>
        <mesh position={[0, boxHeight / 2, 0]}>
          <boxGeometry args={[0.2, boxHeight + 0.01, boxWidth + 0.03]} />
          <meshStandardMaterial color={config.ribbonColor} roughness={0.25} metalness={0.65} />
        </mesh>

        {/* Gold Trim Band */}
        <mesh position={[0, 0.06, 0]}>
          {isHex ? (
            <cylinderGeometry args={[0.85, 0.85, 0.1, 6]} />
          ) : (
            <boxGeometry args={[boxWidth + 0.04, 0.08, boxWidth + 0.04]} />
          )}
          <meshStandardMaterial color="#dfb870" roughness={0.28} metalness={0.82} />
        </mesh>

        {/* Inner Glowing Radiant Core */}
        <mesh
          ref={glowMeshRef}
          position={[0, boxHeight + 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={glowMat}
        >
          <planeGeometry args={[boxWidth * 0.85, boxWidth * 0.85]} />
        </mesh>

        {/* Hinged Lid (pivoted along back edge: z = -boxWidth/2) */}
        <group ref={lidPivotRef} position={[0, boxHeight, -boxWidth / 2]}>
          <group position={[0, lidHeight / 2, boxWidth / 2]}>
            {isHex ? (
              <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.88, 0.88, lidHeight, 6]} />
                <meshPhysicalMaterial color={config.boxColor} roughness={0.34} metalness={0.14} />
              </mesh>
            ) : isChest ? (
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[boxWidth / 2 + 0.04, boxWidth / 2 + 0.04, boxWidth + 0.08, 12, 1, false, 0, Math.PI]} />
                <meshPhysicalMaterial color={config.boxColor} roughness={0.34} metalness={0.16} />
              </mesh>
            ) : (
              <mesh castShadow receiveShadow>
                <boxGeometry args={[boxWidth + 0.1, lidHeight, boxWidth + 0.1]} />
                <meshPhysicalMaterial
                  color={config.boxColor}
                  roughness={isCrystal ? 0.14 : 0.34}
                  metalness={0.14}
                  transparent={isCrystal}
                  opacity={isCrystal ? 0.72 : 1}
                />
              </mesh>
            )}

            {/* Lid Ribbons */}
            <mesh>
              <boxGeometry args={[boxWidth + 0.13, lidHeight + 0.02, 0.21]} />
              <meshStandardMaterial color={config.ribbonColor} roughness={0.22} metalness={0.7} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.21, lidHeight + 0.02, boxWidth + 0.13]} />
              <meshStandardMaterial color={config.ribbonColor} roughness={0.22} metalness={0.7} />
            </mesh>

            {/* Optional Floral Lid Wreath on Floral Gift Variant */}
            {isFloral &&
              Array.from({ length: 6 }).map((_, fIdx) => {
                const ang = (fIdx / 6) * Math.PI * 2;
                return (
                  <mesh
                    key={fIdx}
                    position={[Math.cos(ang) * 0.48, lidHeight / 2 + 0.05, Math.sin(ang) * 0.48]}
                  >
                    <sphereGeometry args={[0.085, 8, 8]} />
                    <meshStandardMaterial color="#f5adc2" roughness={0.4} />
                  </mesh>
                );
              })}

            {/* Sculpted Multi-Loop Ribbon Bow */}
            <group ref={bowRef} position={[0, lidHeight / 2 + 0.06, 0]}>
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, k) => (
                <mesh
                  key={k}
                  position={[Math.cos(ang) * 0.19, 0.09, Math.sin(ang) * 0.19]}
                  rotation={[0.45, ang, 0]}
                >
                  <torusGeometry args={[0.16, 0.045, 8, 20]} />
                  <meshStandardMaterial
                    color={config.ribbonColor}
                    roughness={0.22}
                    metalness={0.75}
                  />
                </mesh>
              ))}
              <mesh position={[0, 0.1, 0]}>
                <sphereGeometry args={[0.09, 10, 10]} />
                <meshStandardMaterial color={config.ribbonColor} roughness={0.22} metalness={0.78} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Emerging 3D Memory Artifact */}
        <group ref={artifactRef} visible={false}>
          <GiftRevealArtifact
            type={config.revealType}
            accentColor={config.accentColor}
            photoSrc={config.photoSrc}
            index={index}
          />
        </group>

        {/* Rising Golden Sparks on Open */}
        <points ref={burstRef} geometry={burstGeo} visible={false}>
          <pointsMaterial
            color={config.accentColor}
            size={0.1}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>
    </group>
  );
}
