import * as THREE from 'three';

/**
 * Antigravity Zero-G 4-Tier Progressive Night Sky & Google-Spectrum Volumetric Aurora Dome
 *   - Level 0 (Clear): Pure obsidian deep-space starfield
 *   - Level 1 (Zero-G Drift): Subtle sapphire cosmic nebula mist & soft twilight horizon glow
 *   - Level 2 (Reverse Rise): Primary Icelandic volumetric aurora (Google Blue -> Emerald Green light pillars)
 *   - Level 3 (Zero-G Ascension / Easter Egg): Twin-curtain cathedral aurora adding warm Gold -> soft Coral Rose!
 */
export function createSkyDome(initialTheme) {
  const geometry = new THREE.SphereGeometry(90, 64, 40);

  const uniforms = {
    uTime: { value: 0 },
    uSkyCenter: { value: initialTheme.skyCenter.clone() },
    uSkyEdge: { value: initialTheme.skyEdge.clone() },
    uAuroraA: { value: initialTheme.auroraA.clone() },
    uAuroraB: { value: initialTheme.auroraB.clone() },
    uAuroraC: { value: initialTheme.auroraC.clone() },
    uAuroraD: { value: initialTheme.auroraD.clone() },
    uSpectralMode: { value: initialTheme.spectralMode },
    uTier1: { value: 1.0 },
    uTier2: { value: 0.0 },
    uTier3: { value: 0.0 },
    uAuroraBoost: { value: 0.0 },
    uGalaxyWeight: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSkyCenter;
      uniform vec3 uSkyEdge;
      uniform vec3 uAuroraA;
      uniform vec3 uAuroraB;
      uniform vec3 uAuroraC;
      uniform vec3 uAuroraD;
      uniform float uSpectralMode;
      uniform float uTier1;
      uniform float uTier2;
      uniform float uTier3;
      uniform float uAuroraBoost;
      uniform float uGalaxyWeight;

      varying vec3 vWorldDir;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);

        float n000 = hash31(i);
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

        return mix(
          mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
          mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.04 + vec3(1.9, 5.3, 2.7);
          a *= 0.5;
        }
        return v;
      }

      vec3 evalIcelandicCurtain(vec3 dir, float baseHeight, float archAmp, float freq, float timeSpeed, float seedOffset, vec3 rimCol, vec3 upperCol) {
        float y = dir.y;
        vec3 warpCoord = vec3(dir.x * freq + uTime * timeSpeed, seedOffset, dir.z * freq - uTime * timeSpeed * 0.8);
        float w = fbm3(warpCoord);
        float w2 = noise3(warpCoord * 2.1 + vec3(0.0, uTime * 0.04, 0.0));

        float curtainBottom = baseHeight + (w - 0.5) * archAmp + sin(dir.x * 2.4 + dir.z * 1.7 + seedOffset) * 0.045;
        float relY = y - curtainBottom;

        if (relY < -0.04 || relY > 0.58) return vec3(0.0);

        float lowerEdge = smoothstep(-0.025, 0.032, relY);
        float upwardFade = exp(-max(relY, 0.0) * 6.4) * smoothstep(0.55, 0.12, relY);
        float brightRim = exp(-pow((relY - 0.018) * 28.0, 2.0)) * 0.65;

        vec3 rayP = vec3(dir.x * 22.0 + w * 4.5 + uTime * timeSpeed * 3.0, relY * 1.4 - uTime * 0.05, dir.z * 22.0 + w2 * 3.2);
        float pillars = noise3(rayP) * 0.65 + noise3(rayP * 2.3 + vec3(3.1)) * 0.35;
        pillars = pow(clamp(pillars, 0.0, 1.0), 1.35);

        float arcBreak = smoothstep(0.24, 0.78, fbm3(vec3(dir.x * 1.6 + seedOffset, 0.5, dir.z * 1.6 - uTime * 0.015)));

        float density = lowerEdge * (upwardFade * (0.45 + pillars * 1.15) + brightRim * (0.55 + pillars * 0.65)) * arcBreak;
        vec3 col = mix(rimCol * 1.25, upperCol, smoothstep(0.0, 0.24, relY));
        return col * density;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float y = dir.y;

        // === TIER 0: Pure Obsidian Deep-Space Void ===
        float centerGlow = exp(-pow(y - 0.03, 2.0) * 5.2);
        vec3 col = mix(uSkyEdge, uSkyCenter * 0.72, centerGlow * 0.75);

        // === TIER 1 (Zero-G Drift): Subtle Nebula Mist & Twilight Depth ===
        if (uTier1 > 0.005) {
          float diag = dir.y * 0.82 - dir.x * 0.38;
          float nebBand = exp(-pow((diag - 0.14) * 3.4, 2.0));
          float nebNoise = fbm3(vec3(dir.x * 2.4 + uTime * 0.008, dir.y * 2.4, dir.z * 2.4));
          float nebMask = nebBand * smoothstep(0.28, 0.78, nebNoise) * smoothstep(-0.08, 0.15, y);

          float horizonTwilight = exp(-pow((y - 0.01) * 6.2, 2.0)) * 0.42;
          float backAura = pow(max(dot(dir, normalize(vec3(0.0, 0.08, -1.0))), 0.0), 4.0) * 0.38;

          vec3 tier1Glow = uSkyCenter * (horizonTwilight + backAura) * (1.0 - uGalaxyWeight * 0.45);
          vec3 nebTint = mix(mix(uSkyCenter, uAuroraB, 0.35), mix(uAuroraA, uAuroraB, 0.42), uSpectralMode);
          tier1Glow += nebTint * nebMask * 0.24;
          col += tier1Glow * uTier1;
        }

        // === TIER 2 (Reverse Rise): Primary Volumetric Aurora (Blue -> Emerald in Antigravity mode!) ===
        float auroraPrimaryStrength = clamp(uTier2 * 0.48 + uAuroraBoost * 0.24, 0.0, 0.70);
        if (auroraPrimaryStrength > 0.005 && y > -0.02) {
          float horizMix = 0.5 + 0.5 * sin(dir.x * 2.2 + uTime * 0.14);
          vec3 rim1 = mix(mix(uAuroraA, vec3(0.55, 0.96, 0.92), 0.28), mix(uAuroraA, uAuroraB, horizMix * 0.85), uSpectralMode);
          vec3 up1 = mix(uAuroraB, mix(uAuroraB, uAuroraA, horizMix * 0.65), uSpectralMode);
          vec3 curtain1 = evalIcelandicCurtain(dir, 0.21, 0.24, 1.85, 0.022, 1.7, rim1, up1);
          col += curtain1 * auroraPrimaryStrength;
        }

        // === TIER 3 (Zero-G Ascension / Easter Egg): Twin-Curtain Google-Spectral Aurora Cathedral ===
        float auroraGrandStrength = clamp(uTier3 * 0.42 + uAuroraBoost * 0.18, 0.0, 0.55);
        if (auroraGrandStrength > 0.005 && y > 0.02) {
          float sweep = 0.5 + 0.5 * cos(dir.x * 2.4 - uTime * 0.12);
          // Arching crown slightly softer dead-center so "Merry Christmas" reads with razor-sharp contrast!
          float centerPocket = 1.0 - 0.24 * exp(-dir.x * dir.x * 5.2) * exp(-pow((y - 0.34) * 5.0, 2.0));
          // Delicate warm gold & whisper-coral upper crown refracting softly above the blue-emerald ribbon!
          vec3 rim2 = mix(mix(uAuroraB, uAuroraC, 0.22), mix(uAuroraC, uAuroraD, sweep * 0.55) * 0.90, uSpectralMode);
          vec3 up2 = mix(mix(uAuroraA, uAuroraB, 0.65), mix(uAuroraA, uAuroraD, 0.44) * 0.84, uSpectralMode);
          vec3 curtain2 = evalIcelandicCurtain(dir, 0.37, 0.25, 2.25, -0.018, 5.4, rim2, up2) * centerPocket;
          float zenithGlow = smoothstep(0.08, 0.55, y) * smoothstep(0.90, 0.35, y) * 0.07;
          col += (curtain2 + mix(uAuroraA, uAuroraB, 0.5) * zenithGlow) * auroraGrandStrength;
        }

        float dither = (hash31(vec3(gl_FragCoord.xy, fract(uTime) * 60.0)) - 0.5) / 255.0;
        gl_FragColor = vec4(max(col + dither, vec3(0.0)), 1.0);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
