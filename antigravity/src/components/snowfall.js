import * as THREE from 'three';

/**
 * Antigravity Zero-G 4-Level Snowfall & Ascending Helical Prism Vortex
 *   Level 0: Clear Starry Night (zero snow)
 *   Level 1: Weightless Drift (super-gentle floating snow)
 *   Level 2: Anti-Gravity Awakening (snow smoothly pauses in mid-air and REVERSES UPWARD toward the aurora!)
 *   Level 3 / Easter Egg: Full Zero-G Ascension (ascending blizzard + rising bokeh crystals + helical upward stardust stream!)
 */
export function createSnowfallSystem(initialTheme, bottomY, isMobile, pixelRatio) {
  const group = new THREE.Group();

  const tier1Count = isMobile ? 950 : 1550;
  const tier2Count = isMobile ? 950 : 1550;
  const tier3Count = isMobile ? 1150 : 1950;
  const totalCount = tier1Count + tier2Count + tier3Count;

  const positions = new Float32Array(totalCount * 3);
  const params = new Float32Array(totalCount * 4); // [speed, size, phase, layer]
  const tierAttr = new Float32Array(totalCount);

  for (let i = 0; i < totalCount; i++) {
    let tier = 1.0;
    if (i >= tier1Count + tier2Count) tier = 3.0;
    else if (i >= tier1Count) tier = 2.0;
    tierAttr[i] = tier;

    const rBand = Math.random();
    let layer, x, y, z, speed, size;
    y = Math.random() * 17.0 - 6.5;

    if (tier === 3.0) {
      if (rBand < 0.42) {
        layer = 0.0;
        x = (Math.random() - 0.5) * 24.0;
        z = (Math.random() - 0.5) * 18.0;
        speed = 0.95 + Math.random() * 0.70;
        size = 24.0 + Math.random() * 16.0;
      } else if (rBand < 0.80) {
        layer = 0.65;
        x = (Math.random() - 0.5) * 20.0;
        z = (Math.random() - 0.5) * 14.0;
        speed = 1.15 + Math.random() * 0.80;
        size = 52.0 + Math.random() * 34.0;
      } else {
        layer = 1.0;
        x = (Math.random() - 0.5) * 16.0;
        z = 4.2 + Math.random() * 6.2;
        speed = 1.35 + Math.random() * 0.85;
        size = 92.0 + Math.random() * 52.0;
      }
    } else if (rBand < 0.44) {
      layer = 0.0;
      const angle = Math.random() * Math.PI * 2;
      const rad = 5.5 + Math.random() * 13.5;
      x = Math.cos(angle) * rad;
      z = Math.sin(angle) * rad;
      speed = 0.36 + Math.random() * 0.30;
      size = 18.0 + Math.random() * 14.0;
    } else if (rBand < 0.82) {
      layer = 0.6;
      const angle = Math.random() * Math.PI * 2;
      const rad = 2.0 + Math.random() * 7.8;
      x = Math.cos(angle) * rad;
      z = Math.sin(angle) * rad;
      speed = 0.48 + Math.random() * 0.38;
      size = 44.0 + Math.random() * 28.0;
    } else {
      layer = 1.0;
      x = (Math.random() - 0.5) * 14.5;
      z = 3.0 + Math.random() * 5.8;
      speed = 0.58 + Math.random() * 0.40;
      size = 66.0 + Math.random() * 34.0;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    params[i * 4] = speed;
    params[i * 4 + 1] = size;
    params[i * 4 + 2] = Math.random();
    params[i * 4 + 3] = layer;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  snowGeo.setAttribute('aSnowParams', new THREE.BufferAttribute(params, 4));
  snowGeo.setAttribute('aSnowTier', new THREE.BufferAttribute(tierAttr, 1));

  const snowUniforms = {
    uTime: { value: 0 },
    uTravelY: { value: 0 }, // velocity-integrated vertical travel (positive = down, negative = ANTI-GRAVITY UP!)
    uPixelRatio: { value: pixelRatio },
    uSnowColor: { value: initialTheme.snowColor.clone() },
    uSnowLevel: { value: 1.0 },
    uZeroG: { value: 0.25 },
    uSpectralMode: { value: initialTheme.spectralMode },
    uJewelA: { value: initialTheme.jewelA.clone() },
    uJewelB: { value: initialTheme.jewelB.clone() },
    uJewelC: { value: initialTheme.jewelC.clone() },
    uJewelD: { value: initialTheme.jewelD.clone() },
  };

  const snowMat = new THREE.ShaderMaterial({
    uniforms: snowUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aSnowParams;
      attribute float aSnowTier;

      uniform float uTime;
      uniform float uTravelY;
      uniform float uPixelRatio;
      uniform float uSnowLevel;
      uniform float uZeroG;
      uniform float uSpectralMode;
      uniform vec3 uSnowColor;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vLayer;
      varying float vSpin;
      varying float vBlizzardBokeh;

      void main() {
        float tierVis;
        if (aSnowTier < 1.5) {
          tierVis = smoothstep(0.02, 0.92, uSnowLevel);
        } else if (aSnowTier < 2.5) {
          tierVis = smoothstep(1.08, 1.95, uSnowLevel);
        } else {
          tierVis = smoothstep(2.08, 2.95, uSnowLevel);
        }

        float blizzardFactor = smoothstep(2.0, 3.0, uSnowLevel);
        float heavyBoost = smoothstep(1.0, 2.0, uSnowLevel);

        float speed = aSnowParams.x;
        float size = aSnowParams.y * (1.0 + heavyBoost * 0.16 + blizzardFactor * 0.24);
        float phase = aSnowParams.z;
        float layer = aSnowParams.w;

        vec3 pos = position;
        float heightSpan = 17.0;
        // Seamless zero-glitch vertical motion: smoothly slows, pauses, and ASCENDS UPWARD under Anti-Gravity!
        float yOffset = mod(pos.y - uTravelY * speed + 6.5, heightSpan) - 6.5;
        pos.y = yOffset;

        // Gentle spiral vortex drift during full Zero-G Ascension
        float spiralSwirl = uZeroG * (0.28 + 0.22 * blizzardFactor);
        float angS = spiralSwirl * (yOffset * 0.14 + uTime * 0.18);
        float sc = cos(angS);
        float ss = sin(angS);
        pos.xz = mat2(sc, -ss, ss, sc) * pos.xz;

        pos.x += sin(uTime * (0.48 + uZeroG * 0.35) + phase * 6.283 + yOffset * 0.34) * (0.36 + layer * 0.32);
        pos.z += cos(uTime * 0.40 + phase * 5.17 + yOffset * 0.28) * (0.24 + layer * 0.22);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float maxPx = (aSnowTier > 2.5 && layer > 0.85) ? 44.0 : 28.0;
        float ptSize = size * uPixelRatio * (1.0 / max(-mvPosition.z, 1.5));
        gl_PointSize = clamp(ptSize, 1.6, maxPx * uPixelRatio);

        float verticalFade = smoothstep(-6.5, -4.4, pos.y) * smoothstep(10.5, 8.0, pos.y);
        float nearFade = smoothstep(1.8, 4.4, -mvPosition.z);

        // Delicate luxury Google 4-color prism glint on ~26% of rising crystals in Antigravity mode!
        vec3 col = uSnowColor;
        float prismPick = fract(phase * 19.3);
        if (uSpectralMode > 0.05 && prismPick < 0.26) {
          vec3 pCol = prismPick < 0.07 ? uJewelA : (prismPick < 0.13 ? uJewelB : (prismPick < 0.19 ? uJewelC : uJewelD));
          col = mix(uSnowColor, mix(pCol, vec3(1.0), 0.45), uSpectralMode * (0.35 + uZeroG * 0.55));
        }

        vColor = col;
        vAlpha = verticalFade * nearFade * tierVis * mix(0.62, 0.90, 1.0 - layer * 0.20);
        vLayer = layer;
        vSpin = phase * 6.283 + uTime * (0.32 + phase * 0.45 + blizzardFactor * 0.65) * mix(1.0, -1.0, uZeroG);
        vBlizzardBokeh = (aSnowTier > 2.5 && layer > 0.85) ? 1.0 : 0.0;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      varying float vLayer;
      varying float vSpin;
      varying float vBlizzardBokeh;

      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.48, 0.10, dist);
        float shape;

        if (vBlizzardBokeh > 0.5) {
          shape = pow(smoothstep(0.48, 0.04, dist), 1.65) * 0.55;
        } else {
          float c = cos(vSpin);
          float s = sin(vSpin);
          vec2 p = mat2(c, -s, s, c) * uv;

          float ang = atan(p.y, p.x);
          float sector = abs(mod(ang + 0.5235987, 1.0471975) - 0.5235987);
          vec2 q = vec2(cos(sector), sin(sector)) * dist;

          float mainArm = exp(-abs(q.y) * 34.0) * smoothstep(0.46, 0.04, q.x);
          float branch1 = exp(-abs((q.x - 0.18) * 0.55 - q.y * 0.85) * 36.0) * smoothstep(0.34, 0.10, dist) * step(0.12, q.x);
          float branch2 = exp(-abs((q.x - 0.30) * 0.55 - q.y * 0.85) * 38.0) * smoothstep(0.44, 0.20, dist) * step(0.22, q.x);
          float centerGem = smoothstep(0.14, 0.0, dist) * 0.85;
          float flake = clamp(mainArm * 0.92 + (branch1 + branch2) * 0.65 + centerGem, 0.0, 1.0);

          float softDot = smoothstep(0.44, 0.06, dist);
          shape = mix(softDot, flake, smoothstep(0.25, 0.78, vLayer)) * edgeMask;
        }

        gl_FragColor = vec4(vColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  group.add(snowPoints);

  // --- Ascending Anti-Gravity Helical Stardust Stream (spirals UPWARD around the floating tree in Level 2-3!) ---
  const vortexCount = isMobile ? 540 : 960;
  const vPos = new Float32Array(vortexCount * 3);
  const vParams = new Float32Array(vortexCount * 4); // [radius, angle, angularSpeed, phase]

  for (let i = 0; i < vortexCount; i++) {
    const r = 1.9 + Math.pow(Math.random(), 0.75) * 3.8;
    const ang = Math.random() * Math.PI * 2;
    vPos[i * 3] = Math.cos(ang) * r;
    vPos[i * 3 + 1] = bottomY;
    vPos[i * 3 + 2] = Math.sin(ang) * r;

    vParams[i * 4] = r;
    vParams[i * 4 + 1] = ang;
    vParams[i * 4 + 2] = 0.52 + (1.0 / r) * 0.95 + Math.random() * 0.3;
    vParams[i * 4 + 3] = Math.random();
  }

  const vortexGeo = new THREE.BufferGeometry();
  vortexGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
  vortexGeo.setAttribute('aVortex', new THREE.BufferAttribute(vParams, 4));

  const vortexUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uSnowColor: { value: initialTheme.snowColor.clone() },
    uJewelA: { value: initialTheme.jewelA.clone() },
    uJewelB: { value: initialTheme.jewelB.clone() },
    uJewelC: { value: initialTheme.jewelC.clone() },
    uJewelD: { value: initialTheme.jewelD.clone() },
    uSpectralMode: { value: initialTheme.spectralMode },
    uVortexStrength: { value: 0 },
    uBottomY: { value: bottomY - 0.15 },
  };

  const vortexMat = new THREE.ShaderMaterial({
    uniforms: vortexUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aVortex;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uVortexStrength;
      uniform float uBottomY;
      uniform float uSpectralMode;
      uniform vec3 uSnowColor;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float phase = aVortex.w;
        // Continuous upward anti-gravity spiral from base pool all the way past the star!
        float life = fract(phase + uTime * (0.14 + fract(phase * 5.3) * 0.10));
        float lift = life * 7.2;
        // Conical taper following the floating tree aura upward
        float r = aVortex.x * mix(1.05, 0.52, life) + sin(uTime * 1.2 + aVortex.y * 3.0) * 0.22;
        float ang = aVortex.y + uTime * aVortex.z + life * 3.2;

        vec3 p = vec3(cos(ang) * r, uBottomY + lift, sin(ang) * r);
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float ptSize = (24.0 + (1.0 - life) * 24.0) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.5));
        gl_PointSize = clamp(ptSize, 1.4, 18.0 * uPixelRatio);

        vec3 col = uSnowColor;
        if (uSpectralMode > 0.05) {
          float q = fract(phase * 4.0);
          vec3 gCol = q < 0.25 ? uJewelA : (q < 0.5 ? uJewelB : (q < 0.75 ? uJewelC : uJewelD));
          col = mix(uSnowColor, mix(gCol, vec3(1.0), 0.35), uSpectralMode * 0.72);
        }

        vColor = col;
        float env = sin(life * 3.14159265);
        vAlpha = uVortexStrength * env * (0.36 + 0.34 * sin(uTime * 2.4 + aVortex.y * 5.0));
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha < 0.008) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;
        float shape = pow(smoothstep(0.49, 0.05, dist), 1.6);
        gl_FragColor = vec4(vColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const vortexPoints = new THREE.Points(vortexGeo, vortexMat);
  vortexPoints.frustumCulled = false;
  group.add(vortexPoints);

  let travelY = 0;
  let currentVelocity = 0.55;

  return {
    points: group,
    update(dt, elapsed, snowLevelFloat, treeWeight, zeroG) {
      // Smooth velocity integration:
      //   Level 1 (zeroG ~ 0.22): lazy gentle downward float (+0.48)
      //   Level 2 (zeroG ~ 0.72): smoothly decelerates through ZERO and rises UPWARD (-0.82)!
      //   Level 3 / Finale (zeroG = 1.0): full Anti-Gravity upward ascension (-1.62)!
      let targetVel = 0.52;
      if (zeroG > 0.35) {
        const upFactor = THREE.MathUtils.smoothstep(zeroG, 0.35, 1.0);
        targetVel = THREE.MathUtils.lerp(0.42, -1.62, upFactor);
      }
      currentVelocity += (targetVel - currentVelocity) * (1.0 - Math.exp(-dt * 2.4));
      travelY += dt * currentVelocity;

      snowUniforms.uTime.value = elapsed;
      snowUniforms.uTravelY.value = travelY;
      snowUniforms.uSnowLevel.value = snowLevelFloat;
      snowUniforms.uZeroG.value = zeroG;

      const vortexStrength = THREE.MathUtils.smoothstep(zeroG, 0.45, 0.98) * treeWeight;
      vortexUniforms.uTime.value = elapsed;
      vortexUniforms.uVortexStrength.value = vortexStrength;
      vortexPoints.visible = vortexStrength > 0.005;
    },
    applyTheme(targetTheme, lerpAlpha) {
      snowUniforms.uSnowColor.value.lerp(targetTheme.snowColor, lerpAlpha);
      snowUniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
      snowUniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
      snowUniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
      snowUniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
      snowUniforms.uSpectralMode.value += (targetTheme.spectralMode - snowUniforms.uSpectralMode.value) * lerpAlpha;

      vortexUniforms.uSnowColor.value.lerp(targetTheme.snowColor, lerpAlpha);
      vortexUniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
      vortexUniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
      vortexUniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
      vortexUniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
      vortexUniforms.uSpectralMode.value += (targetTheme.spectralMode - vortexUniforms.uSpectralMode.value) * lerpAlpha;
    },
    setPixelRatio(pr) {
      snowUniforms.uPixelRatio.value = pr;
      vortexUniforms.uPixelRatio.value = pr;
    },
  };
}
