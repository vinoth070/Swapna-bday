import * as THREE from 'three';

export function createCandleFlameMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uSeed: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uSeed;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Gentle organic sway stronger toward the flame tip (uv.y = 1)
        float tip = pow(uv.y, 1.6);
        float swayX = sin(uTime * 6.5 + uSeed) * 0.045 * tip;
        float swayZ = cos(uTime * 5.2 + uSeed * 1.7) * 0.035 * tip;
        pos.x += swayX;
        pos.z += swayZ;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uSeed;
      varying vec2 vUv;

      void main() {
        vec2 centered = vec2(vUv.x - 0.5, vUv.y);
        float y = vUv.y;

        // Teardrop silhouette modulation
        float width = mix(0.44, 0.06, pow(y, 0.85));
        float dist = abs(centered.x) / max(width, 0.02);
        float shape = 1.0 - smoothstep(0.5, 1.05, dist);
        shape *= smoothstep(0.0, 0.14, y) * (1.0 - smoothstep(0.84, 1.0, y));

        float flicker = 0.88 + 0.12 * sin(uTime * 11.0 + uSeed * 2.1);

        // Color gradient: deep blue base -> warm amber -> white-gold core
        vec3 baseBlue = vec3(0.25, 0.45, 1.0);
        vec3 amber = vec3(1.0, 0.58, 0.14);
        vec3 core = vec3(1.0, 0.96, 0.8);

        vec3 color = mix(amber, core, smoothstep(0.2, 0.72, y) * (1.0 - dist * 0.7));
        color = mix(baseBlue, color, smoothstep(0.02, 0.24, y));

        float alpha = shape * flicker * uOpacity;
        if (alpha < 0.01) discard;

        gl_FragColor = vec4(color * 1.45, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}
