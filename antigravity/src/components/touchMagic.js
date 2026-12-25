import * as THREE from 'three';

/**
 * Fingertip Stardust Trail System
 * Emits ultra-fine champagne-gold & glacier-blue stardust motes wherever the finger or mouse glides,
 * drifting softly downward with diamond sparkle.
 */
export function createTouchMagicTrail(initialTheme, isMobile, pixelRatio) {
  const MAX_PARTICLES = isMobile ? 180 : 300;
  const positions = new Float32Array(MAX_PARTICLES * 3);
  const velocities = new Float32Array(MAX_PARTICLES * 3);
  const life = new Float32Array(MAX_PARTICLES);
  const maxLife = new Float32Array(MAX_PARTICLES);
  const sizes = new Float32Array(MAX_PARTICLES);
  const colorMix = new Float32Array(MAX_PARTICLES);

  for (let i = 0; i < MAX_PARTICLES; i++) {
    positions[i * 3 + 1] = -999;
    life[i] = 1.0;
    maxLife[i] = 1.0;
    sizes[i] = 1.0;
    colorMix[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));

  const uniforms = {
    uPixelRatio: { value: pixelRatio },
    uGold: { value: initialTheme.garlandCore.clone() },
    uFrost: { value: initialTheme.treeMid.clone() },
    uSpectralMode: { value: initialTheme.spectralMode },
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
      attribute float aSize;
      attribute float aColorMix;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vColorMix;

      void main() {
        vLife = aLife;
        vColorMix = aColorMix;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float env = sin(clamp(aLife, 0.0, 1.0) * 3.14159265);
        gl_PointSize = clamp(42.0 * aSize * env * uPixelRatio * (1.0 / max(-mvPosition.z, 1.4)), 0.0, 12.0 * uPixelRatio);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uGold;
      uniform vec3 uFrost;
      uniform float uSpectralMode;
      uniform vec3 uJewelA;
      uniform vec3 uJewelB;
      uniform vec3 uJewelC;
      uniform vec3 uJewelD;
      varying float vLife;
      varying float vColorMix;

      void main() {
        if (vLife <= 0.001 || vLife >= 0.999) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.48, 0.08, dist);
        float core = smoothstep(0.24, 0.0, dist);
        float rayH = exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 5.2) * 0.72;
        float rayV = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 5.2) * 0.72;
        float shape = clamp(core + rayH + rayV, 0.0, 1.0) * edgeMask;

        float alpha = pow(1.0 - vLife, 1.35) * smoothstep(0.0, 0.12, vLife);
        vec3 classicCol = mix(uGold, uFrost, vColorMix) * 1.22;
        vec3 gCol = vColorMix < 0.25 ? uJewelA : (vColorMix < 0.50 ? uJewelB : (vColorMix < 0.75 ? uJewelC : uJewelD));
        vec3 specCol = mix(gCol, vec3(1.0), core * 0.45) * 1.25;
        vec3 col = mix(classicCol, specCol, uSpectralMode);
        gl_FragColor = vec4(col, shape * alpha * 0.94);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  let cursor = 0;
  let activeCount = 0;

  function emit(worldPos, burstCount = 3) {
    for (let k = 0; k < burstCount; k++) {
      const i = cursor;
      cursor = (cursor + 1) % MAX_PARTICLES;

      positions[i * 3] = worldPos.x + (Math.random() - 0.5) * 0.16;
      positions[i * 3 + 1] = worldPos.y + (Math.random() - 0.5) * 0.16;
      positions[i * 3 + 2] = worldPos.z + (Math.random() - 0.5) * 0.16;

      velocities[i * 3] = (Math.random() - 0.5) * 0.55;
      velocities[i * 3 + 1] = 0.15 + Math.random() * 0.45;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.55;

      life[i] = 0.002;
      maxLife[i] = 0.72 + Math.random() * 0.80;
      sizes[i] = 0.62 + Math.random() * 0.98;
      colorMix[i] = Math.random();
      activeCount = MAX_PARTICLES;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aLife.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aColorMix.needsUpdate = true;
  }

  function update(dt, zeroG = 0.25) {
    if (activeCount === 0) return;
    let anyAlive = false;
    // Anti-gravity fingertip stardust floats UPWARD as zeroG rises!
    const accelY = THREE.MathUtils.lerp(-0.45, 0.62, zeroG);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (life[i] < 1.0) {
        anyAlive = true;
        life[i] += dt / maxLife[i];
        if (life[i] >= 1.0) {
          life[i] = 1.0;
          positions[i * 3 + 1] = -999;
          continue;
        }
        const idx = i * 3;
        velocities[idx + 1] += dt * accelY;
        velocities[idx] *= 1.0 - dt * 1.1;
        velocities[idx + 2] *= 1.0 - dt * 1.1;

        positions[idx] += velocities[idx] * dt;
        positions[idx + 1] += velocities[idx + 1] * dt;
        positions[idx + 2] += velocities[idx + 2] * dt;
      }
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aLife.needsUpdate = true;
    if (!anyAlive) activeCount = 0;
  }

  function applyTheme(targetTheme, lerpAlpha) {
    uniforms.uGold.value.lerp(targetTheme.garlandCore, lerpAlpha);
    uniforms.uFrost.value.lerp(targetTheme.treeMid, lerpAlpha);
    uniforms.uJewelA.value.lerp(targetTheme.jewelA, lerpAlpha);
    uniforms.uJewelB.value.lerp(targetTheme.jewelB, lerpAlpha);
    uniforms.uJewelC.value.lerp(targetTheme.jewelC, lerpAlpha);
    uniforms.uJewelD.value.lerp(targetTheme.jewelD, lerpAlpha);
    uniforms.uSpectralMode.value += (targetTheme.spectralMode - uniforms.uSpectralMode.value) * lerpAlpha;
  }

  return {
    points,
    emit,
    update,
    applyTheme,
    setPixelRatio: (pr) => {
      uniforms.uPixelRatio.value = pr;
    },
  };
}
