import * as THREE from 'three';

/**
 * Antigravity Zero-G Luxury Prism Fireworks System
 * In Antigravity mode, bursts blossom into suspended weightless Google 4-color luxury prism
 * chrysanthemums that hover & drift softly instead of dropping rapidly!
 */
export function createLuxuryFireworksSystem(initialTheme, isMobile, pixelRatio) {
  const MAX_BURSTS = 6;
  const RAYS_PER_BURST = isMobile ? 84 : 124;
  const TRAIL_LEN = 7;
  const VERTS_PER_BURST = RAYS_PER_BURST * TRAIL_LEN;
  const TOTAL_VERTS = MAX_BURSTS * VERTS_PER_BURST;

  const TOTAL_RAYS = MAX_BURSTS * RAYS_PER_BURST;
  const rayPos = new Float32Array(TOTAL_RAYS * 3);
  const rayVel = new Float32Array(TOTAL_RAYS * 3);
  const rayLife = new Float32Array(TOTAL_RAYS);
  const rayMaxLife = new Float32Array(TOTAL_RAYS);
  const rayHue = new Float32Array(TOTAL_RAYS);
  const raySize = new Float32Array(TOTAL_RAYS);

  const positions = new Float32Array(TOTAL_VERTS * 3);
  const lifeAttr = new Float32Array(TOTAL_VERTS);
  const trailFracAttr = new Float32Array(TOTAL_VERTS);
  const sizeAttr = new Float32Array(TOTAL_VERTS);
  const hueAttr = new Float32Array(TOTAL_VERTS);

  for (let r = 0; r < TOTAL_RAYS; r++) {
    rayLife[r] = 1.0;
    rayMaxLife[r] = 1.0;
    rayPos[r * 3 + 1] = -999;
    for (let t = 0; t < TRAIL_LEN; t++) {
      const v = r * TRAIL_LEN + t;
      positions[v * 3 + 1] = -999;
      lifeAttr[v] = 1.0;
      trailFracAttr[v] = 1.0 - t / TRAIL_LEN;
      sizeAttr[v] = 1.0;
      hueAttr[v] = 0.0;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aLife', new THREE.BufferAttribute(lifeAttr, 1));
  geometry.setAttribute('aTrailFrac', new THREE.BufferAttribute(trailFracAttr, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizeAttr, 1));
  geometry.setAttribute('aHueMix', new THREE.BufferAttribute(hueAttr, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uSpectralMode: { value: initialTheme.spectralMode },
    uGold: { value: initialTheme.garlandCore.clone() },
    uAmber: { value: initialTheme.garlandGold.clone() },
    uJewelA: { value: initialTheme.jewelA.clone() },
    uJewelB: { value: initialTheme.jewelB.clone() },
    uJewelC: { value: initialTheme.jewelC.clone() },
    uJewelD: { value: initialTheme.jewelD.clone() },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aTrailFrac;
      attribute float aSize;
      attribute float aHueMix;

      uniform float uTime;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vTrailFrac;
      varying float vHueMix;
      varying float vTwinkle;

      void main() {
        vLife = aLife;
        vTrailFrac = aTrailFrac;
        vHueMix = aHueMix;
        vTwinkle = 0.72 + 0.28 * sin(uTime * 16.0 + aSize * 41.0 + position.x * 6.0);

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float lifeEnv = pow(1.0 - clamp(aLife, 0.0, 1.0), 0.40) * smoothstep(0.0, 0.03, aLife);
        float headBoost = aTrailFrac > 0.90 ? 1.92 : (0.62 + aTrailFrac * 0.58);
        float ptSize = 88.0 * aSize * headBoost * lifeEnv * uPixelRatio * (1.0 / max(-mvPosition.z, 1.4));
        gl_PointSize = clamp(ptSize, 0.0, 24.0 * uPixelRatio);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSpectralMode;
      uniform vec3 uGold;
      uniform vec3 uAmber;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;

      varying float vLife;
      varying float vTrailFrac;
      varying float vHueMix;
      varying float vTwinkle;

      void main() {
        if (vLife <= 0.001 || vLife >= 0.999) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.49, 0.06, dist);
        float isHead = step(0.88, vTrailFrac);
        float pinhole = smoothstep(0.11, 0.0, dist) * isHead;
        float core = smoothstep(0.30, 0.0, dist) * 1.10;
        float rayH = exp(-abs(uv.y) * 30.0) * exp(-abs(uv.x) * 3.8) * 0.96 * isHead;
        float rayV = exp(-abs(uv.x) * 30.0) * exp(-abs(uv.y) * 3.8) * 0.96 * isHead;
        float shape = clamp(core + rayH + rayV, 0.0, 1.0) * edgeMask;

        vec3 classicBase = mix(uGold, uJewelA, vHueMix * 0.65);
        vec3 classicCol = mix(uAmber, classicBase * 1.45, vTrailFrac);

        // Jewel-vivid Google 4-color prism chrysanthemum: pure saturated Blue/Gold/Red/Green rays + pinpoint white diamond heart!
        vec3 gCol = vHueMix < 0.25 ? uJewelA : (vHueMix < 0.50 ? uJewelB : (vHueMix < 0.75 ? uJewelC : uJewelD));
        vec3 specCol = mix(gCol * 1.25, gCol * 1.58, vTrailFrac);
        specCol = mix(specCol, vec3(1.0), pinhole * 0.62);

        vec3 col = mix(classicCol, specCol, uSpectralMode);
        col = mix(col, mix(uAmber, gCol * 1.15, uSpectralMode), smoothstep(0.62, 0.98, vLife));

        float alpha = pow(1.0 - vLife, 1.02) * smoothstep(0.0, 0.035, vLife) * pow(vTrailFrac, 1.02) * vTwinkle;
        gl_FragColor = vec4(col, shape * alpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  const rockets = [];
  let nextSlot = 0;
  let anyActive = false;

  function triggerBurstAt(center, scale = 1.0) {
    const slot = nextSlot;
    nextSlot = (nextSlot + 1) % MAX_BURSTS;
    const baseRay = slot * RAYS_PER_BURST;

    for (let k = 0; k < RAYS_PER_BURST; k++) {
      const r = baseRay + k;
      const yUnit = 1.0 - (k / Math.max(1, RAYS_PER_BURST - 1)) * 2.0;
      const radAtY = Math.sqrt(Math.max(0, 1.0 - yUnit * yUnit));
      const goldenTheta = k * 2.3999632 + (Math.random() - 0.5) * 0.24;

      const isOuter = k % 4 !== 0;
      const speed = (isOuter ? 4.4 + Math.random() * 1.4 : 2.1 + Math.random() * 0.9) * scale;

      rayPos[r * 3] = center.x;
      rayPos[r * 3 + 1] = center.y;
      rayPos[r * 3 + 2] = center.z;

      rayVel[r * 3] = Math.cos(goldenTheta) * radAtY * speed;
      rayVel[r * 3 + 1] = yUnit * speed + 0.55;
      rayVel[r * 3 + 2] = Math.sin(goldenTheta) * radAtY * speed;

      rayLife[r] = 0.002;
      rayMaxLife[r] = isOuter ? 3.6 + Math.random() * 1.0 : 2.7 + Math.random() * 0.8;
      raySize[r] = isOuter ? 1.05 + Math.random() * 0.62 : 0.82 + Math.random() * 0.45;
      // Distinct dual-ring Google 4-color sculpture per burst (outer chrysanthemum + contrasting jewel heart!)
      const palettePairs = [
        [0.12, 0.37], // Sapphire Blue outer + Solar Gold heart
        [0.62, 0.37], // Ruby Coral outer + Solar Gold heart
        [0.87, 0.12], // Quantum Emerald outer + Sapphire Blue heart
        [(k % 4) * 0.25 + 0.12, ((k + 2) % 4) * 0.25 + 0.12], // Grand 4-Color Google Prism Burst!
      ];
      const pair = palettePairs[slot % palettePairs.length];
      rayHue[r] = isOuter ? pair[0] : pair[1];

      for (let t = 0; t < TRAIL_LEN; t++) {
        const v = r * TRAIL_LEN + t;
        positions[v * 3] = center.x;
        positions[v * 3 + 1] = center.y;
        positions[v * 3 + 2] = center.z;
        lifeAttr[v] = 0.002;
        sizeAttr[v] = raySize[r];
        hueAttr[v] = rayHue[r];
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aLife.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aHueMix.needsUpdate = true;
    anyActive = true;
  }

  function launchAt(targetWorldPos, delaySec = 0, scale = 1.0, onBloom = null) {
    rockets.push({
      target: targetWorldPos.clone(),
      delay: delaySec,
      scale,
      onBloom,
    });
    anyActive = true;
  }

  let trailAccum = 0;

  function update(dt, elapsed, zeroG = 0.25) {
    uniforms.uTime.value = elapsed;

    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].delay -= dt;
      if (rockets[i].delay <= 0) {
        const rk = rockets.splice(i, 1)[0];
        triggerBurstAt(rk.target, rk.scale);
        if (rk.onBloom) rk.onBloom();
      }
    }

    if (!anyActive && rockets.length === 0) return;

    trailAccum += dt;
    const shiftTrail = trailAccum >= 0.022;
    if (shiftTrail) trailAccum = 0;

    let stillAlive = rockets.length > 0;
    const drag = Math.exp(-dt * 1.45);
    // Under full Anti-Gravity, firework sparks suspend almost weightlessly with gentle upward float!
    const gravityY = THREE.MathUtils.lerp(-1.15, 0.22, zeroG);

    for (let r = 0; r < TOTAL_RAYS; r++) {
      if (rayLife[r] < 1.0) {
        stillAlive = true;
        rayLife[r] += dt / rayMaxLife[r];
        const baseV = r * TRAIL_LEN;

        if (rayLife[r] >= 1.0) {
          rayLife[r] = 1.0;
          for (let t = 0; t < TRAIL_LEN; t++) {
            positions[(baseV + t) * 3 + 1] = -999;
            lifeAttr[baseV + t] = 1.0;
          }
          continue;
        }

        const r3 = r * 3;
        rayVel[r3] *= drag;
        rayVel[r3 + 1] = rayVel[r3 + 1] * drag + dt * gravityY;
        rayVel[r3 + 2] *= drag;

        rayPos[r3] += rayVel[r3] * dt;
        rayPos[r3 + 1] += rayVel[r3 + 1] * dt;
        rayPos[r3 + 2] += rayVel[r3 + 2] * dt;

        if (shiftTrail) {
          for (let t = TRAIL_LEN - 1; t >= 1; t--) {
            const dst = (baseV + t) * 3;
            const src = (baseV + t - 1) * 3;
            positions[dst] = positions[src];
            positions[dst + 1] = positions[src + 1];
            positions[dst + 2] = positions[src + 2];
          }
        }

        positions[baseV * 3] = rayPos[r3];
        positions[baseV * 3 + 1] = rayPos[r3 + 1];
        positions[baseV * 3 + 2] = rayPos[r3 + 2];

        for (let t = 0; t < TRAIL_LEN; t++) {
          lifeAttr[baseV + t] = rayLife[r];
        }
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aLife.needsUpdate = true;
    anyActive = stillAlive;
  }

  function applyTheme(targetTheme, lerpAlpha) {
    uniforms.uGold.value.lerp(targetTheme.garlandCore, lerpAlpha);
    uniforms.uAmber.value.lerp(targetTheme.garlandGold, lerpAlpha);
    uniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
    uniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
    uniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
    uniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
    uniforms.uSpectralMode.value += (targetTheme.spectralMode - uniforms.uSpectralMode.value) * lerpAlpha;
  }

  return {
    points,
    launchAt,
    update,
    applyTheme,
    setPixelRatio: (pr) => {
      uniforms.uPixelRatio.value = pr;
    },
  };
}
