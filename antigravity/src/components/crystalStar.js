import * as THREE from 'three';

/**
 * Antigravity Levitating 3D Faceted Google Gemini Logo Star + Dual Precision Gyroscopic Rings
 * - Authentic Google Gemini concave 4-pointed sparkle sculpted into a 3D crystalline diamond jewel
 *   with smooth Google 4-color spectral gradient (Blue / Red / Gold / Green) and faceted specular depth!
 * - Two hairline counter-rotating 3D gyroscopic stardust rings orbit around the Gemini star.
 * - Wishing-star sparks float UPWARD in weightless anti-gravity spirals!
 */
function cubicBezier2D(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ];
}

function buildGeminiLogo3DGeometry() {
  const rx = 0.52;
  const ry = 0.56;
  const halfThick = 0.145;
  const ctrl = 0.34; // Authentic Google Gemini sleek concave sparkle curve

  // Trace the exact 4-quadrant concave Gemini sparkle boundary counter-clockwise
  const quadrants = [
    [[0, ry], [0, ry * ctrl], [-rx * ctrl, 0], [-rx, 0]],   // Top -> Left
    [[-rx, 0], [-rx * ctrl, 0], [0, -ry * ctrl], [0, -ry]], // Left -> Bottom
    [[0, -ry], [0, -ry * ctrl], [rx * ctrl, 0], [rx, 0]],   // Bottom -> Right
    [[rx, 0], [rx * ctrl, 0], [0, ry * ctrl], [0, ry]],     // Right -> Top
  ];

  const stepsPerQuad = 18;
  const ring = [];
  for (let q = 0; q < 4; q++) {
    const [p0, p1, p2, p3] = quadrants[q];
    for (let s = 0; s < stepsPerQuad; s++) {
      const t = s / stepsPerQuad;
      ring.push(cubicBezier2D(p0, p1, p2, p3, t));
    }
  }

  const positions = [];
  const localPosAttr = []; // normalized [-1..1] XY + edgeFlag (0=center apex, 1=outer rim)
  const apexFront = [0, 0, halfThick];
  const apexBack = [0, 0, -halfThick];

  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % n];

    // Front crystalline bevel facet
    positions.push(
      apexFront[0], apexFront[1], apexFront[2],
      a[0], a[1], 0,
      b[0], b[1], 0
    );
    localPosAttr.push(
      0, 0, 0,
      a[0] / rx, a[1] / ry, 1,
      b[0] / rx, b[1] / ry, 1
    );

    // Back crystalline bevel facet
    positions.push(
      apexBack[0], apexBack[1], apexBack[2],
      b[0], b[1], 0,
      a[0], a[1], 0
    );
    localPosAttr.push(
      0, 0, 0,
      b[0] / rx, b[1] / ry, 1,
      a[0] / rx, a[1] / ry, 1
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aLocal', new THREE.Float32BufferAttribute(localPosAttr, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function createGeminiLogoMaterial(initialTheme) {
  const uniforms = {
    uTime: { value: 0 },
    uSpectralMode: { value: initialTheme.spectralMode },
    uBurst: { value: 0 },
    uOpacity: { value: 1.0 },
    uCore: { value: initialTheme.starCore.clone() },
    uGold: { value: initialTheme.starGold.clone() },
    uJewelA: { value: initialTheme.jewelA.clone() }, // Google Blue (#4285F4)
    uJewelB: { value: initialTheme.jewelB.clone() }, // Google Gold (#FBBC05)
    uJewelC: { value: initialTheme.jewelC.clone() }, // Google Red (#EA4335)
    uJewelD: { value: initialTheme.jewelD.clone() }, // Google Green (#34A853)
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aLocal;
      varying vec3 vLocal;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vLocal = aLocal;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uSpectralMode;
      uniform float uBurst;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uGold;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;

      varying vec3 vLocal;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vec2 p = vLocal.xy;
        float rimDist = clamp(vLocal.z, 0.0, 1.0);

        // Authentic Google 4-Color Gemini Logo Angular Mapping:
        //   Right (+X): Google Blue  |  Top (+Y): Google Red
        //   Left (-X): Google Yellow |  Bottom (-Y): Google Green
        // Smooth radial-weighted blend matching the official 4-color Gemini sparkle!
        float wBlue   = smoothstep(-0.22, 0.72, p.x) + smoothstep(0.15, 0.85, p.x) * 0.45;
        float wRed    = smoothstep(-0.18, 0.78, p.y) * smoothstep(0.55, -0.35, p.x);
        float wYellow = smoothstep(-0.15, 0.78, -p.x) * smoothstep(-0.55, 0.35, p.y) * 0.95 + smoothstep(0.15, 0.90, -p.x) * 0.65;
        float wGreen  = smoothstep(-0.18, 0.78, -p.y) * smoothstep(0.55, -0.45, p.x) + smoothstep(0.20, 0.92, -p.y) * 0.55;

        // Subtle living diamond refraction breath along the 4 arms
        float wSum = max(wBlue + wRed + wYellow + wGreen, 0.001);
        vec3 google4 = (uJewelA * wBlue + uJewelC * wRed + uJewelB * wYellow + uJewelD * wGreen) / wSum;

        // Faceted 3D crystalline lighting (sculpted ridge highlights + diamond center glow)
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        vec3 lightDirA = normalize(vec3(0.45, 0.65, 0.85));
        vec3 lightDirB = normalize(vec3(-0.55, -0.35, 0.75));
        float facetA = max(dot(n, lightDirA), 0.0);
        float facetB = max(dot(n, lightDirB), 0.0);
        float spec = pow(max(dot(reflect(-lightDirA, n), v), 0.0), 18.0);
        float fresnel = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.0);

        // Keep center slightly luminous white-diamond while keeping all 4 Gemini arms vividly colored!
        float centerGlow = exp(-rimDist * rimDist * 5.2) * 0.46;
        vec3 geminiCol = mix(google4, vec3(1.0, 0.99, 0.98), centerGlow);
        geminiCol *= (0.86 + facetA * 0.34 + facetB * 0.16);
        geminiCol += vec3(1.0) * (spec * 0.36 + fresnel * 0.18 + uBurst * 0.45);

        // Classic Frost/Rose crystalline Gemini star when user switches away from Antigravity theme
        vec3 classicCol = mix(uCore, uGold, smoothstep(0.18, 0.92, rimDist));
        classicCol *= (0.90 + facetA * 0.32 + facetB * 0.14);
        classicCol += vec3(1.0) * (spec * 0.42 + uBurst * 0.48);

        vec3 finalCol = mix(classicCol, geminiCol, uSpectralMode);
        gl_FragColor = vec4(finalCol, uOpacity);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { material, uniforms };
}

/**
 * Hairline precision dotted 3D Gyroscopic Ring around the levitating crystal star
 */
function createGyroRing(radius, count, colorA, colorB, pixelRatio) {
  const pos = new Float32Array(count * 3);
  const frac = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * radius;
    pos[i * 3 + 1] = 0;
    pos[i * 3 + 2] = Math.sin(a) * radius;
    frac[i] = i / count;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aFrac', new THREE.BufferAttribute(frac, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uColorA: { value: colorA.clone() },
    uColorB: { value: colorB.clone() },
    uOpacity: { value: 1.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aFrac;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vFrac;
      varying float vTwinkle;

      void main() {
        vFrac = aFrac;
        vTwinkle = 0.55 + 0.45 * sin(uTime * 3.2 + aFrac * 25.1327);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp((16.0 + vTwinkle * 13.0) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0)), 1.35, 4.6 * uPixelRatio);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      varying float vFrac;
      varying float vTwinkle;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;
        float shape = smoothstep(0.46, 0.08, dist);
        float blend = 0.5 + 0.5 * sin(vFrac * 6.28318 * 2.0);
        vec3 col = mix(uColorA, uColorB, blend);
        col = mix(col, vec3(1.0), 0.12) * 1.18;
        gl_FragColor = vec4(col, shape * vTwinkle * uOpacity);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, uniforms };
}

function createStarHaloBillboard(initialTheme) {
  const uniforms = {
    uTime: { value: 0 },
    uCore: { value: initialTheme.starCore.clone() },
    uHalo: { value: initialTheme.starHalo.clone() },
    uBurst: { value: 0 },
    uOpacity: { value: 1 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mvCenter.xy += position.xy;
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uCore;
      uniform vec3 uHalo;
      uniform float uBurst;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = pow(smoothstep(0.49, 0.08, dist), 1.4);
        float breathe = 0.88 + 0.14 * sin(uTime * 2.2);
        // Soft aura behind the 3D Gemini Logo Star so the 4 colors stay razor-sharp and never wash out!
        float core = exp(-dist * 10.5) * 0.36;
        float glow = exp(-dist * 5.8) * 0.24;

        float rayV = exp(-abs(uv.x) * 56.0) * exp(-abs(uv.y) * 5.2) * 0.36;
        float rayH = exp(-abs(uv.y) * 56.0) * exp(-abs(uv.x) * 5.6) * 0.32;

        float intensity = clamp((core + glow + rayV + rayH) * (breathe + uBurst * 1.15), 0.0, 1.1) * edgeMask;
        vec3 col = mix(uHalo, uCore, clamp(core + rayV * 0.5, 0.0, 1.0));
        gl_FragColor = vec4(col, intensity * uOpacity);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), material);
  return { mesh, uniforms };
}

function createOrbitingStarDust(initialTheme, pixelRatio) {
  const count = 56;
  const pos = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const rad = 0.25 + Math.random() * 0.48;
    const ang = Math.random() * Math.PI * 2;
    const yOff = (Math.random() - 0.5) * 0.52;
    pos[i * 3] = Math.cos(ang) * rad;
    pos[i * 3 + 1] = yOff;
    pos[i * 3 + 2] = Math.sin(ang) * rad;
    params[i * 4] = rad;
    params[i * 4 + 1] = ang;
    params[i * 4 + 2] = yOff;
    params[i * 4 + 3] = (Math.random() < 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.48);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aDust', new THREE.BufferAttribute(params, 4));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uColor: { value: initialTheme.starHalo.clone() },
    uOpacity: { value: 1 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aDust;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        float rad = aDust.x;
        float ang = aDust.y + uTime * aDust.w;
        float y = aDust.z + sin(uTime * 1.5 + aDust.y * 3.0) * 0.05;
        vec3 p = vec3(cos(ang) * rad, y, sin(ang) * rad);

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float tw = 0.45 + 0.55 * sin(uTime * 3.4 + aDust.y * 7.0);
        gl_PointSize = clamp((18.0 + tw * 14.0) * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0)), 1.4, 5.5 * uPixelRatio);
        vAlpha = tw * 0.90;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;
        float shape = smoothstep(0.46, 0.08, dist);
        gl_FragColor = vec4(uColor, shape * vAlpha * uOpacity);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { points: new THREE.Points(geo, mat), uniforms };
}

function createInvitationRing(initialTheme) {
  const uniforms = {
    uColor: { value: initialTheme.starHalo.clone() },
    uProgress: { value: 0 },
    uOpacity: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mvCenter.xy += position.xy;
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uProgress;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float dist = length(vUv - 0.5) * 2.0;
        if (dist > 1.0) discard;
        float ringR = mix(0.24, 0.92, uProgress);
        float ring = exp(-pow((dist - ringR) * 32.0, 2.0));
        float fade = sin(uProgress * 3.14159265) * smoothstep(1.0, 0.80, dist);
        gl_FragColor = vec4(uColor, ring * fade * uOpacity);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), material), uniforms };
}

export function createCrystalStarSystem(initialTheme, topY, pixelRatio) {
  const group = new THREE.Group();
  group.position.set(0, topY + 0.24, 0);

  const starGeo = buildGeminiLogo3DGeometry();
  const geminiMat = createGeminiLogoMaterial(initialTheme);
  const starMesh = new THREE.Mesh(starGeo, geminiMat.material);
  starMesh.renderOrder = 4;
  group.add(starMesh);

  // Dual Counter-Rotating Anti-Gravity Gyroscopic Rings surrounding the levitating 3D Gemini Logo Star!
  const gyroA = createGyroRing(0.68, 120, initialTheme.jewelA, initialTheme.jewelD, pixelRatio);
  const gyroB = createGyroRing(0.84, 140, initialTheme.jewelB, initialTheme.jewelC, pixelRatio);
  group.add(gyroA.points);
  group.add(gyroB.points);

  const halo = createStarHaloBillboard(initialTheme);
  halo.mesh.renderOrder = 2;
  group.add(halo.mesh);

  const orbitDust = createOrbitingStarDust(initialTheme, pixelRatio);
  group.add(orbitDust.points);

  const inviteRing = createInvitationRing(initialTheme);
  group.add(inviteRing.mesh);

  const hitTarget = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitTarget.name = 'top-star-hitbox';
  group.add(hitTarget);

  // Anti-Gravity Wishing Stardust Fountain (floats UPWARD in zero-G spirals!)
  const WISH_COUNT = 280;
  const wishPositions = new Float32Array(WISH_COUNT * 3);
  const wishVelocities = new Float32Array(WISH_COUNT * 3);
  const wishLife = new Float32Array(WISH_COUNT);
  const wishMaxLife = new Float32Array(WISH_COUNT);
  const wishSizes = new Float32Array(WISH_COUNT);
  const wishHue = new Float32Array(WISH_COUNT);

  for (let i = 0; i < WISH_COUNT; i++) {
    wishPositions[i * 3 + 1] = -999;
    wishLife[i] = 1.0;
    wishMaxLife[i] = 1.0;
    wishSizes[i] = 0.7 + Math.random() * 0.9;
    wishHue[i] = Math.random();
  }

  const wishGeo = new THREE.BufferGeometry();
  wishGeo.setAttribute('position', new THREE.BufferAttribute(wishPositions, 3));
  wishGeo.setAttribute('aLife', new THREE.BufferAttribute(wishLife, 1));
  wishGeo.setAttribute('aSize', new THREE.BufferAttribute(wishSizes, 1));
  wishGeo.setAttribute('aHue', new THREE.BufferAttribute(wishHue, 1));

  const wishUniforms = {
    uPixelRatio: { value: pixelRatio },
    uCore: { value: initialTheme.starCore.clone() },
    uGold: { value: initialTheme.starGold.clone() },
    uJewelA: { value: initialTheme.jewelA.clone() },
    uJewelB: { value: initialTheme.jewelB.clone() },
    uJewelC: { value: initialTheme.jewelC.clone() },
    uJewelD: { value: initialTheme.jewelD.clone() },
    uSpectralMode: { value: initialTheme.spectralMode },
  };

  const wishMat = new THREE.ShaderMaterial({
    uniforms: wishUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSize;
      attribute float aHue;
      uniform float uPixelRatio;
      varying float vLife;
      varying float vHue;

      void main() {
        vLife = aLife;
        vHue = aHue;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float fadeSize = sin(clamp(aLife, 0.0, 1.0) * 3.14159265);
        gl_PointSize = clamp(56.0 * aSize * fadeSize * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0)), 0.0, 16.0 * uPixelRatio);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCore;
      uniform vec3 uGold;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;
      uniform float uSpectralMode;
      varying float vLife;
      varying float vHue;

      void main() {
        if (vLife <= 0.001 || vLife >= 0.999) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.48, 0.08, dist);
        float core = smoothstep(0.24, 0.0, dist) * 1.15;
        float rayH = exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 4.8) * 0.85;
        float rayV = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 4.8) * 0.85;
        float shape = clamp(core + rayH + rayV, 0.0, 1.0) * edgeMask;

        float alpha = sin(vLife * 3.14159265);
        vec3 gCol = vHue < 0.25 ? uJewelA : (vHue < 0.5 ? uJewelB : (vHue < 0.75 ? uJewelC : uJewelD));
        vec3 baseGold = mix(uGold, gCol, uSpectralMode * 0.72);
        vec3 col = mix(baseGold, uCore, clamp(core, 0.0, 1.0)) * 1.35;
        gl_FragColor = vec4(col, shape * alpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const wishPoints = new THREE.Points(wishGeo, wishMat);
  wishPoints.frustumCulled = false;

  // Shooting-Star Meteors across Obsidian Night Sky
  const meteorGroup = new THREE.Group();
  const meteors = [];
  const METEOR_POOL = 7;
  const TRAIL_SEGMENTS = 28;

  for (let i = 0; i < METEOR_POOL; i++) {
    const segPos = new Float32Array(TRAIL_SEGMENTS * 3);
    const segAlpha = new Float32Array(TRAIL_SEGMENTS);
    for (let s = 0; s < TRAIL_SEGMENTS; s++) {
      segAlpha[s] = 1.0 - s / (TRAIL_SEGMENTS - 1);
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(segPos, 3));
    lineGeo.setAttribute('aTrail', new THREE.BufferAttribute(segAlpha, 1));

    const lineMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: initialTheme.starCore.clone() },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aTrail;
        varying float vTrail;
        void main() {
          vTrail = aTrail;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vTrail;
        void main() {
          float glow = pow(vTrail, 1.7);
          gl_FragColor = vec4(uColor * 1.5, glow * uOpacity);

          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const line = new THREE.Line(lineGeo, lineMat);
    line.frustumCulled = false;
    meteorGroup.add(line);

    meteors.push({
      active: false,
      age: 0,
      duration: 1.3,
      origin: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      lineGeo,
      lineMat,
      trailLen: 5.2,
    });
  }

  let wishPulse = 0;
  let burstFlash = 0;
  let wishActive = false;

  function launchMeteor(meteor, delaySec, sideOverride = 0) {
    meteor.active = true;
    meteor.age = -delaySec;
    meteor.duration = 0.95 + Math.random() * 0.50;
    meteor.trailLen = 4.8 + Math.random() * 3.8;

    const side = sideOverride !== 0 ? sideOverride : Math.random() < 0.5 ? -1 : 1;
    const startX = side * (5.5 + Math.random() * 6.5);
    const startY = 4.2 + Math.random() * 4.2;
    const startZ = -12.0 - Math.random() * 10.0;
    meteor.origin.set(startX, startY, startZ);

    const vx = -side * (10.5 + Math.random() * 4.8);
    const vy = -(3.8 + Math.random() * 3.0);
    const vz = (Math.random() - 0.5) * 2.2;
    meteor.vel.set(vx, vy, vz);
    meteor.lineMat.uniforms.uOpacity.value = 0;
  }

  function triggerWish(worldTopPos) {
    wishPulse = 1.0;
    burstFlash = 1.0;
    wishActive = true;

    const ox = worldTopPos ? worldTopPos.x : group.position.x;
    const oy = worldTopPos ? worldTopPos.y : group.position.y;
    const oz = worldTopPos ? worldTopPos.z : group.position.z;

    for (let i = 0; i < WISH_COUNT; i++) {
      wishPositions[i * 3] = ox;
      wishPositions[i * 3 + 1] = oy;
      wishPositions[i * 3 + 2] = oz;

      const isRingSpark = i < 110;
      const theta = Math.random() * Math.PI * 2;
      if (isRingSpark) {
        const phi = (Math.random() - 0.5) * 0.85;
        const speed = 1.9 + Math.random() * 2.5;
        wishVelocities[i * 3] = Math.cos(theta) * Math.cos(phi) * speed;
        wishVelocities[i * 3 + 1] = Math.sin(phi) * speed + 0.45;
        wishVelocities[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * speed;
        wishMaxLife[i] = 1.3 + Math.random() * 0.8;
      } else {
        const speed = 0.8 + Math.random() * 1.9;
        wishVelocities[i * 3] = Math.cos(theta) * speed;
        wishVelocities[i * 3 + 1] = 0.75 + Math.random() * 1.5;
        wishVelocities[i * 3 + 2] = Math.sin(theta) * speed;
        wishMaxLife[i] = 2.6 + Math.random() * 1.9;
      }
      wishLife[i] = 0.002;
    }

    wishGeo.attributes.position.needsUpdate = true;
    wishGeo.attributes.aLife.needsUpdate = true;

    for (let m = 0; m < 5; m++) {
      launchMeteor(meteors[m], m * 0.14, m % 2 === 0 ? -1 : 1);
    }
  }

  let ambientMeteorTimer = 8.0;

  function update(dt, elapsed, weights, revealValue, ceremonyDim = 0, zeroG = 0.25, cameraRef = null) {
    const wName = weights.x;
    const wTree = weights.y;
    const wGal = weights.z;
    const wFin = weights.w || 0;

    // 3D Sculpted Gemini Logo always stays heroically legible toward the viewer with silky 3D facet sway!
    const camYaw = cameraRef ? Math.atan2(cameraRef.position.x, cameraRef.position.z) : 0;
    starMesh.rotation.y = camYaw + Math.sin(elapsed * 0.85) * 0.26 + burstFlash * 1.4;
    starMesh.rotation.x = Math.sin(elapsed * 0.68) * 0.09;
    starMesh.rotation.z = Math.cos(elapsed * 0.56) * 0.04;

    geminiMat.uniforms.uTime.value = elapsed;
    geminiMat.uniforms.uBurst.value = burstFlash;

    // Smooth precision counter-rotation of the 2 Anti-Gravity Gyroscopic Rings!
    const gyroSpin = 1.0 + zeroG * 0.85 + burstFlash * 2.2;
    gyroA.points.rotation.x = 0.62 + Math.sin(elapsed * 0.48) * 0.18;
    gyroA.points.rotation.y = elapsed * 0.65 * gyroSpin;
    gyroA.points.rotation.z = 0.35;

    gyroB.points.rotation.x = -0.58 + Math.cos(elapsed * 0.42) * 0.20;
    gyroB.points.rotation.y = -elapsed * 0.48 * gyroSpin;
    gyroB.points.rotation.z = -0.42;

    const stageVis = THREE.MathUtils.clamp(wTree + wGal * 0.95, 0, 1) * revealValue * (1.0 - ceremonyDim * 0.65);
    const pulseScale = 1.0 + burstFlash * 0.28;
    const starScale = stageVis * pulseScale * (wTree * 1.0 + wGal * 0.92 + (wName + wFin) * 0.01);

    starMesh.visible = stageVis > 0.02;
    starMesh.scale.setScalar(Math.max(0.001, starScale));
    geminiMat.uniforms.uOpacity.value = Math.min(1.0, stageVis * 1.2);

    const gyroOpacity = stageVis * (0.68 + zeroG * 0.32);
    gyroA.uniforms.uTime.value = elapsed;
    gyroA.uniforms.uOpacity.value = gyroOpacity;
    gyroA.points.visible = stageVis > 0.02;
    gyroA.points.scale.setScalar(Math.max(0.001, stageVis * (1.0 + burstFlash * 0.24)));

    gyroB.uniforms.uTime.value = elapsed;
    gyroB.uniforms.uOpacity.value = gyroOpacity;
    gyroB.points.visible = stageVis > 0.02;
    gyroB.points.scale.setScalar(Math.max(0.001, stageVis * (1.0 + burstFlash * 0.32)));

    // Star levitates cleanly higher above the tree crown as Anti-Gravity increases!
    const levitateExtra = zeroG * 0.26 + Math.sin(elapsed * 1.15) * (0.048 + zeroG * 0.062);
    const targetY = (topY + 0.24 + levitateExtra) * wTree + 2.45 * wGal + 2.85 * (wName + wFin);
    group.position.y = targetY;

    halo.uniforms.uTime.value = elapsed;
    halo.uniforms.uBurst.value = burstFlash;
    halo.uniforms.uOpacity.value = stageVis;
    halo.mesh.scale.setScalar(1.0 + burstFlash * 0.42);
    halo.mesh.visible = stageVis > 0.02;

    orbitDust.uniforms.uTime.value = elapsed;
    orbitDust.uniforms.uOpacity.value = stageVis;
    orbitDust.points.visible = stageVis > 0.02;

    const cycle = (elapsed % 5.8) / 5.8;
    if (cycle < 0.32 && wTree > 0.85) {
      inviteRing.uniforms.uProgress.value = cycle / 0.32;
      inviteRing.uniforms.uOpacity.value = 0.32 * wTree;
    } else {
      inviteRing.uniforms.uOpacity.value = 0;
    }

    burstFlash = Math.max(0, burstFlash - dt * 1.5);
    wishPulse = Math.max(0, wishPulse - dt * 0.34);

    if (wishActive) {
      let anyAlive = false;
      // Anti-Gravity buoyancy! Sparks float UPWARD in weightless spirals as zeroG engages!
      const accelY = THREE.MathUtils.lerp(-0.55, 0.72, zeroG);
      for (let i = 0; i < WISH_COUNT; i++) {
        if (wishLife[i] < 1.0) {
          anyAlive = true;
          wishLife[i] += dt / wishMaxLife[i];
          if (wishLife[i] >= 1.0) {
            wishLife[i] = 1.0;
            wishPositions[i * 3 + 1] = -999;
            continue;
          }

          const idx = i * 3;
          const x = wishPositions[idx];
          const z = wishPositions[idx + 2];
          wishVelocities[idx + 1] += dt * accelY;
          wishVelocities[idx] *= 1.0 - dt * 0.44;
          wishVelocities[idx + 2] *= 1.0 - dt * 0.44;

          const swirl = 0.95 * dt;
          wishPositions[idx] = x + (wishVelocities[idx] - z * swirl) * dt;
          wishPositions[idx + 1] += wishVelocities[idx + 1] * dt;
          wishPositions[idx + 2] = z + (wishVelocities[idx + 2] + x * swirl) * dt;
        }
      }
      wishGeo.attributes.position.needsUpdate = true;
      wishGeo.attributes.aLife.needsUpdate = true;
      wishActive = anyAlive;
    }

    ambientMeteorTimer -= dt;
    if (ambientMeteorTimer <= 0) {
      ambientMeteorTimer = 8.5 + Math.random() * 7.5;
      const free = meteors.find((m) => !m.active);
      if (free) launchMeteor(free, 0, 0);
    }

    for (let m = 0; m < METEOR_POOL; m++) {
      const meteor = meteors[m];
      if (!meteor.active) continue;

      meteor.age += dt;
      if (meteor.age < 0) continue;

      const progress = meteor.age / meteor.duration;
      if (progress >= 1.0) {
        meteor.active = false;
        meteor.lineMat.uniforms.uOpacity.value = 0;
        continue;
      }

      const headX = meteor.origin.x + meteor.vel.x * meteor.age;
      const headY = meteor.origin.y + meteor.vel.y * meteor.age;
      const headZ = meteor.origin.z + meteor.vel.z * meteor.age;

      const speedLen = meteor.vel.length();
      const dirX = meteor.vel.x / speedLen;
      const dirY = meteor.vel.y / speedLen;
      const dirZ = meteor.vel.z / speedLen;

      const arr = meteor.lineGeo.attributes.position.array;
      const currentTrail = meteor.trailLen * Math.sin(progress * Math.PI);
      for (let s = 0; s < TRAIL_SEGMENTS; s++) {
        const frac = s / (TRAIL_SEGMENTS - 1);
        arr[s * 3] = headX - dirX * currentTrail * frac;
        arr[s * 3 + 1] = headY - dirY * currentTrail * frac;
        arr[s * 3 + 2] = headZ - dirZ * currentTrail * frac;
      }
      meteor.lineGeo.attributes.position.needsUpdate = true;
      meteor.lineMat.uniforms.uOpacity.value = Math.sin(progress * Math.PI);
    }
  }

  function applyTheme(targetTheme, lerpAlpha) {
    geminiMat.uniforms.uCore.value.lerp(targetTheme.starCore, lerpAlpha);
    geminiMat.uniforms.uGold.value.lerp(targetTheme.starGold, lerpAlpha);
    geminiMat.uniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
    geminiMat.uniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
    geminiMat.uniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
    geminiMat.uniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
    geminiMat.uniforms.uSpectralMode.value += (targetTheme.spectralMode - geminiMat.uniforms.uSpectralMode.value) * lerpAlpha;
    halo.uniforms.uCore.value.lerp(targetTheme.starCore, lerpAlpha);
    halo.uniforms.uHalo.value.lerp(targetTheme.starHalo, lerpAlpha);
    orbitDust.uniforms.uColor.value.lerp(targetTheme.starHalo, lerpAlpha);
    inviteRing.uniforms.uColor.value.lerp(targetTheme.starHalo, lerpAlpha);
    gyroA.uniforms.uColorA.value.lerp(targetTheme.jewelA, lerpAlpha);
    gyroA.uniforms.uColorB.value.lerp(targetTheme.jewelD, lerpAlpha);
    gyroB.uniforms.uColorA.value.lerp(targetTheme.jewelB, lerpAlpha);
    gyroB.uniforms.uColorB.value.lerp(targetTheme.jewelC, lerpAlpha);
    wishUniforms.uCore.value.lerp(targetTheme.starCore, lerpAlpha);
    wishUniforms.uGold.value.lerp(targetTheme.starGold, lerpAlpha);
    wishUniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
    wishUniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
    wishUniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
    wishUniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
    wishUniforms.uSpectralMode.value += (targetTheme.spectralMode - wishUniforms.uSpectralMode.value) * lerpAlpha;
    for (let m = 0; m < METEOR_POOL; m++) {
      meteors[m].lineMat.uniforms.uColor.value.lerp(targetTheme.starCore, lerpAlpha);
    }
  }

  return {
    group,
    wishPoints,
    meteorGroup,
    hitTarget,
    triggerWish,
    update,
    applyTheme,
    getWishPulse: () => wishPulse,
    setPixelRatio: (pr) => {
      wishUniforms.uPixelRatio.value = pr;
      orbitDust.uniforms.uPixelRatio.value = pr;
      gyroA.uniforms.uPixelRatio.value = pr;
      gyroB.uniforms.uPixelRatio.value = pr;
    },
  };
}
