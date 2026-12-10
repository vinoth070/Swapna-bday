import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MemoryPhoto, resolveMemoryText } from '@/src/config/memoryPhotos';
import { SCENE_RANGES } from '@/src/config/sceneRanges';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';
import {
  createNeutralMemoryPlaceholderTexture,
  loadMemoryPhotoTexture,
} from '@/src/utils/textureLoader';
import { getMemoryPosition, normalizeProgress, smoothProgress } from '@/src/utils/math';

interface PhotoFrame3DProps {
  photo: MemoryPhoto;
  index: number;
  total: number;
  isMobile: boolean;
}

export function PhotoFrame3D({ photo, index, total, isMobile }: PhotoFrame3DProps) {
  const { gl } = useThree();
  const language = useExperienceStore((s) => s.language);
  const tier = useExperienceStore((s) => s.performanceTier);
  const groupRef = useRef<THREE.Group>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const captionLabel = resolveMemoryText(photo.caption, language);
  const placeholderTex = useMemo(
    () => createNeutralMemoryPlaceholderTexture(captionLabel, index + 1),
    [captionLabel, index],
  );

  const [texture, setTexture] = useState<THREE.Texture>(placeholderTex);
  const [aspectRatio, setAspectRatio] = useState<number>(photo.aspectRatio || 0.78);
  const [shouldLoad, setShouldLoad] = useState<boolean>(index <= 1);
  const loadTriggeredRef = useRef<boolean>(index <= 1);

  // Reset trigger if user swaps photo URL
  useEffect(() => {
    loadTriggeredRef.current = index <= 1;
    setShouldLoad(index <= 1);
    setTexture(placeholderTex);
    setAspectRatio(photo.aspectRatio || 0.78);
  }, [photo.src, photo.aspectRatio, placeholderTex, index]);

  // Lazy-load photograph texture only when active/upcoming in spiral
  useEffect(() => {
    if (!shouldLoad) return;
    let alive = true;
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy() || 4);
    const maxRes = tier === 'LOW' ? 512 : 1024;
    loadMemoryPhotoTexture(
      photo.src,
      captionLabel,
      index + 1,
      photo.aspectRatio || 0.78,
      maxAniso,
      maxRes,
    ).then((res) => {
      if (!alive) return;
      setTexture(res.texture);
      setAspectRatio(res.aspectRatio);
    });
    return () => {
      alive = false;
    };
  }, [shouldLoad, photo.src, captionLabel, photo.aspectRatio, index, gl, tier]);

  const basePos = useMemo(
    () => getMemoryPosition(index, total, 4.6, 0.68, 1.65, isMobile),
    [index, total, isMobile],
  );

  // Preserve exact proportions without cropping faces
  const frameDims = useMemo(() => {
    const baseHeight = isMobile ? 2.12 : 2.85;
    const clampedAspect = THREE.MathUtils.clamp(aspectRatio, 0.56, 1.68);
    const photoW = baseHeight * clampedAspect;
    const photoH = baseHeight;
    const matPad = 0.22;
    const frameThickness = 0.14;
    return {
      photoW,
      photoH,
      matW: photoW + matPad * 2,
      matH: photoH + matPad * 2,
      outerW: photoW + matPad * 2 + frameThickness * 2,
      outerH: photoH + matPad * 2 + frameThickness * 2,
      frameThickness,
    };
  }, [aspectRatio, isMobile]);

  const sideSign = index % 2 === 0 ? -1 : 1;
  const variant = index % 3;

  useFrame(({ clock }) => {
    const p = experienceRuntime.smoothedProgress;
    // Visibility culling outside Spiral Photo Journey window
    const isVisible = p >= SCENE_RANGES.portal.start && p <= SCENE_RANGES.memoryGarden.end;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Trigger lazy photo texture loading when camera nears this spiral slot
    if (!loadTriggeredRef.current && Math.abs(index - experienceRuntime.activeSpiralIndex) <= 2) {
      loadTriggeredRef.current = true;
      setShouldLoad(true);
    }

    const t = clock.getElapsedTime();
    const memStart = SCENE_RANGES.memories.start;
    const memSpan = SCENE_RANGES.memories.end - memStart;
    const slotCenter = memStart + ((index + 0.5) / Math.max(total, 1)) * memSpan;
    const leadIn = smoothProgress(normalizeProgress(p, slotCenter - 0.045, slotCenter - 0.006));
    const focusGlow = Math.sin(
      THREE.MathUtils.clamp(normalizeProgress(p, slotCenter - 0.032, slotCenter + 0.032), 0, 1) *
        Math.PI,
    );

    if (groupRef.current) {
      const targetScale = 0.35 + leadIn * 0.65;
      groupRef.current.scale.setScalar(targetScale);

      groupRef.current.position.set(
        basePos.x * (0.65 + leadIn * 0.35),
        basePos.y + Math.sin(t * 1.05 + index * 1.3) * 0.15,
        basePos.z - (1 - leadIn) * 3.5,
      );

      groupRef.current.rotation.y =
        -sideSign * (isMobile ? 0.16 : 0.26) + Math.sin(t * 0.55 + index) * 0.035;
      groupRef.current.rotation.z = Math.cos(t * 0.45 + index) * 0.015;
    }

    if (glowMatRef.current) {
      glowMatRef.current.opacity = 0.14 + focusGlow * 0.36;
    }
  });

  const frameColor = variant === 0 ? '#e2bd76' : variant === 1 ? '#d4b086' : '#ebd095';

  return (
    <group ref={groupRef} position={basePos}>
      {/* Soft Golden Halo Aura Behind Frame */}
      <mesh position={[0, 0, -0.14]}>
        <planeGeometry args={[frameDims.outerW + 0.85, frameDims.outerH + 0.85]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color="#e2bcf7"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Velvet Backing Board */}
      <mesh position={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[frameDims.outerW, frameDims.outerH, 0.08]} />
        <meshStandardMaterial color="#1d142c" roughness={0.68} metalness={0.08} />
      </mesh>

      {/* Molded Golden Frame Bars */}
      <mesh position={[0, (frameDims.matH + frameDims.frameThickness) / 2, 0.02]}>
        <boxGeometry args={[frameDims.outerW, frameDims.frameThickness, 0.12]} />
        <meshStandardMaterial color={frameColor} roughness={0.28} metalness={0.82} envMapIntensity={0.45} />
      </mesh>
      <mesh position={[0, -(frameDims.matH + frameDims.frameThickness) / 2, 0.02]}>
        <boxGeometry args={[frameDims.outerW, frameDims.frameThickness, 0.12]} />
        <meshStandardMaterial color={frameColor} roughness={0.28} metalness={0.82} envMapIntensity={0.45} />
      </mesh>
      <mesh position={[-(frameDims.matW + frameDims.frameThickness) / 2, 0, 0.02]}>
        <boxGeometry args={[frameDims.frameThickness, frameDims.matH, 0.12]} />
        <meshStandardMaterial color={frameColor} roughness={0.28} metalness={0.82} envMapIntensity={0.45} />
      </mesh>
      <mesh position={[(frameDims.matW + frameDims.frameThickness) / 2, 0, 0.02]}>
        <boxGeometry args={[frameDims.frameThickness, frameDims.matH, 0.12]} />
        <meshStandardMaterial color={frameColor} roughness={0.28} metalness={0.82} envMapIntensity={0.45} />
      </mesh>

      {/* 4 Sculpted Corner Filigree Ornaments */}
      {[
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([sx, sy], k) => (
        <mesh
          key={k}
          position={[
            sx * (frameDims.outerW / 2 - 0.04),
            sy * (frameDims.outerH / 2 - 0.04),
            0.09,
          ]}
        >
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color="#fae0a0"
            emissive="#b88432"
            emissiveIntensity={0.35}
            roughness={0.22}
            metalness={0.88}
          />
        </mesh>
      ))}

      {/* Warm Museum Cream Inner Mat */}
      <mesh position={[0, 0, -0.005]}>
        <planeGeometry args={[frameDims.matW, frameDims.matH]} />
        <meshStandardMaterial color="#f5ede1" roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Actual Photo Surface (Uncropped, Natural Aspect Ratio) */}
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={[frameDims.photoW, frameDims.photoH]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}
