import * as THREE from 'three';

/**
 * Razor-Sharp Microscopic Deep-Space Starfield (properly gamma-encoded!)
 */
export function createBackgroundStarfield(isMobile, pixelRatio) {
  const count = isMobile ? 1450 : 2500;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);

  const palette = [
    new THREE.Color('#eef6ff'),
    new THREE.Color('#b8dcff'),
    new THREE.Color('#ffeec9'),
    new THREE.Color('#d9d4ff'),
  ];

  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(1.0 - v * 1.65);
    const r = 38 + Math.random() * 28;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const col = palette[i % palette.length];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    const isDiamond = i < Math.round(count * 0.025) ? 1.0 : 0.0;
    const size = isDiamond ? 22.0 + Math.random() * 14.0 : 3.6 + Math.random() * 5.8;

    params[i * 4] = size;
    params[i * 4 + 1] = Math.random() * Math.PI * 2;
    params[i * 4 + 2] = 0.7 + Math.random() * 1.9;
    params[i * 4 + 3] = isDiamond;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aStarColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aStarParams', new THREE.BufferAttribute(params, 4));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aStarColor;
      attribute vec4 aStarParams;
      uniform float uTime;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vIsDiamond;

      void main() {
        float size = aStarParams.x;
        float phase = aStarParams.y;
        float speed = aStarParams.z;
        float isDiamond = aStarParams.w;

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.45 + 0.55 * sin(uTime * speed + phase);
        float ptSize = size * mix(0.8, 1.2, twinkle) * uPixelRatio * (24.0 / max(-mvPosition.z, 10.0));
        gl_PointSize = clamp(ptSize, 1.1, isDiamond > 0.5 ? 16.0 * uPixelRatio : 3.4 * uPixelRatio);

        vColor = aStarColor * mix(0.75, 1.15, isDiamond);
        vAlpha = twinkle * mix(0.50, 0.90, isDiamond);
        vIsDiamond = isDiamond;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      varying float vIsDiamond;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float edgeMask = smoothstep(0.48, 0.10, dist);
        float shape;
        if (vIsDiamond > 0.5) {
          float core = smoothstep(0.22, 0.0, dist);
          float rayH = exp(-abs(uv.y) * 36.0) * exp(-abs(uv.x) * 4.8);
          float rayV = exp(-abs(uv.x) * 36.0) * exp(-abs(uv.y) * 4.8);
          shape = clamp(core + (rayH + rayV) * 0.72, 0.0, 1.0) * edgeMask;
        } else {
          shape = smoothstep(0.46, 0.08, dist);
        }

        gl_FragColor = vec4(vColor, shape * vAlpha);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    update(elapsed) {
      uniforms.uTime.value = elapsed;
      points.rotation.y = elapsed * 0.005;
    },
    setPixelRatio(pr) {
      uniforms.uPixelRatio.value = pr;
    },
  };
}
