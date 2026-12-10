import * as THREE from 'three';

export function createGoldenParticleMaterial(
  baseSize = 42,
  opacity = 0.9,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      uBaseSize: { value: baseSize },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      attribute float aScale;
      attribute float aPhase;
      attribute vec3 aColor;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uBaseSize;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = aColor;

        vec3 pos = position;
        pos.y += sin(uTime * 0.65 + aPhase) * 0.35;
        pos.x += cos(uTime * 0.45 + aPhase * 1.3) * 0.28;
        pos.z += sin(uTime * 0.5 + aPhase * 0.7) * 0.25;

        vTwinkle = 0.55 + 0.45 * sin(uTime * 2.2 + aPhase * 3.1);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp((uBaseSize * aScale * uPixelRatio) / max(-mvPosition.z, 1.0), 1.5, 48.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float core = exp(-d * d * 22.0);
        float halo = smoothstep(0.5, 0.0, d) * 0.62;
        float alpha = (core + halo) * vTwinkle * uOpacity;

        gl_FragColor = vec4(vColor * (1.28 + core * 1.35), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
