import * as THREE from 'three';

/**
 * Antigravity Zero-G 4-State Diamond Stardust Shader:
 *   x: Living Calligraphy Name ("Antigravity" with Google 4-color prism shimmer wave & upward embers)
 *   y: Floating Zero-G Sculpted Diamond Tree + Spectral Google 4-Color Garlands & 4-Color Cut Jewels
 *   z: Full-Screen Sweeping Milky Way River
 *   w: Secret Zero-G Finale ("而我  为你失重" ascending out of weightless 4-color diamond dust!)
 */
export function createDiamondTreeMaterial(initialTheme, pixelRatio) {
  const uniforms = {
    uTime: { value: 0 },
    uWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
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
    uZeroG: { value: 0.25 },
    uSpectralMode: { value: initialTheme.spectralMode },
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
    uJewelD: { value: initialTheme.jewelD.clone() },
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
      uniform vec4 uWeights;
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
      uniform float uZeroG;
      uniform float uSpectralMode;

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
      uniform vec3 uJewelD;
      uniform float uWishPulse;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vStarKind;

      // Smooth 4-color Google / Antigravity luxury diamond prism sampler (Blue -> Red -> Gold -> Green)
      vec3 sampleGooglePrism(float t) {
        float x = fract(t) * 4.0;
        if (x < 1.0) return mix(uJewelA, uJewelC, smoothstep(0.24, 0.76, x));
        if (x < 2.0) return mix(uJewelC, uJewelB, smoothstep(0.24, 0.76, x - 1.0));
        if (x < 3.0) return mix(uJewelB, uJewelD, smoothstep(0.24, 0.76, x - 2.0));
        return mix(uJewelD, uJewelA, smoothstep(0.24, 0.76, x - 3.0));
      }

      vec3 computeLivingCalligraphy(vec3 rawPos, vec4 meta, float scaleFactor, float revealVal, out float outAlphaMult, out float outWriteSpark) {
        float kind = meta.x;
        float xNorm = meta.y;
        float seed = meta.w;

        vec3 p = vec3(
          rawPos.x * scaleFactor,
          (rawPos.y - 0.55) * scaleFactor + 0.55,
          rawPos.z * scaleFactor
        );

        // Weightless zero-G silk-ribbon float
        p.y += sin(p.x * 0.72 - uTime * 1.25) * 0.072;
        p.z += cos(p.x * 0.58 - uTime * 1.05 + p.y * 0.4) * 0.16;
        p.x += sin(uTime * 1.35 + seed * 18.0) * 0.014;
        p.y += cos(uTime * 1.15 + seed * 14.0) * 0.014;

        // Anti-gravity embers lifting steadily upward off calligraphy strokes!
        float emberAlpha = 1.0;
        if (kind > 0.25 && kind < 0.75) {
          float life = fract(seed + uTime * (0.16 + fract(seed * 7.3) * 0.12));
          float lift = life * (0.58 + fract(seed * 5.1) * 0.72);
          float driftX = sin(life * 4.8 + seed * 12.0) * 0.16;
          float driftZ = cos(life * 4.1 + seed * 9.0) * 0.20;
          p += vec3(driftX, lift, driftZ);
          emberAlpha = sin(life * 3.14159265) * 0.82;
        }

        // Left-to-right rising anti-gravity write-in (particles float UP into place!)
        float writeFront = revealVal * 1.26 - 0.10;
        float writeProg = smoothstep(xNorm - 0.16, xNorm + 0.06, writeFront);
        float invWrite = 1.0 - writeProg;
        p += vec3(
          ((seed - 0.5) * 0.50 - 0.40) * invWrite,
          -(0.48 + fract(seed * 9.7) * 0.55) * invWrite,
          (fract(seed * 13.1) - 0.5) * 0.85 * invWrite
        );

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

        // Tree floats subtly in Anti-Gravity!
        vec3 treePos = position;
        float levitateY = uZeroG * 0.22 + sin(uTime * 1.05) * (0.042 + uZeroG * 0.068);
        treePos.y += levitateY;
        // Subtle weightless upward breath along outer pine tips when full Zero-G engages!
        treePos.y += uZeroG * smoothstep(0.35, 0.95, clamp(role / 0.85, 0.0, 1.0)) * (0.075 + 0.045 * sin(uTime * 1.6 + phase * 6.283));

        vec3 basePos = livingNamePos * wName + treePos * wTree + aGalaxyPos * wGal + livingFinPos * wFin;

        // Rising anti-gravity vortex spiral during stage morphs
        float particlePhase = fract(phase * 3.17);
        float swirlAngle = uSwirl * (2.35 + particlePhase * 1.75);
        float cs = cos(swirlAngle);
        float sn = sin(swirlAngle);
        vec2 rotXZ = mat2(cs, -sn, sn, cs) * basePos.xz;
        vec3 pos = vec3(rotXZ.x, basePos.y + uSwirl * (0.35 + (particlePhase - 0.35) * 1.05), rotXZ.y);

        // Gentle zero-gravity drift in tree mode
        pos.x += sin(uTime * 0.85 + phase * 6.283 + pos.y * 0.7) * (0.012 + uZeroG * 0.010) * wTree;
        pos.z += cos(uTime * 0.75 + phase * 5.2 + pos.y * 0.7) * (0.012 + uZeroG * 0.010) * wTree;

        // Cosmic Milky Way drift
        float drift = uTime * 0.028 * wGal;
        float dc = cos(drift);
        float ds = sin(drift);
        pos.xz = mat2(dc, -ds, ds, dc) * pos.xz;

        // Interactive Fingertip / Cursor 3D Ripple Physics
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
          treeCol = mix(uTreeDeep, uTreeMid, smoothstep(0.0, 0.55, shade));
          treeCol = mix(treeCol, uTreeFrost, smoothstep(0.58, 0.96, shade));
          treeCol = mix(treeCol, uTreeFrost, uBlizzardGlow * smoothstep(0.62, 0.96, shade) * 0.30);

          // Delicate luxury prism glints on outer pine tips (rich saturated Google 4-color refraction!)
          float tipKiss = step(0.80, fract(phase * 17.3)) * smoothstep(0.45, 0.92, shade);
          vec3 prismTip = mix(uTreeGold, sampleGooglePrism(hNorm * 1.85 + phase * 0.55 - uTime * 0.06), uSpectralMode * 0.92);
          treeCol = mix(treeCol, prismTip, tipKiss * 0.92);

          vec3 galCol = mix(uTreeMid, uTreeFrost, fract(phase * 5.7));
          vec3 galAccent = mix(uTreeGold, sampleGooglePrism(phase * 4.0 + uTime * 0.04), uSpectralMode);
          galCol = mix(galCol, galAccent, step(0.66, fract(phase * 23.1)) * 0.95);
          treeCol = mix(treeCol, galCol, wGal * 0.78);

          float frontness = smoothstep(-2.4, 2.2, pos.z);
          float lum = mix(0.46, 1.18, mix(frontness, 0.86, wGal));
          lum *= mix(0.70, 1.32, spark) * (1.0 + uMusicPulse * 0.14);
          treeCol *= lum;

          treePtSize = mix(18.5, 32.0, shade * 0.55 + spark * 0.45) * sizeScale;
          treePtSize *= mix(1.0, 0.96, wGal);
          treeAlpha = mix(0.38, 0.86, shade * 0.58 + spark * 0.42) * mix(1.0, 0.92, wGal);
        } else if (role < 1.5) {
          // Twin Helical Garlands: Champagne Gold OR Saturated Google 4-Color Refracted Prism Ribbon!
          // Carefully calibrated luminance so AdditiveBlending + ACES keeps Blue/Red/Gold/Green vivid, never washed white!
          float flow = 0.50 + 0.50 * sin(hNorm * 22.0 - uTime * 2.1 + phase * 6.283);
          vec3 classicGarland = mix(uGarlandGold, uGarlandCore, pow(flow, 2.2)) * mix(0.88, 1.32, flow * (0.65 + 0.35 * spark));
          vec3 prismHue = sampleGooglePrism(hNorm * 2.15 - uTime * 0.11 + phase * 0.08);
          vec3 spectralGarland = prismHue * mix(0.96, 1.42, flow * (0.60 + 0.40 * spark)) + vec3(0.07) * pow(flow, 3.0);
          treeCol = mix(classicGarland, spectralGarland, uSpectralMode);
          treeCol *= (1.0 + uMusicPulse * 0.24);
          treePtSize = mix(26.0, 44.0, flow) * (1.0 + uMusicPulse * 0.14) * sizeScale;
          treeAlpha = mix(0.46, 0.84, flow);
        } else {
          // 4-Color Faceted Jewel Stars (Google Blue / Gold / Coral Red / Emerald Green in Antigravity mode!)
          float jPick = fract(phase * 13.7);
          vec3 jCol;
          if (uSpectralMode > 0.5) {
            if (jPick < 0.26) jCol = uJewelA;       // Google Blue
            else if (jPick < 0.51) jCol = uJewelB;  // Google Gold
            else if (jPick < 0.76) jCol = uJewelC;  // Google Coral Red
            else jCol = uJewelD;                    // Google Emerald Green
          } else {
            jCol = jPick < 0.52 ? uJewelB : (jPick < 0.82 ? uJewelA : uJewelC);
          }
          float pulse = 0.52 + 0.48 * sin(uTime * (1.8 + fract(phase * 6.1) * 2.2) + phase * 31.0);
          treeCol = jCol * mix(1.08, 1.56, pulse) * (1.0 + uMusicPulse * 0.22);
          treePtSize = mix(78.0, 134.0, pulse) * (1.0 + uMusicPulse * 0.12) * sizeScale * mix(1.0, 0.70, wGal);
          treeAlpha = mix(0.80, 1.0, pulse);
          treeStarKind = 1.0;
        }

        // --- Opening "Antigravity" Living Calligraphy (Liquid Diamond Silver + Vivid Google 4-Color Prism Sweep!) ---
        float nKind = aNameMeta.x;
        float nXNorm = aNameMeta.y;
        float nTipStar = aNameMeta.z;
        float nSeed = aNameMeta.w;

        float shimmerPos = fract(uTime * 0.26) * 1.7 - 0.35;
        float shimmerN = exp(-pow((nXNorm - shimmerPos) * 5.2, 2.0));
        vec3 prismWave = mix(uNameAccent, sampleGooglePrism(nXNorm * 1.15 - uTime * 0.12), uSpectralMode);

        // Diamond-silver stroke body with unmistakable Google 4-color spectral dispersion along edges, wave & rising embers!
        vec3 baseNameCol = mix(uNamePrimary * 0.92, prismWave, 0.22 + step(0.58, fract(nSeed * 19.7)) * 0.48 + shimmerN * 0.62);
        if (nKind > 0.25 && nKind < 0.75) {
          baseNameCol = mix(uNamePrimary * 0.85, prismWave, 0.88);
        }
        vec3 nameCol = baseNameCol * (0.94 + 0.46 * spark + shimmerN * 0.52) + prismWave * nameWriteSpark * 1.05;

        float namePtSize = mix(22.0, 35.0, spark * 0.6 + shimmerN * 0.4) * sizeScale;
        float nameAlpha = mix(0.74, 0.98, spark * 0.6 + shimmerN * 0.4) * nameAlphaMult;
        float nameStarKind = 0.0;
        if (nTipStar > 0.5) {
          float tipPulse = pow(0.5 + 0.5 * sin(uTime * (2.2 + nSeed * 2.4) + nSeed * 28.0), 2.2);
          nameCol = prismWave * (1.10 + tipPulse * 0.55);
          namePtSize = mix(52.0, 96.0, tipPulse) * (0.78 + nSeed * 0.45);
          nameAlpha = mix(0.52, 1.0, tipPulse) * nameAlphaMult;
          nameStarKind = 1.0;
        } else if (nKind < 0.25) {
          namePtSize = mix(14.0, 24.0, spark) * sizeScale;
          nameAlpha = mix(0.16, 0.44, spark) * smoothstep(0.0, 0.55, uReveal);
        }

        // --- Secret Zero-G Finale ("而我  为你失重") Appearance ---
        float fKind = aFinaleMeta.x;
        float fXNorm = aFinaleMeta.y;
        float fTipStar = aFinaleMeta.z;
        float fSeed = aFinaleMeta.w;

        float shimmerF = exp(-pow((fXNorm - shimmerPos) * 4.8, 2.0));
        vec3 finalePrism = mix(uGarlandGold, sampleGooglePrism(fXNorm * 1.25 - uTime * 0.14), uSpectralMode);
        // Warm luminous diamond-silver core refracting vividly into Google 4-color prism glow along sweep & ascending embers!
        vec3 baseFinCol = mix(uNamePrimary * 0.90, finalePrism, 0.30 + step(0.52, fract(fSeed * 17.3)) * 0.56 + shimmerF * 0.68);
        if (fKind > 0.25 && fKind < 0.75) {
          baseFinCol = mix(uNamePrimary * 0.80, finalePrism, 0.94);
        }
        vec3 finCol = baseFinCol * (0.98 + 0.46 * spark + shimmerF * 0.56) + finalePrism * finWriteSpark * 1.12;

        float finPtSize = mix(22.0, 36.0, spark * 0.6 + shimmerF * 0.4) * sizeScale;
        float finAlpha = mix(0.76, 1.0, spark * 0.6 + shimmerF * 0.4) * finAlphaMult;
        float finStarKind = 0.0;
        if (fTipStar > 0.5) {
          float tp = pow(0.5 + 0.5 * sin(uTime * (2.4 + fSeed * 2.6) + fSeed * 29.0), 2.0);
          finCol = finalePrism * (1.12 + tp * 0.58);
          finPtSize = mix(54.0, 102.0, tp) * (0.78 + fSeed * 0.45);
          finAlpha = mix(0.54, 1.0, tp) * finAlphaMult;
          finStarKind = 1.0;
        } else if (fKind < 0.25) {
          finPtSize = mix(14.0, 24.0, spark) * sizeScale;
          finAlpha = mix(0.18, 0.46, spark);
        }

        // Combine all 4 sculpted states cleanly
        float wTreeGal = wTree + wGal;
        vec3 finalCol = treeCol * wTreeGal + nameCol * wName + finCol * wFin;
        float finalSize = treePtSize * wTreeGal + namePtSize * wName + finPtSize * wFin;
        float finalAlpha = treeAlpha * wTreeGal + nameAlpha * wName + finAlpha * wFin;
        float finalStarKind = treeStarKind * wTreeGal + nameStarKind * wName + finStarKind * wFin;

        finalAlpha *= mix(1.0, 0.34, uCeremonyDim * wTreeGal);

        if (rippleGlow > 0.005) {
          vec3 ripCol = mix(mix(uGarlandCore, uTreeFrost, 0.4), sampleGooglePrism(uTime * 0.4 + phase), uSpectralMode * 0.65);
          finalCol += ripCol * rippleGlow * 1.05;
          finalSize *= (1.0 + rippleGlow * 0.48);
        }

        if (uWishPulse > 0.001) {
          // Anti-gravity wish wave surges UPWARD from base to star!
          float wavePos = 1.0 - uWishPulse;
          float waveBand = exp(-pow(hNorm - wavePos * 1.15, 2.0) * 18.0);
          vec3 wishCol = mix(uGarlandCore, sampleGooglePrism(hNorm + uTime * 0.3), uSpectralMode * 0.65);
          finalCol += wishCol * waveBand * uWishPulse * 1.35;
          finalSize *= (1.0 + waveBand * uWishPulse * 0.38);
        }

        gl_PointSize = clamp(finalSize * uPixelRatio * distScale, 1.35, (finalStarKind > 0.5 ? 28.0 : 7.2) * uPixelRatio);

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
          // Real optical jewel glint: pure pinpoint diamond heart + richly saturated 4-point colored diffraction rays!
          float pinhole = smoothstep(0.11, 0.0, dist);
          float core = smoothstep(0.22, 0.0, dist) * 0.95 + exp(-dist * 10.0) * 0.50;
          float rayH = exp(-abs(uv.y) * 32.0) * exp(-abs(uv.x) * 4.2) * 0.95;
          float rayV = exp(-abs(uv.x) * 32.0) * exp(-abs(uv.y) * 4.2) * 0.95;
          shape = clamp(core + rayH + rayV, 0.0, 1.0) * edgeMask;
          vec3 jewelCol = mix(vColor, vec3(1.0), pinhole * 0.68);
          gl_FragColor = vec4(jewelCol, shape * vAlpha);
        } else {
          float core = smoothstep(0.44, 0.06, dist);
          float hotCenter = smoothstep(0.22, 0.0, dist) * 0.30;
          shape = clamp(core + hotCenter, 0.0, 1.0) * edgeMask;
          gl_FragColor = vec4(vColor, shape * vAlpha);
        }

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { material, uniforms };
}
