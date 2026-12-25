import * as THREE from 'three';

/**
 * Razor-Thin Hairline Concentric Dotted Stardust Orbit Rings & Subtle Reflection Pool
 * Properly color-managed (#include <colorspace_fragment>) so the 3 delicate dotted silver/gold
 * rings gleam sharply beneath the tree (and gently ghost into the cosmic floor in Milky Way mode).
 */
export function createGroundReflectionSystem(initialTheme, bottomY, isMobile, pixelRatio) {
  const group = new THREE.Group();
  group.position.set(0, bottomY - 0.14, 0);

  const density = isMobile ? 0.68 : 1.0;
  const pos = [];
  const params = []; // [radius, angle, angularSpeed, colorMix]

  const ringDefs = [
    { r: 2.38, count: Math.round(700 * density), spread: 0.024, speed: 0.065, mix: 0.25 },
    { r: 3.04, count: Math.round(880 * density), spread: 0.026, speed: -0.048, mix: 0.55 },
    { r: 3.74, count: Math.round(1050 * density), spread: 0.028, speed: 0.034, mix: 0.85 },
  ];

  ringDefs.forEach((def) => {
    for (let i = 0; i < def.count; i++) {
      const ang = (i / def.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.02;
      const r = def.r + (Math.random() - 0.5) * def.spread;
      pos.push(Math.cos(ang) * r, (Math.random() - 0.5) * 0.014, Math.sin(ang) * r);
      params.push(r, ang, def.speed, def.mix + (Math.random() - 0.5) * 0.22);
    }
  });

  // Swirling mirror stardust pool softly reflecting beneath tree skirt
  const poolCount = Math.round(2300 * density);
  for (let i = 0; i < poolCount; i++) {
    const u = Math.pow(Math.random(), 0.72);
    const r = 0.28 + u * 3.18;
    const ang = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 0.08 * (1.0 - u * 0.5);
    pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
    const speed = (0.045 + (1.0 - u) * 0.06) * (i % 5 === 0 ? -1 : 1);
    params.push(r, ang, speed, Math.random());
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aRingParams', new THREE.Float32BufferAttribute(params, 4));

  const uniforms = {
    uTime: { value: 0 },
    uVisibility: { value: 0 },
    uExpand: { value: 0 },
    uWishPulse: { value: 0 },
    uMusicPulse: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uRingInner: { value: initialTheme.ringInner.clone() },
    uRingOuter: { value: initialTheme.ringOuter.clone() },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aRingParams;
      uniform float uTime;
      uniform float uVisibility;
      uniform float uExpand;
      uniform float uWishPulse;
      uniform float uMusicPulse;
      uniform float uPixelRatio;
      uniform vec3 uRingInner;
      uniform vec3 uRingOuter;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float r = aRingParams.x * mix(1.0, 1.25, uExpand);
        float ang = aRingParams.y + uTime * aRingParams.z;
        float cMix = clamp(aRingParams.w, 0.0, 1.0);

        vec3 p = vec3(cos(ang) * r, position.y, sin(ang) * r);
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.50 + 0.50 * sin(uTime * 2.1 + ang * 7.0 + r * 3.0);

        float ripple = 0.0;
        if (uWishPulse > 0.001) {
          float waveR = mix(0.4, 4.0, 1.0 - uWishPulse);
          ripple = exp(-pow((r - waveR) * 3.0, 2.0)) * uWishPulse;
        }

        float ptSize = mix(14.0, 25.0, twinkle * 0.7 + ripple * 0.5) * (1.0 + uMusicPulse * 0.16) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.2));
        gl_PointSize = clamp(ptSize, 1.2, 4.8 * uPixelRatio);

        vColor = mix(uRingInner, uRingOuter, cMix) * (0.85 + twinkle * 0.45 + ripple * 1.1 + uMusicPulse * 0.25);
        vAlpha = mix(0.40, 0.88, twinkle) * uVisibility;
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

  function update(elapsed, weights, wishPulse, musicPulse = 0) {
    uniforms.uTime.value = elapsed;
    // Full crisp beauty in Tree mode, ghost-whisper in Milky Way mode, hidden cleanly in Name / Finale!
    uniforms.uVisibility.value = weights.y * 1.0 + weights.z * 0.16;
    uniforms.uExpand.value = weights.z;
    uniforms.uWishPulse.value = wishPulse;
    uniforms.uMusicPulse.value = musicPulse;
  }

  function applyTheme(targetTheme, lerpAlpha) {
    uniforms.uRingInner.value.lerp(targetTheme.ringInner, lerpAlpha);
    uniforms.uRingOuter.value.lerp(targetTheme.ringOuter, lerpAlpha);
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
