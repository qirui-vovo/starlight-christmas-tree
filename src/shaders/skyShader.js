import * as THREE from 'three';

/**
 * 4-Tier Progressive Painterly Winter Night Sky Dome
 *   - Level 0 (Clear): Pure obsidian velvet starlight void (zero nebula, zero aurora)
 *   - Level 1 (Light Snow): Delicate frosted deep-space nebula band + soft twilight horizon depth
 *   - Level 2 (Heavy Snow): Authentic Icelandic volumetric light-curtain aurora (bright lower rim streaming upward into shimmering vertical polar rays!)
 *   - Level 3 (Blizzard / Easter Egg): Grand twin-curtain polar aurora cathedral sweeping across the zenith
 */
export function createSkyDome(initialTheme) {
  const geometry = new THREE.SphereGeometry(90, 64, 40);

  const uniforms = {
    uTime: { value: 0 },
    uSkyCenter: { value: initialTheme.skyCenter.clone() },
    uSkyEdge: { value: initialTheme.skyEdge.clone() },
    uAuroraA: { value: initialTheme.auroraA.clone() },
    uAuroraB: { value: initialTheme.auroraB.clone() },
    uAccentGold: { value: initialTheme.garlandCore.clone() },
    uTier1: { value: 1.0 }, // 0 -> 1: subtle winter nebula & twilight depth (Light Snow+)
    uTier2: { value: 0.0 }, // 0 -> 1: primary Icelandic volumetric aurora curtain (Heavy Snow+)
    uTier3: { value: 0.0 }, // 0 -> 1: grand secondary aurora curtain & luminous polar cathedral (Blizzard / Easter Egg)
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
      uniform vec3 uAccentGold;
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

      /**
       * Evaluates an authentic Icelandic volumetric polar-light curtain:
       * - Sharp luminous lower rim that curves sinuously across the sky
       * - Streams UPWARD into tall, feathery vertical shimmering light-pillars fading into zenith!
       */
      vec3 evalIcelandicCurtain(vec3 dir, float baseHeight, float archAmp, float freq, float timeSpeed, float seedOffset, vec3 rimCol, vec3 upperCol) {
        float y = dir.y;
        // Seamless 3D sinuous path warp (zero atan seam!)
        vec3 warpCoord = vec3(dir.x * freq + uTime * timeSpeed, seedOffset, dir.z * freq - uTime * timeSpeed * 0.8);
        float w = fbm3(warpCoord);
        float w2 = noise3(warpCoord * 2.1 + vec3(0.0, uTime * 0.04, 0.0));

        // Curved horizontal ribbon elevation across the sky dome
        float curtainBottom = baseHeight + (w - 0.5) * archAmp + sin(dir.x * 2.4 + dir.z * 1.7 + seedOffset) * 0.045;
        float relY = y - curtainBottom;

        if (relY < -0.04 || relY > 0.58) return vec3(0.0);

        // Asymmetric vertical profile: crisp glowing lower edge + tall ethereal upward feather!
        float lowerEdge = smoothstep(-0.025, 0.032, relY);
        float upwardFade = exp(-max(relY, 0.0) * 6.4) * smoothstep(0.55, 0.12, relY);
        float brightRim = exp(-pow((relY - 0.018) * 28.0, 2.0)) * 0.65;

        // Fine vertical polar light-pillar striations streaming upward!
        vec3 rayP = vec3(dir.x * 22.0 + w * 4.5 + uTime * timeSpeed * 3.0, relY * 1.4 - uTime * 0.05, dir.z * 22.0 + w2 * 3.2);
        float pillars = noise3(rayP) * 0.65 + noise3(rayP * 2.3 + vec3(3.1)) * 0.35;
        pillars = pow(clamp(pillars, 0.0, 1.0), 1.35);

        // Gentle horizontal curtain wave breathing (breaks ribbon into natural sweeping arcs)
        float arcBreak = smoothstep(0.24, 0.78, fbm3(vec3(dir.x * 1.6 + seedOffset, 0.5, dir.z * 1.6 - uTime * 0.015)));

        float density = lowerEdge * (upwardFade * (0.45 + pillars * 1.15) + brightRim * (0.55 + pillars * 0.65)) * arcBreak;
        vec3 col = mix(rimCol * 1.25, upperCol, smoothstep(0.0, 0.24, relY));
        return col * density;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float y = dir.y;

        // === TIER 0 (Clear Night): Pure Obsidian Velvet Starlight Void ===
        float centerGlow = exp(-pow(y - 0.03, 2.0) * 5.2);
        vec3 col = mix(uSkyEdge, uSkyCenter * 0.72, centerGlow * 0.75);

        // === TIER 1 (Light Snow — Default): Frosted Cosmic Nebula Mist & Soft Winter Horizon Glow ===
        if (uTier1 > 0.005) {
          // Subtle diagonal starlight nebula cloud sweeping gracefully across deep midnight
          float diag = dir.y * 0.82 - dir.x * 0.38;
          float nebBand = exp(-pow((diag - 0.14) * 3.4, 2.0));
          float nebNoise = fbm3(vec3(dir.x * 2.4 + uTime * 0.008, dir.y * 2.4, dir.z * 2.4));
          float nebMask = nebBand * smoothstep(0.28, 0.78, nebNoise) * smoothstep(-0.08, 0.15, y);

          // Gentle winter moonlight twilight glow low behind the tree skirt
          float horizonTwilight = exp(-pow((y - 0.01) * 6.2, 2.0)) * 0.42;
          float backAura = pow(max(dot(dir, normalize(vec3(0.0, 0.08, -1.0))), 0.0), 4.0) * 0.38;

          vec3 tier1Glow = uSkyCenter * (horizonTwilight + backAura) * (1.0 - uGalaxyWeight * 0.45);
          tier1Glow += mix(uSkyCenter, uAuroraB, 0.35) * nebMask * 0.26;
          col += tier1Glow * uTier1;
        }

        // === TIER 2 (Heavy Snow): Authentic Primary Icelandic Volumetric Aurora Curtain ===
        float auroraPrimaryStrength = clamp(uTier2 * 0.46 + uAuroraBoost * 0.24, 0.0, 0.68);
        if (auroraPrimaryStrength > 0.005 && y > -0.02) {
          vec3 curtain1 = evalIcelandicCurtain(
            dir,
            0.22,   // sweeps gracefully behind the upper tree & star!
            0.24,
            1.85,
            0.022,
            1.7,
            mix(uAuroraA, vec3(0.55, 0.96, 0.92), 0.28),
            uAuroraB
          );
          col += curtain1 * auroraPrimaryStrength;
        }

        // === TIER 3 (Blizzard / Easter Egg): Grand Twin-Curtain Polar Aurora Cathedral ===
        float auroraGrandStrength = clamp(uTier3 * 0.42 + uAuroraBoost * 0.18, 0.0, 0.56);
        if (auroraGrandStrength > 0.005 && y > 0.02) {
          vec3 curtain2 = evalIcelandicCurtain(
            dir,
            0.34,   // sweeping high cathedral crown framing "Merry Christmas"!
            0.26,
            2.25,
            -0.018,
            5.4,
            mix(uAuroraB, uAccentGold, 0.22),
            mix(uAuroraA, uAuroraB, 0.65)
          );
          // Soft zenith polar atmosphere shimmer
          float zenithGlow = smoothstep(0.08, 0.55, y) * smoothstep(0.90, 0.35, y) * 0.08;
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
