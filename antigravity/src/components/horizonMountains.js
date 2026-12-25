import * as THREE from 'three';

/**
 * Painterly Low-Profile Nordic Frozen Ice-Lake Reflection & Misty Distant Pine-Fjord Horizon
 * - Zero artificial blue sine lines cutting through the middle of the tree!
 * - Sits gracefully low right around the tree's ground plane:
 *     1) Shimmering dark frozen-lake mirror plane reflecting subtle aurora & warm tree starlight
 *     2) Ultra-soft distant misty pine-fjord treeline dissolved into winter fog at the far rim
 */
export function createHorizonMountainsSystem(initialTheme, bottomY) {
  const group = new THREE.Group();
  group.position.set(0, bottomY - 0.16, 0);

  // 1. Frozen Nordic Mirror Lake Plane (soft radial aurora & warm gold light sheen on dark ice)
  const lakeGeo = new THREE.PlaneGeometry(52, 52);
  const lakeUniforms = {
    uTime: { value: 0 },
    uVisibility: { value: 0 },
    uLakeTint: { value: initialTheme.skyCenter.clone() },
    uAuroraA: { value: initialTheme.auroraA.clone() },
    uGoldTint: { value: initialTheme.ringInner.clone() },
  };

  const lakeMat = new THREE.ShaderMaterial({
    uniforms: lakeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vWorldXZ;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldXZ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uVisibility;
      uniform vec3 uLakeTint;
      uniform vec3 uAuroraA;
      uniform vec3 uGoldTint;
      varying vec2 vWorldXZ;

      void main() {
        if (uVisibility < 0.005) discard;

        float r = length(vWorldXZ);
        if (r > 24.0) discard;

        float ang = atan(vWorldXZ.y, vWorldXZ.x);

        // Soft warm tree-light sheen reflected right under the base rings
        float innerSheen = exp(-r * r * 0.085) * 0.14;
        // Subtle shimmering polar aurora ripples across the wider dark frozen lake
        float ripple = 0.65 + 0.35 * sin(r * 1.45 - uTime * 0.65 + sin(ang * 3.0) * 1.2);
        float auroraReflect = exp(-pow((r - 7.5) * 0.16, 2.0)) * ripple * 0.14;

        // Smooth edge fade to absolute zero before plane border
        float edgeFade = smoothstep(23.0, 9.0, r);

        vec3 col = uGoldTint * innerSheen + mix(uLakeTint, uAuroraA, 0.55) * auroraReflect;
        float alpha = (innerSheen + auroraReflect) * edgeFade * uVisibility;

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.45));

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
  lakeMesh.rotation.x = -Math.PI / 2;
  lakeMesh.renderOrder = -3;
  group.add(lakeMesh);

  // 2. Ultra-Low Painterly Distant Misty Pine-Fjord Horizon Ring (dissolved into winter mist!)
  const cylGeo = new THREE.CylinderGeometry(48, 48, 7.2, 160, 1, true);
  cylGeo.translate(0, 2.9, 0);

  const rimUniforms = {
    uTime: { value: 0 },
    uVisibility: { value: 0 },
    uDark: { value: initialTheme.skyEdge.clone() },
    uMist: { value: initialTheme.skyCenter.clone() },
    uAuroraA: { value: initialTheme.auroraA.clone() },
  };

  const rimMat = new THREE.ShaderMaterial({
    uniforms: rimUniforms,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uVisibility;
      uniform vec3 uDark;
      uniform vec3 uMist;
      uniform vec3 uAuroraA;
      varying vec3 vLocalPos;

      float hash1(float n) {
        return fract(sin(n * 127.1) * 43758.5453);
      }

      // Soft distant misty fjord hills + delicate tiny pine-treeline texture at base
      float fjordProfile(float a) {
        float hill = 0.14
          + 0.12 * pow(1.0 - abs(sin(a * 3.0 + 0.9)), 1.6)
          + 0.07 * pow(1.0 - abs(sin(a * 7.0 - 1.4)), 1.8);
        // Subtle tiny distant pine-tree teeth right along the low lakeshore
        float treeTooth = abs(sin(a * 96.0)) * hash1(floor(a * 30.5)) * 0.035;
        return hill + treeTooth;
      }

      void main() {
        if (uVisibility < 0.005) discard;

        vec2 xz = normalize(vLocalPos.xz);
        float a = atan(xz.y, xz.x);
        float hNorm = clamp((vLocalPos.y + 0.7) / 7.2, 0.0, 1.0);

        float profile = fjordProfile(a) + 0.08;
        // Ultra-soft painterly horizon silhouette melting naturally into night mist (zero hard horizontal line!)
        float landMask = smoothstep(profile + 0.09, profile - 0.05, hNorm) * smoothstep(0.0, 0.16, hNorm);

        // Wide, silky-feathered cold twilight lake-mist (no sharp bottom cutoff!)
        float mistWave = 0.74 + 0.26 * sin(a * 4.0 + uTime * 0.14);
        float shoreMist = exp(-pow((hNorm - 0.15) * 4.2, 2.0)) * 0.20 * mistWave;

        vec3 landCol = mix(uDark * 0.85, uMist * 0.75, smoothstep(0.05, profile, hNorm));
        vec3 mistCol = mix(uMist, uAuroraA, 0.30);

        vec3 col = landCol * landMask + mistCol * shoreMist;
        float alpha = clamp(landMask * 0.38 + shoreMist * 0.42, 0.0, 0.56);
        float bottomFade = smoothstep(0.0, 0.14, hNorm);
        float topFade = smoothstep(0.95, 0.55, hNorm);

        gl_FragColor = vec4(col, alpha * bottomFade * topFade * uVisibility);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const rimMesh = new THREE.Mesh(cylGeo, rimMat);
  rimMesh.renderOrder = -2;
  group.add(rimMesh);

  function update(elapsed, visibility) {
    lakeUniforms.uTime.value = elapsed;
    lakeUniforms.uVisibility.value = visibility;
    rimUniforms.uTime.value = elapsed;
    rimUniforms.uVisibility.value = visibility;
    group.visible = visibility > 0.005;
  }

  function applyTheme(targetTheme, lerpAlpha) {
    lakeUniforms.uLakeTint.value.lerp(targetTheme.skyCenter, lerpAlpha);
    lakeUniforms.uAuroraA.value.lerp(targetTheme.auroraA, lerpAlpha);
    lakeUniforms.uGoldTint.value.lerp(targetTheme.ringInner, lerpAlpha);
    rimUniforms.uDark.value.lerp(targetTheme.skyEdge, lerpAlpha);
    rimUniforms.uMist.value.lerp(targetTheme.skyCenter, lerpAlpha);
    rimUniforms.uAuroraA.value.lerp(targetTheme.auroraA, lerpAlpha);
  }

  return { group, update, applyTheme };
}
