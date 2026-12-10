import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';

import { buildCameraKeyframes, evaluateCameraPath } from '@/src/animation/cameraPaths';
import { TIER_BUDGETS } from '@/src/config/experienceConfig';
import { visualGlowSettings } from '@/src/config/glowConfig';
import { t } from '@/src/content/translations';
import {
  EnvironmentMood,
  evaluateEnvironmentMood,
} from '@/src/experience/ExperienceController';
import { BalloonSystem } from '@/src/objects/BalloonSystem';
import { EnchantedGarden } from '@/src/scenes/EnchantedGarden/EnchantedGarden';
import { GiftGarden } from '@/src/scenes/GiftGarden/GiftGarden';
import { BirthdayCake } from '@/src/scenes/BirthdayCake/BirthdayCake';
import { CakePortal } from '@/src/scenes/CakePortal/CakePortal';
import { MemoryUniverse } from '@/src/scenes/MemoryUniverse/MemoryUniverse';
import { MemoryGardenScene } from '@/src/scenes/MemoryGarden/MemoryGardenScene';
import { GiftMemories } from '@/src/scenes/GiftMemories/GiftMemories';
import { EmotionalMessages } from '@/src/scenes/EmotionalMessages/EmotionalMessages';
import { FinalCelebration } from '@/src/scenes/FinalCelebration/FinalCelebration';
import { experienceRuntime, useExperienceStore } from '@/src/store/useExperienceStore';

const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();

function StudioEnvironmentAndLighting() {
  const { gl, scene } = useThree();
  const tier = useExperienceStore((s) => s.performanceTier);
  const budget = TIER_BUDGETS[tier];
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const bgColor = useMemo(() => new THREE.Color('#0c091c'), []);

  const mood = useMemo<EnvironmentMood>(
    () => ({
      backgroundColor: new THREE.Color('#0c091c'),
      fogColor: new THREE.Color('#130e29'),
      fogDensity: 0.011,
      hemiSky: new THREE.Color('#a6b4f0'),
      hemiGround: new THREE.Color('#241c36'),
      hemiIntensity: visualGlowSettings.environment.hemiBase,
      keyColor: new THREE.Color('#d2dcff'),
      keyIntensity: 1.28,
    }),
    [],
  );

  // Calibrated Studio IBL RoomEnvironment so gold & silk stay luminous without whiteout
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.34;
    scene.background = bgColor;
    pmrem.dispose();

    return () => {
      envRT.dispose();
    };
  }, [gl, scene, bgColor]);

  useFrame(() => {
    evaluateEnvironmentMood(experienceRuntime.smoothedProgress, mood);
    bgColor.copy(mood.backgroundColor);

    if (fogRef.current) {
      fogRef.current.color.copy(mood.fogColor);
      fogRef.current.density = mood.fogDensity;
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(mood.hemiSky);
      hemiRef.current.groundColor.copy(mood.hemiGround);
      hemiRef.current.intensity = mood.hemiIntensity;
    }
    if (keyRef.current) {
      keyRef.current.color.copy(mood.keyColor);
      keyRef.current.intensity = mood.keyIntensity;
    }
  });

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={['#130e29', 0.011]} />
      <hemisphereLight ref={hemiRef} args={['#8e9be0', '#1a1226', 0.72]} />
      <directionalLight
        ref={keyRef}
        position={[18, 28, 12]}
        intensity={1.28}
        color="#cdd8ff"
        castShadow={budget.enableShadows}
        shadow-mapSize-width={budget.shadowMapSize}
        shadow-mapSize-height={budget.shadowMapSize}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-14, 14, -24]} intensity={0.38} color="#e7b6ff" />
    </>
  );
}

function AuthoritativeCameraController() {
  const photos = useExperienceStore((s) => s.photos);
  const isMobile = useExperienceStore((s) => s.isMobile);
  const isTablet = useExperienceStore((s) => s.isTablet);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const keyframes = useMemo(() => buildCameraKeyframes(photos, isMobile), [photos, isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    experienceRuntime.elapsedTime = state.clock.getElapsedTime();
    if (reducedMotion) {
      experienceRuntime.smoothedProgress = experienceRuntime.progress;
    } else {
      experienceRuntime.smoothedProgress = THREE.MathUtils.damp(
        experienceRuntime.smoothedProgress,
        experienceRuntime.progress,
        10,
        dt,
      );
    }

    const cam = state.camera as THREE.PerspectiveCamera;
    const targetFov = isMobile ? 58 : isTablet ? 51 : 45;
    if (Math.abs(cam.fov - targetFov) > 0.1) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }

    evaluateCameraPath(keyframes, experienceRuntime.smoothedProgress, _camPos, _lookAt);
    cam.position.copy(_camPos);
    cam.lookAt(_lookAt);
  });

  return null;
}

function PerformanceAndReadyMonitor() {
  const setSceneReady = useExperienceStore((s) => s.setSceneReady);
  const degradePerformanceTier = useExperienceStore((s) => s.degradePerformanceTier);
  const tier = useExperienceStore((s) => s.performanceTier);
  const isSoftwareGl = useExperienceStore((s) => s.isSoftwareGl);

  const readyMarkedRef = useRef(false);
  const warmupRef = useRef(0);
  const windowTimeRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastDegradeRef = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!readyMarkedRef.current) {
      readyMarkedRef.current = true;
      setSceneReady(true);
    }

    if (isSoftwareGl || tier === 'LOW') return;

    const elapsed = clock.getElapsedTime();
    if (warmupRef.current === 0) warmupRef.current = elapsed;
    if (elapsed - warmupRef.current < 3.0) return;

    // Ignore tab-switch spikes > 250ms
    if (delta > 0.25) return;

    windowTimeRef.current += delta;
    frameCountRef.current += 1;

    if (windowTimeRef.current >= 2.2) {
      const avgDelta = windowTimeRef.current / Math.max(frameCountRef.current, 1);
      windowTimeRef.current = 0;
      frameCountRef.current = 0;

      // Auto-step down quality if average frame delta exceeds ~38ms (<26 FPS)
      if (avgDelta > 0.038 && elapsed - lastDegradeRef.current > 4.0) {
        lastDegradeRef.current = elapsed;
        degradePerformanceTier();
      }
    }
  });

  return null;
}

function PostProcessingRig() {
  const { gl, scene, camera, size } = useThree();
  const isSoftwareGl = useExperienceStore((s) => s.isSoftwareGl);
  const tier = useExperienceStore((s) => s.performanceTier);
  const enablePost = !isSoftwareGl && TIER_BUDGETS[tier].enablePostProcessing;
  const composerScale = tier === 'MEDIUM' ? 0.72 : 1.0;

  const composerSetup = useMemo(() => {
    if (!enablePost) return null;
    const renderW = Math.max(1, Math.floor(size.width * composerScale));
    const renderH = Math.max(1, Math.floor(size.height * composerScale));

    // HalfFloat render target preserves >1.0 HDR luminance from selective emissives
    // while keeping non-emissive cake icing strictly below the bloom threshold.
    const rt = new THREE.WebGLRenderTarget(renderW, renderH, {
      type: THREE.HalfFloatType,
      samples: 0,
    });
    const composer = new EffectComposer(gl, rt);
    composer.addPass(new RenderPass(scene, camera));

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(renderW, renderH),
      tier === 'HIGH' ? visualGlowSettings.bloom.highStrength : visualGlowSettings.bloom.mediumStrength,
      visualGlowSettings.bloom.radius,
      visualGlowSettings.bloom.threshold,
    );
    composer.addPass(bloom);

    const vignette = new ShaderPass(VignetteShader);
    vignette.uniforms['offset'].value = 1.05;
    vignette.uniforms['darkness'].value = 0.74;
    composer.addPass(vignette);

    composer.addPass(new OutputPass());
    return { composer, bloom, rt };
  }, [enablePost, gl, scene, camera, tier, composerScale]);

  useEffect(() => {
    if (!composerSetup) return;
    const renderW = Math.max(1, Math.floor(size.width * composerScale));
    const renderH = Math.max(1, Math.floor(size.height * composerScale));
    composerSetup.composer.setSize(renderW, renderH);
    composerSetup.bloom.resolution.set(renderW, renderH);
  }, [composerSetup, size.width, size.height, composerScale]);

  useEffect(() => {
    return () => {
      composerSetup?.composer.dispose();
      composerSetup?.rt.dispose();
    };
  }, [composerSetup]);

  useFrame(() => {
    if (composerSetup) {
      composerSetup.composer.render();
    }
  }, 1);

  return null;
}

export function ExperienceCanvas() {
  const tier = useExperienceStore((s) => s.performanceTier);
  const isSoftwareGl = useExperienceStore((s) => s.isSoftwareGl);
  const language = useExperienceStore((s) => s.language);
  const budget = TIER_BUDGETS[tier];
  const [contextLost, setContextLost] = useState(false);

  return (
    <div className="relative h-full w-full bg-[#0b0816]">
      <Canvas
        shadows={!isSoftwareGl && budget.enableShadows}
        dpr={isSoftwareGl ? 1 : budget.dpr}
        gl={{
          antialias: !isSoftwareGl,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{
          position: [0, 3.2, 30],
          fov: 45,
          near: 0.15,
          far: 480,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <StudioEnvironmentAndLighting />
        <AuthoritativeCameraController />
        <PerformanceAndReadyMonitor />

        {/* Continuous 3D World Scenes */}
        <EnchantedGarden />
        <GiftGarden />
        <BirthdayCake />
        <CakePortal />
        <MemoryUniverse />
        <MemoryGardenScene />
        <GiftMemories />
        <EmotionalMessages />
        <BalloonSystem />
        <FinalCelebration />

        <PostProcessingRig />
      </Canvas>

      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0816]/95 p-6 text-center">
          <div className="max-w-md space-y-3">
            <h2 className="font-display text-3xl text-[#f3dfb5]">
              {t('webglRestoreTitle', language)}
            </h2>
            <p className="text-sm text-[#e9e0d2]/80">
              {t('webglRestoreMessage', language)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
