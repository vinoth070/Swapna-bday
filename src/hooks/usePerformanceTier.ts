import { useEffect } from 'react';
import { PerformanceTier } from '@/src/config/experienceConfig';
import { useExperienceStore } from '@/src/store/useExperienceStore';

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function usePerformanceTierInitializer(): void {
  const setDeviceProfile = useExperienceStore((s) => s.setDeviceProfile);

  useEffect(() => {
    const isSoftwareGl = detectSoftwareWebGL();
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateProfile = () => {
      const w = window.innerWidth;
      const isMobile = w < 768;
      const isTablet = w >= 768 && w < 1024;
      const cores = navigator.hardwareConcurrency || 4;
      const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 4;
      const reducedMotion = motionQuery.matches;

      let performanceTier: PerformanceTier = 'HIGH';
      if (isSoftwareGl || reducedMotion || (isMobile && (cores <= 4 || mem <= 2))) {
        performanceTier = 'LOW';
      } else if (isMobile || isTablet || cores <= 4) {
        performanceTier = 'MEDIUM';
      }

      setDeviceProfile({
        performanceTier,
        isSoftwareGl,
        isMobile,
        isTablet,
        reducedMotion,
      });
    };

    updateProfile();
    window.addEventListener('resize', updateProfile);
    motionQuery.addEventListener('change', updateProfile);
    return () => {
      window.removeEventListener('resize', updateProfile);
      motionQuery.removeEventListener('change', updateProfile);
    };
  }, [setDeviceProfile]);
}
