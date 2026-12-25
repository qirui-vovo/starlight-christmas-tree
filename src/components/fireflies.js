import * as THREE from 'three';

/**
 * Low-Altitude Warm Champagne-Gold Fireflies
 * Gently bobbing luminous warm motes drifting softly around the lower-mid Christmas tree,
 * bringing romantic cozy warmth into the cool midnight snowscape.
 */
export function createWarmFirefliesSystem(initialTheme, bottomY, isMobile, pixelRatio) {
  const count = isMobile ? 24 : 38;
  const positions = new Float32Array(count * 3);
  const params = new Float32Array(count * 4); // [radius, angle, speed, phase]

  for (let i = 0; i < count; i++) {
    const r = 1.8 + Math.random() * 3.1;
    const ang = Math.random() * Math.PI * 2;
    const y = bottomY + 0.35 + Math.random() * 4.4;
    positions[i * 3] = Math.cos(ang) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(ang) * r;

    params[i * 4] = r;
    params[i * 4 + 1] = ang;
    params[i * 4 + 2] = (Math.random() < 0.5 ? 1 : -1) * (0.06 + Math.random() * 0.11);
    params[i * 4 + 3] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aFly', new THREE.BufferAttribute(params, 4));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uColor: { value: initialTheme.garlandCore.clone() },
    uVisibility: { value: 1.0 },
    uMusicPulse: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aFly;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uVisibility;
      uniform float uMusicPulse;

      varying float vAlpha;

      void main() {
        float r = aFly.x + sin(uTime * 0.45 + aFly.w) * 0.38;
        float ang = aFly.y + uTime * aFly.z;
        float y = position.y + sin(uTime * 0.65 + aFly.w * 2.0) * 0.35;

        vec3 p = vec3(cos(ang) * r, y, sin(ang) * r);
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float breath = 0.30 + 0.70 * pow(0.5 + 0.5 * sin(uTime * (1.2 + fract(aFly.w) * 0.9) + aFly.w * 5.0), 1.8);
        float ptSize = (42.0 + breath * 36.0) * (1.0 + uMusicPulse * 0.22) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.5));
        gl_PointSize = clamp(ptSize, 2.0, 18.0 * uPixelRatio);

        vAlpha = breath * 0.52 * uVisibility;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;

      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.49, 0.06, dist);
        float core = smoothstep(0.18, 0.0, dist) * 0.95;
        float halo = pow(smoothstep(0.48, 0.04, dist), 2.2) * 0.65;
        float shape = clamp(core + halo, 0.0, 1.0) * edgeMask;

        gl_FragColor = vec4(uColor * 1.15, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    update(elapsed, visibility, musicPulse) {
      uniforms.uTime.value = elapsed;
      uniforms.uVisibility.value = visibility;
      uniforms.uMusicPulse.value = musicPulse;
      points.visible = visibility > 0.01;
    },
    applyTheme(targetTheme, lerpAlpha) {
      uniforms.uColor.value.lerp(targetTheme.garlandCore, lerpAlpha);
    },
    setPixelRatio(pr) {
      uniforms.uPixelRatio.value = pr;
    },
  };
}
