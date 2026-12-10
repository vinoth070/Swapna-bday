import * as THREE from 'three';

export function createPortalTunnelMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        // vUv.x runs along the tunnel depth, vUv.y wraps around circumference
        float angle = vUv.y * 6.2831853;
        float depth = vUv.x;

        float spiralA = sin(angle * 6.0 + depth * 28.0 - uTime * 2.4);
        float spiralB = cos(angle * 10.0 - depth * 20.0 + uTime * 1.7);
        float streams = smoothstep(0.1, 0.95, spiralA * 0.5 + 0.5) * 0.7 +
                        smoothstep(0.3, 0.98, spiralB * 0.5 + 0.5) * 0.45;

        float rings = smoothstep(0.65, 1.0, sin(depth * 42.0 - uTime * 3.0) * 0.5 + 0.5);

        vec3 deepViolet = vec3(0.11, 0.05, 0.24);
        vec3 lavenderGlow = vec3(0.66, 0.51, 0.94);
        vec3 goldStreak = vec3(1.0, 0.82, 0.45);

        vec3 col = mix(deepViolet, lavenderGlow, streams * 0.75);
        col += goldStreak * (rings * 0.45 + pow(streams, 2.2) * 0.75);

        // Smooth fade at both ends of tunnel so there are no hard seams
        float edgeFade = smoothstep(0.0, 0.16, depth) * (1.0 - smoothstep(0.84, 1.0, depth));
        float alpha = edgeFade * (0.55 + 0.45 * streams) * uIntensity;

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
}
