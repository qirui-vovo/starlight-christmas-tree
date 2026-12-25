import * as THREE from 'three';
import { MERRY_GLYPH_DATA_URL, MERRY_GLYPH_WIDTH, MERRY_GLYPH_HEIGHT } from '../merryGlyph.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadInlineImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * Hidden Blizzard Easter Egg: 3D Flowing Champagne-Gold Stardust "Merry Christmas"
 * Unlocks ONLY when snow reaches Level 3 (漫天飞雪) while admiring the Christmas Tree!
 * Sweeps left-to-right in flowing Vladimir Script high in the polar aurora sky above the golden star,
 * leaving the tree standing intact beneath it, and dissolves gracefully into drifting snowdust when leaving Level 3.
 */
export async function createBlizzardGreetingSystem(initialTheme, config, isMobile, pixelRatio) {
  const rand = mulberry32(12252026);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (config.isDefaultGreeting) {
    const img = await loadInlineImage(MERRY_GLYPH_DATA_URL);
    canvas.width = MERRY_GLYPH_WIDTH;
    canvas.height = MERRY_GLYPH_HEIGHT;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  } else {
    canvas.width = 1400;
    canvas.height = 320;
    ctx.clearRect(0, 0, 1400, 320);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = config.blizzardGreeting;
    const fontSize = Math.max(82, Math.min(180, Math.floor(1180 / Math.max(5, text.length * 0.56))));
    ctx.font = `italic 500 ${fontSize}px "Vladimir Script", "Lucida Calligraphy", "Brush Script MT", "FZShuTi", Georgia, serif`;
    ctx.fillText(text, 700, 168);
  }

  const W = canvas.width;
  const H = canvas.height;
  const imgData = ctx.getImageData(0, 0, W, H).data;

  const strokePixels = [];
  const edgePixels = [];
  const getAlpha = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return 0;
    return imgData[(y * W + x) * 4 + 3];
  };

  let minX = W;
  let maxX = 0;
  for (let y = 1; y < H - 1; y += 2) {
    for (let x = 1; x < W - 1; x += 2) {
      const a = getAlpha(x, y);
      if (a > 88) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        const isEdge =
          getAlpha(x - 2, y) < 110 ||
          getAlpha(x + 2, y) < 110 ||
          getAlpha(x, y - 2) < 110 ||
          getAlpha(x, y + 2) < 110;
        const pt = [x, y];
        strokePixels.push(pt);
        if (isEdge) edgePixels.push(pt);
      }
    }
  }

  const spanX = Math.max(1, maxX - minX);
  const midX = (minX + maxX) * 0.5;
  const canonicalWidth = 8.4;
  const scale = canonicalWidth / spanX;

  const totalCount = isMobile ? 8800 : 13500;
  const coreCount = Math.floor(totalCount * 0.86);
  const tipStars = 48;

  const positions = new Float32Array(totalCount * 3);
  // x: kind (1.0 crisp gold calligraphy, 0.5 rising golden ember), y: xNorm (0..1), z: isTipStar, w: seed
  const meta = new Float32Array(totalCount * 4);

  for (let i = 0; i < totalCount; i++) {
    const idx3 = i * 3;
    const idx4 = i * 4;
    const isCore = i < coreCount;
    const pool = isCore ? strokePixels : edgePixels.length ? edgePixels : strokePixels;
    const pick = pool.length ? pool[Math.floor(rand() * pool.length)] : [midX, H * 0.5];

    const xNorm = Math.max(0, Math.min(1, (pick[0] - minX) / spanX));
    const px = (pick[0] - midX + (rand() - 0.5) * 0.8) * scale;
    // Gentle graceful arch crowning the golden star below
    const archLift = -Math.pow((xNorm - 0.5) * 2.0, 2.0) * 0.18;
    const py = -(pick[1] - H * 0.5 + (rand() - 0.5) * 0.8) * scale + archLift;
    const pz = (rand() - 0.5) * 0.08 - Math.pow((xNorm - 0.5) * 2.0, 2.0) * 0.30;

    positions[idx3] = px;
    positions[idx3 + 1] = py;
    positions[idx3 + 2] = pz;

    meta[idx4] = isCore ? 1.0 : 0.5;
    meta[idx4 + 1] = xNorm;
    meta[idx4 + 2] = isCore && i < tipStars ? 1.0 : 0.0;
    meta[idx4 + 3] = rand();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uReveal: { value: 0 },      // 0 -> 1 left-to-right golden stardust write-in
    uVisibility: { value: 0 },  // smooth opacity multiplier (dissolves cleanly when leaving Level 3!)
    uScale: { value: 1.0 },
    uSpectralMode: { value: initialTheme.spectralMode },
    uGoldCore: { value: initialTheme.garlandCore.clone() },
    uGoldAmber: { value: initialTheme.garlandGold.clone() },
    uFrostWhite: { value: initialTheme.treeFrost.clone() },
    uJewelA: { value: initialTheme.jewelA.clone() },
    uJewelB: { value: initialTheme.jewelB.clone() },
    uJewelC: { value: initialTheme.jewelC.clone() },
    uJewelD: { value: initialTheme.jewelD.clone() },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aMeta;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uReveal;
      uniform float uVisibility;
      uniform float uScale;
      uniform float uSpectralMode;
      uniform vec3 uGoldCore;
      uniform vec3 uGoldAmber;
      uniform vec3 uFrostWhite;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vIsStar;

      vec3 sampleGooglePrism(float t) {
        float x = fract(t) * 4.0;
        if (x < 1.0) return mix(uJewelA, uJewelC, smoothstep(0.24, 0.76, x));
        if (x < 2.0) return mix(uJewelC, uJewelB, smoothstep(0.24, 0.76, x - 1.0));
        if (x < 3.0) return mix(uJewelB, uJewelD, smoothstep(0.24, 0.76, x - 2.0));
        return mix(uJewelD, uJewelA, smoothstep(0.24, 0.76, x - 3.0));
      }

      void main() {
        float kind = aMeta.x;
        float xNorm = aMeta.y;
        float isTipStar = aMeta.z;
        float seed = aMeta.w;

        vec3 p = position * uScale;

        // Weightless celebratory silk wave in the aurora breeze
        p.y += sin(p.x * 0.85 - uTime * 1.45) * 0.042;
        p.z += cos(p.x * 0.65 - uTime * 1.15) * 0.08;

        // Rising golden champagne embers drifting lazily off the cursive flourishes!
        float emberAlpha = 1.0;
        if (kind < 0.75) {
          float life = fract(seed + uTime * (0.16 + fract(seed * 7.1) * 0.12));
          p.y += life * (0.28 + fract(seed * 5.3) * 0.36);
          p.x += sin(life * 5.0 + seed * 11.0) * 0.10 + life * 0.18;
          emberAlpha = sin(life * 3.14159265) * 0.65;
        }

        // Left-to-right golden wand write-in (locks 100% sharp when invWrite -> 0!) + wind-scatter dissolve on exit
        float writeFront = uReveal * 1.24 - 0.10;
        float writeProg = smoothstep(xNorm - 0.14, xNorm + 0.05, writeFront);
        float invWrite = 1.0 - writeProg;
        float invVis = 1.0 - uVisibility;

        p += vec3(
          ((seed - 0.5) * 0.45 - 0.35) * invWrite + invVis * (0.8 + seed * 1.1),
          0.32 * invWrite + invVis * (0.45 + (fract(seed * 9.3) - 0.3) * 0.9),
          (fract(seed * 13.7) - 0.5) * (invWrite * 0.7 + invVis * 1.2)
        );

        float writeSpark = exp(-pow((xNorm - writeFront) * 10.0, 2.0)) * step(uReveal, 0.99);

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float distScale = 1.0 / max(-mvPosition.z, 1.4);
        float spark = pow(0.5 + 0.5 * sin(uTime * (2.0 + seed * 2.8) + seed * 36.0), 2.5);
        float shimmerPos = fract(uTime * 0.30) * 1.7 - 0.35;
        float shimmerBand = exp(-pow((xNorm - shimmerPos) * 5.8, 2.0));

        // Crisp luminous diamond-gold with a Google 4-color prism sheen sweeping through (high contrast against aurora!)
        vec3 baseGold = mix(uGoldCore, vec3(1.0, 0.98, 0.92), 0.36 + 0.24 * spark);
        vec3 prismSheen = sampleGooglePrism(xNorm * 1.15 - uTime * 0.12);
        vec3 col = mix(baseGold, prismSheen, uSpectralMode * (0.24 + shimmerBand * 0.52));
        col = col * (1.14 + 0.46 * spark + shimmerBand * 0.52) + vec3(1.0, 0.97, 0.86) * writeSpark * 1.10;

        float ptSize;
        float alpha;
        if (isTipStar > 0.5) {
          float tp = pow(0.5 + 0.5 * sin(uTime * (2.5 + seed * 2.5) + seed * 25.0), 2.0);
          col = mix(uGoldCore, vec3(1.0, 0.97, 0.86), 0.45) * (1.2 + tp * 0.75);
          ptSize = mix(42.0, 76.0, tp) * (0.75 + seed * 0.45);
          alpha = mix(0.45, 0.98, tp) * writeProg * uVisibility;
        } else {
          ptSize = mix(20.0, 32.0, spark * 0.55 + shimmerBand * 0.45) * (0.78 + seed * 0.48);
          alpha = mix(0.68, 0.98, spark * 0.5 + shimmerBand * 0.5) * writeProg * emberAlpha * uVisibility;
        }

        gl_PointSize = clamp(ptSize * uPixelRatio * distScale, 1.4, (isTipStar > 0.5 ? 18.0 : 5.6) * uPixelRatio);

        vColor = col;
        vAlpha = alpha;
        vIsStar = isTipStar;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      varying float vIsStar;

      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.49, 0.10, dist);
        float shape;
        if (vIsStar > 0.5) {
          float core = smoothstep(0.20, 0.0, dist) * 1.1 + exp(-dist * 10.0) * 0.55;
          float rayH = exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 4.8) * 0.90;
          float rayV = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 4.8) * 0.90;
          shape = clamp(core + rayH + rayV, 0.0, 1.0) * edgeMask;
        } else {
          float core = smoothstep(0.44, 0.06, dist);
          shape = core * edgeMask;
        }

        gl_FragColor = vec4(vColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  const group = new THREE.Group();
  // Elevated cleanly above the levitating dual-gyro Bethlehem star so there is zero visual collision!
  group.position.set(0, 5.82, -0.2);
  group.add(points);

  let revealProgress = 0;
  let smoothVisibility = 0;
  let wasActive = false;

  function update(dt, elapsed, isActive, cameraRef, zeroG = 1.0) {
    // Gently face the camera around Y so "Merry Christmas" ALWAYS reads cleanly even as the tree rotates 360°!
    if (cameraRef) {
      const yaw = Math.atan2(cameraRef.position.x, cameraRef.position.z);
      group.rotation.y = yaw;
    }
    group.position.y = 5.62 + zeroG * 0.34;

    if (isActive && !wasActive) {
      revealProgress = 0;
    }
    wasActive = isActive;

    if (isActive && revealProgress < 1.0) {
      revealProgress = Math.min(1.0, revealProgress + dt * 0.56);
    }
    const easedReveal = 1.0 - Math.pow(1.0 - revealProgress, 2.2);

    const targetVis = isActive ? 1.0 : 0.0;
    smoothVisibility += (targetVis - smoothVisibility) * (1.0 - Math.exp(-dt * (isActive ? 2.6 : 4.2)));
    if (smoothVisibility < 0.004 && !isActive) smoothVisibility = 0;

    uniforms.uTime.value = elapsed;
    uniforms.uReveal.value = easedReveal;
    uniforms.uVisibility.value = smoothVisibility;
    group.visible = smoothVisibility > 0.004;
  }

  function applyTheme(targetTheme, lerpAlpha) {
    uniforms.uGoldCore.value.lerp(targetTheme.garlandCore, lerpAlpha);
    uniforms.uGoldAmber.value.lerp(targetTheme.garlandGold, lerpAlpha);
    uniforms.uFrostWhite.value.lerp(targetTheme.treeFrost, lerpAlpha);
    uniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
    uniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
    uniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
    uniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
    uniforms.uSpectralMode.value += (targetTheme.spectralMode - uniforms.uSpectralMode.value) * lerpAlpha;
  }

  function setScale(s) {
    uniforms.uScale.value = s;
  }

  return {
    group,
    update,
    applyTheme,
    setScale,
    setPixelRatio: (pr) => {
      uniforms.uPixelRatio.value = pr;
    },
  };
}
