import * as THREE from 'three';

export function createAtmosphereSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color('#09061a') },
      uHorizonColor: { value: new THREE.Color('#271848') },
      uGlowColor: { value: new THREE.Color('#80548f') },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldDirection;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDirection = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGlowColor;
      uniform float uTime;
      varying vec3 vWorldDirection;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        float h = clamp(vWorldDirection.y * 0.5 + 0.5, 0.0, 1.0);
        float horizonBand = exp(-abs(vWorldDirection.y) * 5.2);

        vec3 sky = mix(uHorizonColor, uTopColor, smoothstep(0.42, 0.92, h));
        sky = mix(sky, uGlowColor, horizonBand * 0.58);

        // Subtle high-altitude star field on upper hemisphere
        if (vWorldDirection.y > 0.05) {
          vec2 starUv = floor(vWorldDirection.xz / max(vWorldDirection.y + 0.25, 0.1) * 140.0);
          float s = hash(starUv);
          if (s > 0.994) {
            float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + s * 100.0);
            sky += vec3(0.95, 0.88, 0.78) * twinkle * smoothstep(0.05, 0.35, vWorldDirection.y);
          }
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

export function createGiftInnerGlowMaterial(color = '#ffdf9e'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        float radial = 1.0 - smoothstep(0.0, 0.5, length(vUv - vec2(0.5)));
        float shimmer = 0.88 + 0.12 * sin(uTime * 2.5 + vUv.y * 8.0);
        gl_FragColor = vec4(uColor * 1.4, radial * shimmer * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}
