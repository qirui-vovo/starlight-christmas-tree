import * as THREE from 'three';

/**
 * True 3D Symmetric Faceted Bethlehem Crystal Star
 * Builds two perpendicular 8-ray faceted crystal planes (XY + ZY) sharing the tall vertical spire,
 * so the horizontal golden rays ALWAYS look radiant and proportional from every 360° angle!
 */
function buildSymmetricBethlehemStarGeometry() {
  const positions = [];
  const colors = [];

  const tipTop = 0.50;
  const tipBottom = 0.44;
  const tipSide = 0.38;
  const tipDiag = 0.19;
  const inner = 0.064;
  const halfThick = 0.072;

  const cCenter = new THREE.Color('#ffffff');
  const cFacetBright = new THREE.Color('#fff3d1');
  const cFacetGold = new THREE.Color('#e8b85e');

  function addStarPlane(rotateY90) {
    const numTips = 8;
    const ring = [];
    for (let i = 0; i < numTips * 2; i++) {
      const angle = (i / (numTips * 2)) * Math.PI * 2 + Math.PI / 2;
      let r;
      if (i % 2 === 0) {
        const tipIdx = i / 2;
        if (tipIdx === 0) r = tipTop;
        else if (tipIdx === 4) r = tipBottom;
        else if (tipIdx === 2 || tipIdx === 6) r = tipSide;
        else r = tipDiag;
      } else {
        r = inner;
      }
      const vx = Math.cos(angle) * r;
      const vy = Math.sin(angle) * r;
      ring.push(rotateY90 ? new THREE.Vector3(0, vy, vx) : new THREE.Vector3(vx, vy, 0));
    }

    const apexA = rotateY90 ? new THREE.Vector3(halfThick, 0, 0) : new THREE.Vector3(0, 0, halfThick);
    const apexB = rotateY90 ? new THREE.Vector3(-halfThick, 0, 0) : new THREE.Vector3(0, 0, -halfThick);

    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const isEven = i % 2 === 0;
      const cA = isEven ? cFacetBright : cFacetGold;
      const cB = isEven ? cFacetGold : cFacetBright;

      positions.push(apexA.x, apexA.y, apexA.z, a.x, a.y, a.z, b.x, b.y, b.z);
      colors.push(cCenter.r, cCenter.g, cCenter.b, cA.r, cA.g, cA.b, cB.r, cB.g, cB.b);

      positions.push(apexB.x, apexB.y, apexB.z, b.x, b.y, b.z, a.x, a.y, a.z);
      colors.push(cCenter.r, cCenter.g, cCenter.b, cB.r, cB.g, cB.b, cA.r, cA.g, cA.b);
    }
  }

  addStarPlane(false);
  addStarPlane(true);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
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
        float core = exp(-dist * 12.0) * 0.72;
        float glow = exp(-dist * 6.5) * 0.28;

        float rayV = exp(-abs(uv.x) * 58.0) * exp(-abs(uv.y) * 5.0) * 0.65;
        float rayH = exp(-abs(uv.y) * 58.0) * exp(-abs(uv.x) * 5.5) * 0.58;

        float intensity = clamp((core + glow + rayV + rayH) * (breathe + uBurst * 1.25), 0.0, 1.4) * edgeMask;
        vec3 col = mix(uHalo, uCore, clamp(core + rayV * 0.65, 0.0, 1.0));
        gl_FragColor = vec4(col, intensity * uOpacity);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), material);
  return { mesh, uniforms };
}

function createOrbitingStarDust(initialTheme, pixelRatio) {
  const count = 52;
  const pos = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const rad = 0.25 + Math.random() * 0.44;
    const ang = Math.random() * Math.PI * 2;
    const yOff = (Math.random() - 0.5) * 0.50;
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
  group.position.set(0, topY, 0);

  const starGeo = buildSymmetricBethlehemStarGeometry();
  const starMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    color: initialTheme.starCore.clone(),
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  group.add(starMesh);

  const halo = createStarHaloBillboard(initialTheme);
  group.add(halo.mesh);

  const orbitDust = createOrbitingStarDust(initialTheme, pixelRatio);
  group.add(orbitDust.points);

  const inviteRing = createInvitationRing(initialTheme);
  group.add(inviteRing.mesh);

  const hitTarget = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitTarget.name = 'top-star-hitbox';
  group.add(hitTarget);

  // Wishing-Star Cascading Fine Champagne Stardust Fountain (280 blazing crisp sparks!)
  const WISH_COUNT = 280;
  const wishPositions = new Float32Array(WISH_COUNT * 3);
  const wishVelocities = new Float32Array(WISH_COUNT * 3);
  const wishLife = new Float32Array(WISH_COUNT);
  const wishMaxLife = new Float32Array(WISH_COUNT);
  const wishSizes = new Float32Array(WISH_COUNT);

  for (let i = 0; i < WISH_COUNT; i++) {
    wishPositions[i * 3 + 1] = -999;
    wishLife[i] = 1.0;
    wishMaxLife[i] = 1.0;
    wishSizes[i] = 0.7 + Math.random() * 0.9;
  }

  const wishGeo = new THREE.BufferGeometry();
  wishGeo.setAttribute('position', new THREE.BufferAttribute(wishPositions, 3));
  wishGeo.setAttribute('aLife', new THREE.BufferAttribute(wishLife, 1));
  wishGeo.setAttribute('aSize', new THREE.BufferAttribute(wishSizes, 1));

  const wishUniforms = {
    uPixelRatio: { value: pixelRatio },
    uCore: { value: initialTheme.starCore.clone() },
    uGold: { value: initialTheme.starGold.clone() },
  };

  const wishMat = new THREE.ShaderMaterial({
    uniforms: wishUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSize;
      uniform float uPixelRatio;
      varying float vLife;

      void main() {
        vLife = aLife;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float fadeSize = sin(clamp(aLife, 0.0, 1.0) * 3.14159265);
        gl_PointSize = clamp(56.0 * aSize * fadeSize * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0)), 0.0, 16.0 * uPixelRatio);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCore;
      uniform vec3 uGold;
      varying float vLife;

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
        vec3 col = mix(uGold, uCore, clamp(core, 0.0, 1.0)) * 1.35;
        gl_FragColor = vec4(col, shape * alpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const wishPoints = new THREE.Points(wishGeo, wishMat);
  wishPoints.frustumCulled = false;

  // Shooting-Star Meteors across Obsidian Night Sky (pool of 7 glowing tapered trails)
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
        wishVelocities[i * 3 + 1] = Math.sin(phi) * speed + 0.3;
        wishVelocities[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * speed;
        wishMaxLife[i] = 1.2 + Math.random() * 0.8;
      } else {
        const speed = 0.8 + Math.random() * 1.9;
        wishVelocities[i * 3] = Math.cos(theta) * speed;
        wishVelocities[i * 3 + 1] = 0.65 + Math.random() * 1.5;
        wishVelocities[i * 3 + 2] = Math.sin(theta) * speed;
        wishMaxLife[i] = 2.6 + Math.random() * 1.9;
      }
      wishLife[i] = 0.002;
    }

    wishGeo.attributes.position.needsUpdate = true;
    wishGeo.attributes.aLife.needsUpdate = true;

    // Immediately launch 5 bright shooting stars!
    for (let m = 0; m < 5; m++) {
      launchMeteor(meteors[m], m * 0.14, m % 2 === 0 ? -1 : 1);
    }
  }

  let ambientMeteorTimer = 8.0;

  function update(dt, elapsed, weights, revealValue, ceremonyDim = 0) {
    // weights: x = Name, y = Tree, z = Milky Way, w = Secret 3D Finale
    const wName = weights.x;
    const wTree = weights.y;
    const wGal = weights.z;
    const wFin = weights.w || 0;

    starMesh.rotation.y = elapsed * 0.36;

    // Hidden cleanly during Name & 3D Finale calligraphy; radiant on Tree apex & hovering over Milky Way
    const stageVis = THREE.MathUtils.clamp(wTree + wGal * 0.95, 0, 1) * revealValue * (1.0 - ceremonyDim * 0.65);
    const pulseScale = 1.0 + burstFlash * 0.30;
    const starScale = stageVis * pulseScale * (wTree * 1.0 + wGal * 0.92 + (wName + wFin) * 0.01);

    starMesh.visible = stageVis > 0.02;
    starMesh.scale.setScalar(Math.max(0.001, starScale));

    // Smooth vertical position across stages
    const targetY = topY * wTree + 2.45 * wGal + 2.85 * (wName + wFin);
    group.position.y = targetY + Math.sin(elapsed * 1.25) * 0.03;

    halo.uniforms.uTime.value = elapsed;
    halo.uniforms.uBurst.value = burstFlash;
    halo.uniforms.uOpacity.value = stageVis;
    halo.mesh.scale.setScalar(1.0 + burstFlash * 0.42);
    halo.mesh.visible = stageVis > 0.02;

    orbitDust.uniforms.uTime.value = elapsed;
    orbitDust.uniforms.uOpacity.value = stageVis;
    orbitDust.points.visible = stageVis > 0.02;

    // Subtle invitation pulse every 5.8s in Tree mode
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
          wishVelocities[idx + 1] -= dt * 1.22;
          wishVelocities[idx] *= 1.0 - dt * 0.44;
          wishVelocities[idx + 2] *= 1.0 - dt * 0.44;

          const swirl = 0.85 * dt;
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
    starMat.color.lerp(targetTheme.starCore, lerpAlpha);
    halo.uniforms.uCore.value.lerp(targetTheme.starCore, lerpAlpha);
    halo.uniforms.uHalo.value.lerp(targetTheme.starHalo, lerpAlpha);
    orbitDust.uniforms.uColor.value.lerp(targetTheme.starHalo, lerpAlpha);
    inviteRing.uniforms.uColor.value.lerp(targetTheme.starHalo, lerpAlpha);
    wishUniforms.uCore.value.lerp(targetTheme.starCore, lerpAlpha);
    wishUniforms.uGold.value.lerp(targetTheme.starGold, lerpAlpha);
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
    },
  };
}
