import * as THREE from 'three';

const proceduralTextureCache = new Map<string, THREE.Texture>();
const photoTextureCache = new Map<
  string,
  { texture: THREE.Texture; aspectRatio: number; lastUsed: number }
>();

/**
 * Generates an organic bark grain texture + roughness variation for multi-branch trees.
 */
export function createBarkTexture(): THREE.CanvasTexture {
  const key = 'proc-bark-v1';
  const existing = proceduralTextureCache.get(key);
  if (existing instanceof THREE.CanvasTexture) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3b2b27';
    ctx.fillRect(0, 0, 256, 512);

    // Vertical organic bark ridges & crevices
    for (let i = 0; i < 180; i++) {
      const x = (i * 17) % 256;
      const y = (i * 43) % 512;
      const w = 2 + (i % 5);
      const h = 36 + (i % 90);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(24, 15, 13, 0.55)' : 'rgba(92, 72, 62, 0.35)';
      ctx.fillRect(x, y, w, h);
    }

    // Subtle moss flecks near bark grooves
    for (let i = 0; i < 65; i++) {
      const x = (i * 37) % 256;
      const y = (i * 71) % 512;
      ctx.fillStyle = 'rgba(65, 92, 68, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4 + (i % 6), 10 + (i % 14), 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.needsUpdate = true;
  proceduralTextureCache.set(key, tex);
  return tex;
}

/**
 * Generates an organic speckled foliage leaf-cluster texture so tree crowns look natural
 * rather than smooth plastic spheres.
 */
export function createFoliageTexture(): THREE.CanvasTexture {
  const key = 'proc-foliage-v1';
  const existing = proceduralTextureCache.get(key);
  if (existing instanceof THREE.CanvasTexture) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4e5d52';
    ctx.fillRect(0, 0, 256, 256);

    const leafColors = [
      'rgba(40, 56, 48, 0.72)',
      'rgba(78, 98, 78, 0.65)',
      'rgba(104, 120, 94, 0.5)',
      'rgba(58, 48, 80, 0.4)',
    ];
    for (let i = 0; i < 380; i++) {
      const x = (i * 53 + (i % 7) * 19) % 256;
      const y = (i * 89 + (i % 5) * 23) % 256;
      const r = 6 + (i % 10);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((i * 0.7) % Math.PI);
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.4, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  proceduralTextureCache.set(key, tex);
  return tex;
}

/**
 * Generates a natural mossy stone paver texture for pathways & garden borders.
 */
export function createStoneTexture(): THREE.CanvasTexture {
  const key = 'proc-stone-v1';
  const existing = proceduralTextureCache.get(key);
  if (existing instanceof THREE.CanvasTexture) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7e7888';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 320; i++) {
      const x = (i * 41) % 256;
      const y = (i * 67) % 256;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(54, 48, 66, 0.32)'
          : i % 3 === 1
            ? 'rgba(175, 168, 185, 0.25)'
            : 'rgba(72, 92, 74, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 7), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  proceduralTextureCache.set(key, tex);
  return tex;
}

/**
 * Generates a subtle water ripple normal map for the Celestial Memory Garden reflective pool.
 */
export function createWaterNormalTexture(): THREE.CanvasTexture {
  const key = 'proc-water-normal-v1';
  const existing = proceduralTextureCache.get(key);
  if (existing instanceof THREE.CanvasTexture) return existing;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        const v = (y / size) * Math.PI * 2;
        const dx = Math.cos(u * 3 + Math.sin(v * 2)) * 0.35 + Math.cos(u * 5 - v * 3) * 0.2;
        const dy = Math.sin(v * 4 + Math.cos(u * 2)) * 0.35 + Math.sin(v * 6 + u * 2) * 0.2;
        const idx = (y * size + x) * 4;
        img.data[idx] = Math.floor((dx * 0.5 + 0.5) * 255);
        img.data[idx + 1] = Math.floor((dy * 0.5 + 0.5) * 255);
        img.data[idx + 2] = 245;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 10);
  tex.needsUpdate = true;
  proceduralTextureCache.set(key, tex);
  return tex;
}

/**
 * Generates a delicate wing vein & softly glowing edge texture for 3D butterflies.
 */
export function createButterflyWingGlowTexture(): THREE.CanvasTexture {
  const key = 'proc-butterfly-wing-glow-v1';
  const existing = proceduralTextureCache.get(key);
  if (existing instanceof THREE.CanvasTexture) return existing;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 64, 8, 58, 64, 72);
    grad.addColorStop(0, '#5a4e68');
    grad.addColorStop(0.55, '#a89ec0');
    grad.addColorStop(0.85, '#f0e2ff');
    grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle luminous wing veins
    ctx.strokeStyle = 'rgba(255, 246, 232, 0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(8, 64);
      ctx.quadraticCurveTo(54, 18 + i * 18, 120, 12 + i * 21);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  proceduralTextureCache.set(key, tex);
  return tex;
}

/**
 * Neutral keepsake placeholder texture (never generates fake portraits).
 */
export function createNeutralMemoryPlaceholderTexture(
  label: string,
  indexNumber: number,
): THREE.CanvasTexture {
  const key = `placeholder-${indexNumber}-${label}`;
  const existing = proceduralTextureCache.get(key);
  if (existing instanceof THREE.CanvasTexture) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, '#1f1636');
    grad.addColorStop(0.55, '#2b1c40');
    grad.addColorStop(1, '#1a122b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = 'rgba(230, 194, 128, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 456, 584);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(243, 223, 181, 0.72)';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`MEMORY ${String(indexNumber).padStart(2, '0')}`, 256, 280);

    ctx.fillStyle = '#f7f2ea';
    ctx.font = 'italic 500 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(label, 256, 330);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  proceduralTextureCache.set(key, tex);
  return tex;
}

export interface LoadedPhotoResult {
  texture: THREE.Texture;
  aspectRatio: number;
  isPlaceholder: boolean;
}

/**
 * Lazy-loads an uploaded photograph, resizes oversized images on an offscreen canvas
 * (maxDim <= 1024) to minimize GPU texture memory while preserving natural aspect ratio
 * and preventing face cropping, and maintains an LRU limit to dispose distant textures.
 */
export function loadMemoryPhotoTexture(
  src: string,
  label: string,
  indexNumber: number,
  fallbackAspect = 0.75,
  maxAnisotropy = 4,
  maxResolution = 1024,
): Promise<LoadedPhotoResult> {
  const cached = photoTextureCache.get(src);
  if (cached) {
    cached.lastUsed = performance.now();
    return Promise.resolve({
      texture: cached.texture,
      aspectRatio: cached.aspectRatio,
      isPlaceholder: false,
    });
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const nw = img.naturalWidth || 512;
      const nh = img.naturalHeight || 640;
      const aspect = nw / nh;

      let targetW = nw;
      let targetH = nh;
      if (Math.max(nw, nh) > maxResolution) {
        if (nw >= nh) {
          targetW = maxResolution;
          targetH = Math.round(maxResolution / aspect);
        } else {
          targetH = maxResolution;
          targetW = Math.round(maxResolution * aspect);
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, targetW, targetH);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;

      photoTextureCache.set(src, {
        texture: tex,
        aspectRatio: aspect,
        lastUsed: performance.now(),
      });

      // Keep at most 8 full photo textures resident in GPU memory
      if (photoTextureCache.size > 8) {
        let oldestKey: string | null = null;
        let oldestTime = Infinity;
        for (const [k, v] of photoTextureCache.entries()) {
          if (k !== src && v.lastUsed < oldestTime) {
            oldestTime = v.lastUsed;
            oldestKey = k;
          }
        }
        if (oldestKey) {
          photoTextureCache.get(oldestKey)?.texture.dispose();
          photoTextureCache.delete(oldestKey);
        }
      }

      resolve({ texture: tex, aspectRatio: aspect, isPlaceholder: false });
    };
    img.onerror = () => {
      resolve({
        texture: createNeutralMemoryPlaceholderTexture(label, indexNumber),
        aspectRatio: fallbackAspect,
        isPlaceholder: true,
      });
    };
    img.src = src;
  });
}

export function disposePhotoTexture(src: string): void {
  const entry = photoTextureCache.get(src);
  if (entry) {
    entry.texture.dispose();
    photoTextureCache.delete(src);
  }
}
