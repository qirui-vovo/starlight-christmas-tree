import * as THREE from 'three';

/**
 * 4-Level Winter Snowfall + Blizzard Ground Vortex System
 *   Level 0: Clear Starry Night (zero snow)
 *   Level 1: Light Snow (default — preserves exact beloved gentle 6-branch snow)
 *   Level 2: Heavy Snow (preserves exact lush double snow)
 *   Level 3: Blizzard of Dreams (sweeping slanted foreground bokeh flakes + swirling ground snow vortex!)
 */
export function createSnowfallSystem(initialTheme, bottomY, isMobile, pixelRatio) {
  const group = new THREE.Group();

  const tier1Count = isMobile ? 950 : 1550;   // Light Snow
  const tier2Count = isMobile ? 950 : 1550;   // Heavy Snow (+tier2)
  const tier3Count = isMobile ? 1100 : 1900;  // Blizzard (+tier3 sweeping diagonal gusts & foreground bokeh)
  const totalCount = tier1Count + tier2Count + tier3Count;

  const positions = new Float32Array(totalCount * 3);
  const params = new Float32Array(totalCount * 4); // [speed, size, phase, layer]
  const tierAttr = new Float32Array(totalCount);   // 1.0, 2.0, or 3.0

  for (let i = 0; i < totalCount; i++) {
    let tier = 1.0;
    if (i >= tier1Count + tier2Count) tier = 3.0;
    else if (i >= tier1Count) tier = 2.0;
    tierAttr[i] = tier;

    const rBand = Math.random();
    let layer, x, y, z, speed, size;
    y = Math.random() * 17.0 - 6.5;

    if (tier === 3.0) {
      // Blizzard special tier: fast sweeping wind flakes + cinematic large foreground bokeh flakes!
      if (rBand < 0.42) {
        layer = 0.0;
        x = (Math.random() - 0.5) * 24.0;
        z = (Math.random() - 0.5) * 18.0;
        speed = 1.05 + Math.random() * 0.75;
        size = 24.0 + Math.random() * 16.0;
      } else if (rBand < 0.80) {
        layer = 0.65;
        x = (Math.random() - 0.5) * 20.0;
        z = (Math.random() - 0.5) * 14.0;
        speed = 1.25 + Math.random() * 0.85;
        size = 52.0 + Math.random() * 34.0;
      } else {
        // Dramatic soft foreground bokeh snowflakes sweeping across lens edges!
        layer = 1.0;
        x = (Math.random() - 0.5) * 16.0;
        z = 4.2 + Math.random() * 6.2;
        speed = 1.45 + Math.random() * 0.90;
        size = 95.0 + Math.random() * 55.0;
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
    uPixelRatio: { value: pixelRatio },
    uSnowColor: { value: initialTheme.snowColor.clone() },
    uSnowLevel: { value: 1.0 }, // smooth float 0..3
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
      uniform float uPixelRatio;
      uniform float uSnowLevel;

      varying float vAlpha;
      varying float vLayer;
      varying float vSpin;
      varying float vBlizzardBokeh;

      void main() {
        // Compute visibility for each of the 3 snow tiers smoothly from uSnowLevel (0..3)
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

        float speed = aSnowParams.x * (1.0 + heavyBoost * 0.22 + blizzardFactor * 0.55);
        float size = aSnowParams.y * (1.0 + heavyBoost * 0.16 + blizzardFactor * 0.22);
        float phase = aSnowParams.z;
        float layer = aSnowParams.w;

        vec3 pos = position;
        float heightSpan = 17.0;
        float yOffset = mod(pos.y - uTime * speed + 6.5, heightSpan) - 6.5;
        pos.y = yOffset;

        // Horizontal winter wind: gentle lazy flutter at Level 1-2, sweeping slanted snowstorm at Level 3!
        float windSlant = blizzardFactor * 2.1 * (0.65 + 0.35 * sin(uTime * 0.55 + phase * 3.0));
        float xSpan = 26.0;
        pos.x = mod(pos.x + uTime * windSlant + 13.0, xSpan) - 13.0;
        pos.x += sin(uTime * (0.48 + blizzardFactor * 0.6) + phase * 6.283 + yOffset * 0.34) * (0.36 + layer * 0.32);
        pos.z += cos(uTime * 0.40 + phase * 5.17 + yOffset * 0.28) * (0.24 + layer * 0.22);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float maxPx = (aSnowTier > 2.5 && layer > 0.85) ? 44.0 : 28.0;
        float ptSize = size * uPixelRatio * (1.0 / max(-mvPosition.z, 1.5));
        gl_PointSize = clamp(ptSize, 1.6, maxPx * uPixelRatio);

        float verticalFade = smoothstep(-6.5, -4.4, pos.y) * smoothstep(10.5, 8.0, pos.y);
        float nearFade = smoothstep(1.8, 4.4, -mvPosition.z);

        vAlpha = verticalFade * nearFade * tierVis * mix(0.60, 0.88, 1.0 - layer * 0.22);
        vLayer = layer;
        vSpin = phase * 6.283 + uTime * (0.32 + phase * 0.45 + blizzardFactor * 0.65);
        vBlizzardBokeh = (aSnowTier > 2.5 && layer > 0.85) ? 1.0 : 0.0;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSnowColor;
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
          // Dreamy cinematic soft out-of-focus foreground snow bokeh sweeping across camera!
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

        gl_FragColor = vec4(uSnowColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  group.add(snowPoints);

  // --- Blizzard Ground Snow Vortex (swirling frosty wind mist hugging the base stardust rings at Level 3!) ---
  const vortexCount = isMobile ? 480 : 860;
  const vPos = new Float32Array(vortexCount * 3);
  const vParams = new Float32Array(vortexCount * 4); // [radius, angle, angularSpeed, heightAmp]

  for (let i = 0; i < vortexCount; i++) {
    const r = 1.6 + Math.pow(Math.random(), 0.7) * 4.4;
    const ang = Math.random() * Math.PI * 2;
    const y = bottomY - 0.12 + Math.random() * 0.9;
    vPos[i * 3] = Math.cos(ang) * r;
    vPos[i * 3 + 1] = y;
    vPos[i * 3 + 2] = Math.sin(ang) * r;

    vParams[i * 4] = r;
    vParams[i * 4 + 1] = ang;
    vParams[i * 4 + 2] = 0.45 + (1.0 / r) * 0.95 + Math.random() * 0.3;
    vParams[i * 4 + 3] = 0.25 + Math.random() * 0.85;
  }

  const vortexGeo = new THREE.BufferGeometry();
  vortexGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
  vortexGeo.setAttribute('aVortex', new THREE.BufferAttribute(vParams, 4));

  const vortexUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uSnowColor: { value: initialTheme.snowColor.clone() },
    uVortexStrength: { value: 0 },
    uBottomY: { value: bottomY - 0.12 },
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

      varying float vAlpha;

      void main() {
        float r = aVortex.x + sin(uTime * 1.1 + aVortex.y * 3.0) * 0.28;
        float ang = aVortex.y + uTime * aVortex.z;
        float h = aVortex.w;
        float lift = pow(0.5 + 0.5 * sin(ang * 2.0 + uTime * 1.4), 1.6) * h;

        vec3 p = vec3(cos(ang) * r, uBottomY + lift, sin(ang) * r);
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float ptSize = (28.0 + h * 26.0) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.5));
        gl_PointSize = clamp(ptSize, 1.5, 22.0 * uPixelRatio);

        float radFade = smoothstep(6.2, 3.2, r);
        vAlpha = uVortexStrength * radFade * (0.28 + 0.35 * sin(uTime * 2.2 + aVortex.y * 5.0));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSnowColor;
      varying float vAlpha;

      void main() {
        if (vAlpha < 0.008) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;
        float shape = pow(smoothstep(0.49, 0.04, dist), 1.8);
        gl_FragColor = vec4(uSnowColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const vortexPoints = new THREE.Points(vortexGeo, vortexMat);
  vortexPoints.frustumCulled = false;
  group.add(vortexPoints);

  return {
    points: group,
    update(elapsed, snowLevelFloat, treeWeight) {
      snowUniforms.uTime.value = elapsed;
      snowUniforms.uSnowLevel.value = snowLevelFloat;

      const vortexStrength = THREE.MathUtils.smoothstep(snowLevelFloat, 2.05, 2.95) * treeWeight;
      vortexUniforms.uTime.value = elapsed;
      vortexUniforms.uVortexStrength.value = vortexStrength;
      vortexPoints.visible = vortexStrength > 0.005;
    },
    applyTheme(targetTheme, lerpAlpha) {
      snowUniforms.uSnowColor.value.lerp(targetTheme.snowColor, lerpAlpha);
      vortexUniforms.uSnowColor.value.lerp(targetTheme.snowColor, lerpAlpha);
    },
    setPixelRatio(pr) {
      snowUniforms.uPixelRatio.value = pr;
      vortexUniforms.uPixelRatio.value = pr;
    },
  };
}
