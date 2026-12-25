import * as THREE from 'three';

/**
 * Antigravity Levitating Orbital Planetary Star Rings & Mirror Stardust Pool
 * As Anti-Gravity (uZeroG) engages, the 3 hairline concentric base rings detach cleanly from the floor,
 * elevate along the sculpted tree height, and tilt into 3 slow-orbiting planetary star rings
 * laced with subtle Google 4-color prism stardust glints!
 */
export function createGroundReflectionSystem(initialTheme, bottomY, isMobile, pixelRatio) {
  const group = new THREE.Group();
  group.position.set(0, bottomY - 0.14, 0);

  const density = isMobile ? 0.68 : 1.0;
  const pos = [];
  const params = [];   // [radius, angle, angularSpeed, colorMix]
  const ringMeta = []; // [ringIdx (0,1,2 or -1 for base pool), seed]

  const ringDefs = [
    { idx: 0, r: 2.42, count: Math.round(760 * density), spread: 0.022, speed: 0.095, mix: 0.25 },
    { idx: 1, r: 3.12, count: Math.round(920 * density), spread: 0.024, speed: -0.072, mix: 0.55 },
    { idx: 2, r: 3.82, count: Math.round(1100 * density), spread: 0.026, speed: 0.055, mix: 0.85 },
  ];

  ringDefs.forEach((def) => {
    for (let i = 0; i < def.count; i++) {
      const ang = (i / def.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.018;
      const r = def.r + (Math.random() - 0.5) * def.spread;
      pos.push(Math.cos(ang) * r, (Math.random() - 0.5) * 0.014, Math.sin(ang) * r);
      params.push(r, ang, def.speed, def.mix + (Math.random() - 0.5) * 0.20);
      ringMeta.push(def.idx, Math.random());
    }
  });

  // Base stardust reflection pool softly glowing beneath the floating tree
  const poolCount = Math.round(2200 * density);
  for (let i = 0; i < poolCount; i++) {
    const u = Math.pow(Math.random(), 0.72);
    const r = 0.28 + u * 3.15;
    const ang = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 0.08 * (1.0 - u * 0.5);
    pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
    const speed = (0.045 + (1.0 - u) * 0.06) * (i % 5 === 0 ? -1 : 1);
    params.push(r, ang, speed, Math.random());
    ringMeta.push(-1.0, Math.random());
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aRingParams', new THREE.Float32BufferAttribute(params, 4));
  geometry.setAttribute('aRingMeta', new THREE.Float32BufferAttribute(ringMeta, 2));

  const uniforms = {
    uTime: { value: 0 },
    uVisibility: { value: 0 },
    uExpand: { value: 0 },
    uWishPulse: { value: 0 },
    uMusicPulse: { value: 0 },
    uZeroG: { value: 0.25 },
    uSpectralMode: { value: initialTheme.spectralMode },
    uPixelRatio: { value: pixelRatio },
    uRingInner: { value: initialTheme.ringInner.clone() },
    uRingOuter: { value: initialTheme.ringOuter.clone() },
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
      attribute vec4 aRingParams;
      attribute vec2 aRingMeta;

      uniform float uTime;
      uniform float uVisibility;
      uniform float uExpand;
      uniform float uWishPulse;
      uniform float uMusicPulse;
      uniform float uZeroG;
      uniform float uSpectralMode;
      uniform float uPixelRatio;
      uniform vec3 uRingInner;
      uniform vec3 uRingOuter;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;

      varying vec3 vColor;
      varying float vAlpha;

      vec3 sampleGooglePrism(float t) {
        float x = fract(t) * 4.0;
        if (x < 1.0) return mix(uJewelA, uJewelC, smoothstep(0.15, 0.85, x));
        if (x < 2.0) return mix(uJewelC, uJewelB, smoothstep(0.15, 0.85, x - 1.0));
        if (x < 3.0) return mix(uJewelB, uJewelD, smoothstep(0.15, 0.85, x - 2.0));
        return mix(uJewelD, uJewelA, smoothstep(0.15, 0.85, x - 3.0));
      }

      mat2 rot2(float a) {
        float c = cos(a);
        float s = sin(a);
        return mat2(c, -s, s, c);
      }

      void main() {
        float r = aRingParams.x * mix(1.0, 1.25, uExpand);
        float ang = aRingParams.y + uTime * aRingParams.z * (1.0 + uZeroG * 1.45);
        float cMix = clamp(aRingParams.w, 0.0, 1.0);
        float ringIdx = aRingMeta.x;
        float seed = aRingMeta.y;

        vec3 p = vec3(cos(ang) * r, position.y, sin(ang) * r);

        // ANTI-GRAVITY PLANETARY ORBITAL RINGS:
        // The 3 hairline rings detach from the ground, tilt gracefully, and float around the tree!
        if (ringIdx >= -0.5) {
          float liftAmt = smoothstep(0.05, 1.0, uZeroG);
          float targetLiftY;
          float tiltX;
          float tiltZ;
          float radScale;

          if (ringIdx < 0.5) {
            // Inner orbital ring -> lifts around lower-mid tree
            targetLiftY = 1.55 + sin(uTime * 0.9) * 0.08;
            tiltX = 0.28;
            tiltZ = -0.18;
            radScale = 1.08;
          } else if (ringIdx < 1.5) {
            // Middle orbital ring -> lifts around mid tree waist
            targetLiftY = 3.05 + cos(uTime * 0.8 + 1.1) * 0.10;
            tiltX = -0.33;
            tiltZ = 0.24;
            radScale = 0.88;
          } else {
            // Outer orbital ring -> crowns the upper starlight tree
            targetLiftY = 4.45 + sin(uTime * 0.7 + 2.3) * 0.09;
            tiltX = 0.24;
            tiltZ = 0.30;
            radScale = 0.68;
          }

          p.xz *= mix(1.0, radScale, liftAmt);
          p.yz = rot2(tiltX * liftAmt) * p.yz;
          p.xy = rot2(tiltZ * liftAmt) * p.xy;
          p.y += targetLiftY * liftAmt;
        } else {
          // Base mirror pool gently floats slightly upward as an anti-gravity launch halo
          float floatBreath = sin(uTime * 1.1 + seed * 6.283) * 0.05 * uZeroG;
          p.y += uZeroG * 0.14 + floatBreath;
        }

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.50 + 0.50 * sin(uTime * 2.3 + ang * 7.0 + r * 3.0);

        float ripple = 0.0;
        if (uWishPulse > 0.001) {
          float waveR = mix(0.4, 4.0, 1.0 - uWishPulse);
          ripple = exp(-pow((r - waveR) * 3.0, 2.0)) * uWishPulse;
        }

        float ptSize = mix(14.5, 26.0, twinkle * 0.7 + ripple * 0.5) * (1.0 + uMusicPulse * 0.16 + uZeroG * 0.12) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.2));
        gl_PointSize = clamp(ptSize, 1.25, 5.2 * uPixelRatio);

        vec3 classicCol = mix(uRingInner, uRingOuter, cMix);
        // Crisp iridescent Google 4-color prism refraction along the levitating planetary rings!
        vec3 prismCol = mix(sampleGooglePrism(ang / 6.28318 + ringIdx * 0.25 - uTime * 0.06), vec3(1.0), 0.12);
        vec3 finalBase = mix(classicCol, prismCol, uSpectralMode * (ringIdx >= -0.5 ? (0.68 + uZeroG * 0.30) : 0.42));

        vColor = finalBase * (0.88 + twinkle * 0.44 + ripple * 1.05 + uMusicPulse * 0.24);
        float ringBoost = ringIdx >= -0.5 ? (1.05 + uZeroG * 0.25) : (1.0 - uZeroG * 0.15);
        vAlpha = mix(0.46, 0.92, twinkle) * uVisibility * ringBoost;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;
        float shape = smoothstep(0.46, 0.08, dist);
        gl_FragColor = vec4(vColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  function update(elapsed, weights, wishPulse, musicPulse = 0, zeroG = 0.25) {
    uniforms.uTime.value = elapsed;
    uniforms.uVisibility.value = weights.y * 1.0 + weights.z * 0.18;
    uniforms.uExpand.value = weights.z;
    uniforms.uWishPulse.value = wishPulse;
    uniforms.uMusicPulse.value = musicPulse;
    uniforms.uZeroG.value = zeroG;
  }

  function applyTheme(targetTheme, lerpAlpha) {
    uniforms.uRingInner.value.lerp(targetTheme.ringInner, lerpAlpha);
    uniforms.uRingOuter.value.lerp(targetTheme.ringOuter, lerpAlpha);
    uniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
    uniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
    uniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
    uniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
    uniforms.uSpectralMode.value += (targetTheme.spectralMode - uniforms.uSpectralMode.value) * lerpAlpha;
  }

  return {
    group,
    update,
    applyTheme,
    setPixelRatio: (pr) => {
      uniforms.uPixelRatio.value = pr;
    },
  };
}
