import * as THREE from 'three';

/**
 * Luxury 4-State Diamond Stardust Shader:
 *   x: Living Calligraphy Name (default "初雪星河" or custom)
 *   y: 3D Sculpted Diamond Christmas Tree + 18K Champagne Gold Garlands
 *   z: Full-Screen Sweeping Milky Way River
 *   w: Secret Easter Egg 3D Golden Stardust Finale ("还有  好久不见" or custom)
 *
 * Includes:
 *   - Fingertip / cursor 3D ripple displacement & stardust illumination (uPointerWorld, uPointerPower)
 *   - Subtle music-reactive breathing shimmer (uMusicPulse)
 *   - Blizzard frost glow boost (uBlizzardGlow)
 *   - Dreamy dim overlay during the interactive 3-star reveal ceremony (uCeremonyDim)
 */
export function createDiamondTreeMaterial(initialTheme, pixelRatio) {
  const uniforms = {
    uTime: { value: 0 },
    uWeights: { value: new THREE.Vector4(1, 0, 0, 0) }, // x: Name, y: Tree, z: Milky Way, w: Finale
    uSwirl: { value: 0 },
    uReveal: { value: 0 },
    uFinaleReveal: { value: 1 },
    uNameScale: { value: 1.0 },
    uFinaleScale: { value: 1.0 },
    uPixelRatio: { value: pixelRatio },
    uPointerWorld: { value: new THREE.Vector3(0, -99, 0) },
    uPointerPower: { value: 0 },
    uMusicPulse: { value: 0 },
    uBlizzardGlow: { value: 0 },
    uCeremonyDim: { value: 0 },
    uTreeDeep: { value: initialTheme.treeDeep.clone() },
    uTreeMid: { value: initialTheme.treeMid.clone() },
    uTreeFrost: { value: initialTheme.treeFrost.clone() },
    uTreeGold: { value: initialTheme.treeGold.clone() },
    uNamePrimary: { value: initialTheme.namePrimary.clone() },
    uNameAccent: { value: initialTheme.nameAccent.clone() },
    uGarlandCore: { value: initialTheme.garlandCore.clone() },
    uGarlandGold: { value: initialTheme.garlandGold.clone() },
    uJewelA: { value: initialTheme.jewelA.clone() },
    uJewelB: { value: initialTheme.jewelB.clone() },
    uJewelC: { value: initialTheme.jewelC.clone() },
    uWishPulse: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aGalaxyPos;
      attribute vec3 aNamePos;
      attribute vec4 aNameMeta;
      attribute vec3 aFinalePos;
      attribute vec4 aFinaleMeta;
      attribute vec4 aParams;

      uniform float uTime;
      uniform vec4 uWeights; // x: Name, y: Tree, z: Milky Way, w: Finale
      uniform float uSwirl;
      uniform float uReveal;
      uniform float uFinaleReveal;
      uniform float uNameScale;
      uniform float uFinaleScale;
      uniform float uPixelRatio;
      uniform vec3 uPointerWorld;
      uniform float uPointerPower;
      uniform float uMusicPulse;
      uniform float uBlizzardGlow;
      uniform float uCeremonyDim;

      uniform vec3 uTreeDeep;
      uniform vec3 uTreeMid;
      uniform vec3 uTreeFrost;
      uniform vec3 uTreeGold;
      uniform vec3 uNamePrimary;
      uniform vec3 uNameAccent;
      uniform vec3 uGarlandCore;
      uniform vec3 uGarlandGold;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform float uWishPulse;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vStarKind;

      vec3 computeLivingCalligraphy(vec3 rawPos, vec4 meta, float scaleFactor, float revealVal, out float outAlphaMult, out float outWriteSpark) {
        float kind = meta.x;
        float xNorm = meta.y;
        float seed = meta.w;

        vec3 p = vec3(
          rawPos.x * scaleFactor,
          (rawPos.y - 0.55) * scaleFactor + 0.55,
          rawPos.z * scaleFactor
        );

        // Weightless 3D silk-ribbon float
        p.y += sin(p.x * 0.72 - uTime * 1.25) * 0.068;
        p.z += cos(p.x * 0.58 - uTime * 1.05 + p.y * 0.4) * 0.16;
        p.x += sin(uTime * 1.35 + seed * 18.0) * 0.014;
        p.y += cos(uTime * 1.15 + seed * 14.0) * 0.014;

        // Wispy stardust embers lifting lazily off brush edges
        float emberAlpha = 1.0;
        if (kind > 0.25 && kind < 0.75) {
          float life = fract(seed + uTime * (0.14 + fract(seed * 7.3) * 0.10));
          float lift = life * (0.42 + fract(seed * 5.1) * 0.55);
          float driftX = sin(life * 5.2 + seed * 12.0) * 0.18 + life * 0.28;
          float driftZ = cos(life * 4.1 + seed * 9.0) * 0.22;
          p += vec3(driftX, lift, driftZ);
          emberAlpha = sin(life * 3.14159265) * 0.76;
        }

        // Left-to-right flowing starlight calligraphy write-in
        float writeFront = revealVal * 1.26 - 0.10;
        float writeProg = smoothstep(xNorm - 0.16, xNorm + 0.06, writeFront);
        float invWrite = 1.0 - writeProg;
        p += vec3(
          (seed - 0.5) * 0.55 - invWrite * 0.45,
          invWrite * (0.38 + (fract(seed * 9.7) - 0.5) * 0.45),
          invWrite * (fract(seed * 13.1) - 0.5) * 0.9
        ) * invWrite;

        outWriteSpark = exp(-pow((xNorm - writeFront) * 9.5, 2.0)) * step(revealVal, 0.99);
        outAlphaMult = writeProg * emberAlpha;
        return p;
      }

      void main() {
        float role = aParams.x;
        float sizeScale = aParams.y;
        float phase = aParams.z;
        float hNorm = aParams.w;

        float wName = uWeights.x;
        float wTree = uWeights.y;
        float wGal = uWeights.z;
        float wFin = uWeights.w;

        float nameAlphaMult, nameWriteSpark;
        vec3 livingNamePos = computeLivingCalligraphy(aNamePos, aNameMeta, uNameScale, uReveal, nameAlphaMult, nameWriteSpark);

        float finAlphaMult, finWriteSpark;
        vec3 livingFinPos = computeLivingCalligraphy(aFinalePos, aFinaleMeta, uFinaleScale, uFinaleReveal, finAlphaMult, finWriteSpark);

        // Blend seamlessly across all 4 sculpted 3D states
        vec3 basePos = livingNamePos * wName + position * wTree + aGalaxyPos * wGal + livingFinPos * wFin;

        // Poetic vortex spiral during transitions
        float particlePhase = fract(phase * 3.17);
        float swirlAngle = uSwirl * (2.25 + particlePhase * 1.65);
        float cs = cos(swirlAngle);
        float sn = sin(swirlAngle);
        vec2 rotXZ = mat2(cs, -sn, sn, cs) * basePos.xz;
        vec3 pos = vec3(rotXZ.x, basePos.y + uSwirl * (particlePhase - 0.5) * 0.95, rotXZ.y);

        // Subtle wintry tree breeze
        pos.x += sin(uTime * 0.85 + phase * 6.283 + pos.y * 0.7) * 0.012 * wTree;
        pos.z += cos(uTime * 0.75 + phase * 5.2 + pos.y * 0.7) * 0.012 * wTree;

        // Slow majestic cosmic drift in Milky Way mode
        float drift = uTime * 0.028 * wGal;
        float dc = cos(drift);
        float ds = sin(drift);
        pos.xz = mat2(dc, -ds, ds, dc) * pos.xz;

        // --- Interactive Fingertip / Cursor Particle Ripple Physics! ---
        float rippleGlow = 0.0;
        if (uPointerPower > 0.005) {
          vec3 toPart = pos - uPointerWorld;
          float d = length(toPart);
          float radius = 1.65;
          if (d < radius && d > 0.001) {
            float falloff = pow(1.0 - d / radius, 2.0);
            float waveRip = sin(d * 6.5 - uTime * 9.0) * 0.35 + 0.65;
            vec3 pushDir = normalize(toPart);
            pos += pushDir * falloff * waveRip * 0.42 * uPointerPower;
            rippleGlow = falloff * uPointerPower;
          }
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float distScale = 1.0 / max(-mvPosition.z, 1.4);

        // Individual twinkling rhythm
        float speed = 1.6 + fract(phase * 11.3) * 3.0;
        float wave = 0.5 + 0.5 * sin(uTime * speed + phase * 42.0);
        float spark = pow(wave, 2.8);

        // --- Tree / Milky Way Appearance ---
        vec3 treeCol;
        float treeAlpha;
        float treePtSize;
        float treeStarKind = 0.0;

        if (role < 0.95) {
          float shade = clamp(role / 0.85, 0.0, 1.0);
          treeCol = mix(uTreeDeep, uTreeMid, smoothstep(0.0, 0.52, shade));
          treeCol = mix(treeCol, uTreeFrost, smoothstep(0.52, 0.95, shade));

          // Slight frost-tip gleam during Level 3 Blizzard
          treeCol = mix(treeCol, uTreeFrost, uBlizzardGlow * smoothstep(0.58, 0.95, shade) * 0.35);

          float warmKiss = step(0.84, fract(phase * 17.3)) * smoothstep(0.42, 0.92, shade);
          treeCol = mix(treeCol, uTreeGold, warmKiss * 0.88);

          vec3 galCol = mix(uTreeMid, uTreeFrost, fract(phase * 5.7));
          galCol = mix(galCol, uTreeGold, step(0.76, fract(phase * 23.1)) * 0.92);
          treeCol = mix(treeCol, galCol, wGal * 0.72);

          float frontness = smoothstep(-2.4, 2.2, pos.z);
          float lum = mix(0.55, 1.35, mix(frontness, 0.88, wGal));
          lum *= mix(0.72, 1.45, spark) * (1.0 + uMusicPulse * 0.14);
          treeCol *= lum;

          treePtSize = mix(19.0, 34.0, shade * 0.55 + spark * 0.45) * sizeScale;
          treePtSize *= mix(1.0, 0.95, wGal);
          treeAlpha = mix(0.42, 0.94, shade * 0.58 + spark * 0.42) * mix(1.0, 0.92, wGal);
        } else if (role < 1.5) {
          // 18K Champagne-Gold Garlands gently breathing with music!
          float flow = 0.50 + 0.50 * sin(hNorm * 24.0 - uTime * 2.2 + phase * 6.283);
          treeCol = mix(uGarlandGold, uGarlandCore, pow(flow, 2.2)) * mix(0.88, 1.32, flow * (0.65 + 0.35 * spark));
          treeCol *= (1.0 + uMusicPulse * 0.30);
          treePtSize = mix(22.0, 38.0, flow) * (1.0 + uMusicPulse * 0.15) * sizeScale;
          treeAlpha = mix(0.46, 0.84, flow);
        } else {
          float jPick = fract(phase * 13.7);
          vec3 jCol = jPick < 0.52 ? uJewelB : (jPick < 0.82 ? uJewelA : uJewelC);
          float pulse = 0.52 + 0.48 * sin(uTime * (1.8 + fract(phase * 6.1) * 2.2) + phase * 31.0);
          treeCol = mix(jCol, vec3(1.0), 0.14 * pulse) * mix(1.0, 1.55, pulse) * (1.0 + uMusicPulse * 0.24);
          treePtSize = mix(60.0, 102.0, pulse) * (1.0 + uMusicPulse * 0.12) * sizeScale * mix(1.0, 0.65, wGal);
          treeAlpha = mix(0.68, 0.96, pulse);
          treeStarKind = 1.0;
        }

        // --- Opening Name Calligraphy Appearance ---
        float nKind = aNameMeta.x;
        float nXNorm = aNameMeta.y;
        float nTipStar = aNameMeta.z;
        float nSeed = aNameMeta.w;

        float shimmerPos = fract(uTime * 0.28) * 1.7 - 0.35;
        float shimmerN = exp(-pow((nXNorm - shimmerPos) * 6.5, 2.0));
        vec3 baseNameCol = mix(uTreeMid, uNamePrimary, 0.65 + 0.35 * spark);
        baseNameCol = mix(baseNameCol, uNameAccent, step(0.76, fract(nSeed * 19.7)) * 0.72 + shimmerN * 0.55);
        if (nKind > 0.25 && nKind < 0.75) {
          baseNameCol = mix(uTreeMid, uNameAccent, step(0.55, fract(nSeed * 11.1)) * 0.78);
        }
        vec3 nameCol = baseNameCol * (0.78 + 0.55 * spark + shimmerN * 0.55) + uGarlandCore * nameWriteSpark * 0.95;

        float namePtSize = mix(17.0, 29.0, spark * 0.6 + shimmerN * 0.4) * sizeScale;
        float nameAlpha = mix(0.55, 0.96, spark * 0.6 + shimmerN * 0.4) * nameAlphaMult;
        float nameStarKind = 0.0;
        if (nTipStar > 0.5) {
          float tipPulse = pow(0.5 + 0.5 * sin(uTime * (2.2 + nSeed * 2.4) + nSeed * 28.0), 2.2);
          nameCol = mix(uNameAccent, vec3(1.0), 0.45) * (1.05 + tipPulse * 0.75);
          namePtSize = mix(42.0, 82.0, tipPulse) * (0.75 + nSeed * 0.45);
          nameAlpha = mix(0.35, 0.95, tipPulse) * nameAlphaMult;
          nameStarKind = 1.0;
        } else if (nKind < 0.25) {
          namePtSize = mix(13.0, 22.0, spark) * sizeScale;
          nameAlpha = mix(0.14, 0.42, spark) * smoothstep(0.0, 0.55, uReveal);
        }

        // --- Secret Easter Egg 3D Golden Stardust Finale ("还有  好久不见") Appearance ---
        float fKind = aFinaleMeta.x;
        float fXNorm = aFinaleMeta.y;
        float fTipStar = aFinaleMeta.z;
        float fSeed = aFinaleMeta.w;

        float shimmerF = exp(-pow((fXNorm - shimmerPos) * 5.8, 2.0));
        // Warm luminous champagne-gold & pure frost-diamond palette for emotional climax!
        vec3 baseFinCol = mix(uGarlandGold, uGarlandCore, 0.55 + 0.45 * spark);
        baseFinCol = mix(baseFinCol, uNamePrimary, step(0.72, fract(fSeed * 17.3)) * 0.75 + shimmerF * 0.45);
        vec3 finCol = baseFinCol * (0.85 + 0.52 * spark + shimmerF * 0.55) + vec3(1.0, 0.96, 0.85) * finWriteSpark * 1.1;

        float finPtSize = mix(17.0, 30.0, spark * 0.6 + shimmerF * 0.4) * sizeScale;
        float finAlpha = mix(0.58, 0.98, spark * 0.6 + shimmerF * 0.4) * finAlphaMult;
        float finStarKind = 0.0;
        if (fTipStar > 0.5) {
          float tp = pow(0.5 + 0.5 * sin(uTime * (2.4 + fSeed * 2.6) + fSeed * 29.0), 2.0);
          finCol = mix(uGarlandCore, vec3(1.0), 0.5) * (1.15 + tp * 0.8);
          finPtSize = mix(46.0, 88.0, tp) * (0.75 + fSeed * 0.45);
          finAlpha = mix(0.40, 0.98, tp) * finAlphaMult;
          finStarKind = 1.0;
        } else if (fKind < 0.25) {
          finPtSize = mix(13.0, 22.0, spark) * sizeScale;
          finAlpha = mix(0.16, 0.44, spark);
        }

        // Combine all 4 states cleanly via weights!
        float wTreeGal = wTree + wGal;
        vec3 finalCol = treeCol * wTreeGal + nameCol * wName + finCol * wFin;
        float finalSize = treePtSize * wTreeGal + namePtSize * wName + finPtSize * wFin;
        float finalAlpha = treeAlpha * wTreeGal + nameAlpha * wName + finAlpha * wFin;
        float finalStarKind = treeStarKind * wTreeGal + nameStarKind * wName + finStarKind * wFin;

        // Softly dim background tree while the interactive 3-star reveal overlay is open
        finalAlpha *= mix(1.0, 0.34, uCeremonyDim * wTreeGal);

        // Fingertip ripple shimmer highlight!
        if (rippleGlow > 0.005) {
          finalCol += mix(uGarlandCore, uTreeFrost, 0.4) * rippleGlow * 0.95;
          finalSize *= (1.0 + rippleGlow * 0.45);
        }

        // Cascading golden starlight wave down tree on Top Star wish
        if (uWishPulse > 0.001) {
          float wavePos = 1.0 - uWishPulse;
          float waveBand = exp(-pow((1.0 - hNorm) - wavePos * 1.15, 2.0) * 18.0);
          finalCol += uGarlandCore * waveBand * uWishPulse * 1.25;
          finalSize *= (1.0 + waveBand * uWishPulse * 0.35);
        }

        gl_PointSize = clamp(finalSize * uPixelRatio * distScale, 1.35, (finalStarKind > 0.5 ? 24.0 : 6.8) * uPixelRatio);

        vColor = finalCol;
        vAlpha = finalAlpha;
        vStarKind = finalStarKind;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      varying float vStarKind;

      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.49, 0.10, dist);
        float shape;

        if (vStarKind > 0.5) {
          float core = smoothstep(0.20, 0.0, dist) * 1.1 + exp(-dist * 10.0) * 0.55;
          float rayH = exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 4.8) * 0.90;
          float rayV = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 4.8) * 0.90;
          shape = clamp(core + rayH + rayV, 0.0, 1.0) * edgeMask;
        } else {
          float core = smoothstep(0.44, 0.06, dist);
          float hotCenter = smoothstep(0.22, 0.0, dist) * 0.35;
          shape = clamp(core + hotCenter, 0.0, 1.0) * edgeMask;
        }

        gl_FragColor = vec4(vColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { material, uniforms };
}
