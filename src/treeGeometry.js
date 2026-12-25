import * as THREE from 'three';
import { NAME_GLYPH_DATA_URL, NAME_GLYPH_WIDTH, NAME_GLYPH_HEIGHT } from './nameGlyph.js';
import { FINALE_GLYPH_DATA_URL, FINALE_GLYPH_WIDTH, FINALE_GLYPH_HEIGHT } from './finaleGlyph.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadInlineImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * Draws either a baked FangZheng ShuTi inline PNG OR live dynamic calligraphy text onto a canvas
 * (so open-source GitHub users passing ?name=... or ?r3=... get crisp calligraphy for ANY text!).
 */
async function renderCalligraphyCanvas(text, bakedAsset) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (bakedAsset) {
    const img = await loadInlineImage(bakedAsset.dataUrl);
    canvas.width = bakedAsset.width;
    canvas.height = bakedAsset.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  // Dynamic open-source fallback for arbitrary Chinese/English text
  const W = 1400;
  const H = 360;
  canvas.width = W;
  canvas.height = H;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const len = Math.max(1, text.length);
  const fontSize = Math.max(88, Math.min(210, Math.floor(1100 / Math.max(3, len * 0.95))));
  ctx.font = `500 ${fontSize}px "FZShuTi", "STXingkai", "STKaiti", "Kaiti SC", "KaiTi", "Songti SC", "STSong", Georgia, serif`;
  ctx.fillText(text, W / 2, H / 2 + 8);
  return canvas;
}

/**
 * Samples a rendered calligraphy canvas into crisp 3D diamond-stardust coordinates + metadata
 */
async function sampleCalligraphyPoints({
  text,
  bakedAsset,
  totalCount,
  rand,
  worldWidth,
  centerY,
  coreRatio = 0.70,
  emberRatio = 0.16,
  tipStarBudget = 68,
}) {
  const canvas = await renderCalligraphyCanvas(text, bakedAsset);
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.getImageData(0, 0, W, H).data;

  const strokePixels = [];
  const edgePixels = [];

  const getAlpha = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return 0;
    return imgData[(y * W + x) * 4 + 3];
  };

  let minX = W;
  let maxX = 0;

  for (let y = 1; y < H - 1; y += 2) {
    for (let x = 1; x < W - 1; x += 2) {
      const a = getAlpha(x, y);
      if (a > 92) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        const isEdge =
          getAlpha(x - 2, y) < 120 ||
          getAlpha(x + 2, y) < 120 ||
          getAlpha(x, y - 2) < 120 ||
          getAlpha(x, y + 2) < 120;
        const pt = [x, y];
        strokePixels.push(pt);
        if (isEdge) edgePixels.push(pt);
      }
    }
  }

  const spanX = Math.max(1, maxX - minX);
  const midX = (minX + maxX) * 0.5;
  const scale = worldWidth / spanX;

  const positions = new Float32Array(totalCount * 3);
  const meta = new Float32Array(totalCount * 4);

  const coreCount = Math.floor(totalCount * coreRatio);
  const emberCount = Math.floor(totalCount * emberRatio);

  for (let i = 0; i < totalCount; i++) {
    const idx3 = i * 3;
    const idx4 = i * 4;

    if (i < coreCount && strokePixels.length > 0) {
      const pick = strokePixels[Math.floor(rand() * strokePixels.length)];
      let px = (pick[0] - midX + (rand() - 0.5) * 1.4) * scale;
      let py = -(pick[1] - H * 0.5 + (rand() - 0.5) * 1.4) * scale + centerY;
      let pz = (rand() - 0.5) * 0.22;
      const xNorm = Math.max(0, Math.min(1, (pick[0] - minX) / spanX));

      const isTipStar = i < tipStarBudget && edgePixels.length > 0 ? 1.0 : 0.0;
      if (isTipStar > 0.5) {
        const ep = edgePixels[Math.floor(rand() * edgePixels.length)];
        px = (ep[0] - midX) * scale;
        py = -(ep[1] - H * 0.5) * scale + centerY;
        pz = 0.06;
      }

      positions[idx3] = px;
      positions[idx3 + 1] = py;
      positions[idx3 + 2] = pz;

      meta[idx4] = 1.0;
      meta[idx4 + 1] = xNorm;
      meta[idx4 + 2] = isTipStar;
      meta[idx4 + 3] = rand();
    } else if (i < coreCount + emberCount && edgePixels.length > 0) {
      const pick = edgePixels[Math.floor(rand() * edgePixels.length)];
      const px = (pick[0] - midX + (rand() - 0.5) * 2.2) * scale;
      const py = -(pick[1] - H * 0.5 + (rand() - 0.5) * 2.2) * scale + centerY;
      const pz = (rand() - 0.5) * 0.30;
      const xNorm = Math.max(0, Math.min(1, (pick[0] - minX) / spanX));

      positions[idx3] = px;
      positions[idx3 + 1] = py;
      positions[idx3 + 2] = pz;

      meta[idx4] = 0.5;
      meta[idx4 + 1] = xNorm;
      meta[idx4 + 2] = 0.0;
      meta[idx4 + 3] = rand();
    } else {
      const ang = rand() * Math.PI * 2;
      const rx = 2.8 + rand() * 7.2;
      const ry = 1.4 + rand() * 3.8;
      positions[idx3] = Math.cos(ang) * rx;
      positions[idx3 + 1] = Math.sin(ang) * ry + centerY;
      positions[idx3 + 2] = (rand() - 0.5) * 5.2 - 1.2;

      meta[idx4] = 0.0;
      meta[idx4 + 1] = rand();
      meta[idx4 + 2] = 0.0;
      meta[idx4 + 3] = rand();
    }
  }

  return { positions, meta };
}

function sampleMilkyWayPoint(rand, isGarlandGold = false) {
  const inRiver = rand() < 0.87;
  if (inRiver) {
    const u = (rand() - 0.5) * 2.0;
    const along = Math.sign(u) * Math.pow(Math.abs(u), 0.76) * 14.5;
    const curveY = Math.sin(along * 0.22) * 0.9 + along * 0.17 - 0.35;
    const gauss1 = (rand() + rand() + rand()) / 3.0 - 0.5;
    const gauss2 = (rand() + rand() + rand()) / 3.0 - 0.5;
    const bandWidth = isGarlandGold ? 2.5 : 4.2 + Math.abs(along) * 0.14;
    const thicknessZ = isGarlandGold ? 3.2 : 5.8;

    return [
      along,
      curveY + gauss1 * bandWidth * 2.0,
      gauss2 * thicknessZ * 2.0 - 1.0 + Math.cos(along * 0.22) * 1.4,
    ];
  }
  return [
    (rand() - 0.5) * 28.0,
    (rand() - 0.5) * 15.0,
    (rand() - 0.5) * 14.0 - 2.0,
  ];
}

export function getTreeSilhouetteRadius(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const cone = 2.46 * Math.pow(1.0 - clamped * 0.965, 0.95);
  const flare = 0.18 * Math.pow(1.0 - clamped, 2.3);
  return cone + flare;
}

/**
 * Builds the unified 4-State Diamond Stardust Geometry:
 *   - position   : 3D Sculpted Diamond Christmas Tree
 *   - aGalaxyPos : Sweeping Full-Screen Milky Way River
 *   - aNamePos   : Living Calligraphy Name (default "初雪星河" or custom ?name=...)
 *   - aFinalePos : Secret Easter Egg 3D Golden Stardust Finale (default "还有  好久不见" or custom ?r3=...)
 */
export async function buildDiamondTreeData(isMobile, config) {
  const rand = mulberry32(20261225);

  const TREE_BOTTOM_Y = -2.42;
  const TREE_HEIGHT = 6.20;

  const pos = [];
  const gal = [];
  const params = []; // [role, sizeScale, phase, heightNorm]

  const density = isMobile ? 0.62 : 1.0;

  // 1. Continuous Lush Evergreen Diamond Volume
  const volumeCount = Math.round(22000 * density);
  for (let i = 0; i < volumeCount; i++) {
    const hNorm = 1.0 - Math.sqrt(rand());
    const baseR = getTreeSilhouetteRadius(hNorm);

    const angle = rand() * Math.PI * 2;
    const tierPhase = hNorm * 9.0;
    const tierFrac = tierPhase - Math.floor(tierPhase);
    const boughScallop = 0.86 + 0.17 * Math.pow(1.0 - tierFrac, 0.65);
    const branchLobe = 0.91 + 0.12 * Math.sin(angle * (7 + Math.floor((1.0 - hNorm) * 6)) + Math.floor(tierPhase) * 2.1);

    const maxR = baseR * boughScallop * branchLobe;
    const radialNorm = Math.pow(rand(), 0.55);
    const r = radialNorm * maxR;

    const droop = -0.22 * Math.pow(radialNorm, 1.7) * (1.0 - hNorm * 0.65);
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const y = TREE_BOTTOM_Y + hNorm * TREE_HEIGHT + droop + (rand() - 0.5) * 0.12;

    let shade = radialNorm * 0.72 + (1.0 - tierFrac) * 0.14;
    shade = Math.max(0.05, Math.min(0.84, shade + (rand() - 0.5) * 0.14));

    pos.push(x, y, z);
    const g = sampleMilkyWayPoint(rand, false);
    gal.push(g[0], g[1], g[2]);
    params.push(shade, 0.68 + rand() * 0.72, rand(), hNorm);
  }

  // 2. Sculpted Drooping Pine Boughs & Frost-Tipped Outer Fronds
  const boughTiers = 10;
  const basePtsPerBough = Math.round(180 * density);

  for (let tierIdx = 0; tierIdx < boughTiers; tierIdx++) {
    const hNorm = 0.035 + (tierIdx / (boughTiers - 1)) * 0.91;
    const tierY = TREE_BOTTOM_Y + hNorm * TREE_HEIGHT;
    const tierR = getTreeSilhouetteRadius(hNorm) * 1.04;
    const boughs = Math.round(14 - tierIdx * 0.85);
    const droopMax = 0.34 * (1.0 - hNorm * 0.65);
    const phaseOffset = tierIdx * 2.3999632;
    const pts = Math.max(55, Math.round(basePtsPerBough * (1.28 - hNorm * 0.78)));

    for (let b = 0; b < boughs; b++) {
      const ang = phaseOffset + (b / boughs) * Math.PI * 2 + (rand() - 0.5) * 0.20;
      const len = tierR * (0.88 + rand() * 0.18);
      const dirX = Math.cos(ang);
      const dirZ = Math.sin(ang);
      const perpX = -dirZ;
      const perpZ = dirX;

      for (let p = 0; p < pts; p++) {
        const u = 0.28 + Math.pow(rand(), 0.72) * 0.72;
        const along = u * len;
        const droopY = -droopMax * Math.pow(u, 1.55) + 0.05 * droopMax * Math.pow(u, 3.4);

        const frondEnv = Math.sin(Math.pow(u, 0.85) * Math.PI);
        const maxLat = (0.28 + 0.22 * (1.0 - hNorm)) * frondEnv;
        const lat = (rand() < 0.5 ? -1 : 1) * Math.pow(rand(), 0.72) * maxLat;

        const rDist = along + Math.abs(lat) * 0.28;
        const x = dirX * rDist + perpX * lat;
        const z = dirZ * rDist + perpZ * lat;
        const y = tierY + droopY - Math.abs(lat) * 0.18 + (rand() - 0.45) * 0.14;

        const shade = Math.min(0.85, 0.38 + u * 0.47 + (rand() - 0.5) * 0.10);

        pos.push(x, y, z);
        const g = sampleMilkyWayPoint(rand, false);
        gal.push(g[0], g[1], g[2]);
        params.push(shade, 0.66 + rand() * 0.68, rand(), hNorm);
      }
    }
  }

  // 3. Luminous Frost Crown Spire
  const spireCount = Math.round(950 * density);
  for (let i = 0; i < spireCount; i++) {
    const s = rand();
    const hNorm = 0.89 + s * 0.115;
    const y = TREE_BOTTOM_Y + hNorm * TREE_HEIGHT;
    const maxR = (1.0 - s) * 0.36;
    const r = Math.sqrt(rand()) * maxR;
    const ang = rand() * Math.PI * 2;

    pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
    const g = sampleMilkyWayPoint(rand, false);
    gal.push(g[0], g[1], g[2]);
    params.push(0.60 + (1.0 - s * 0.25) * 0.25, 0.70 + rand() * 0.55, rand(), Math.min(1, hNorm));
  }

  // 4. Twin Delicate Champagne-Gold Flowing Light Garlands
  const strands = 2;
  const turns = 5.6;
  const ribbonPerStrand = Math.round(3500 * density);

  for (let s = 0; s < strands; s++) {
    const offset = s * Math.PI;
    for (let i = 0; i < ribbonPerStrand; i++) {
      const t = i / ribbonPerStrand;
      const hNorm = 0.015 + t * 0.945;
      const angle = offset + t * turns * Math.PI * 2;
      const drape = Math.sin(angle * 4.5) * 0.055 * (1.0 - hNorm * 0.55);
      const rBase = getTreeSilhouetteRadius(hNorm) * 1.035 + 0.03;

      const r = rBase + (rand() - 0.5) * 0.10;
      const y = TREE_BOTTOM_Y + hNorm * TREE_HEIGHT + drape + (rand() - 0.5) * 0.095;

      pos.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const g = sampleMilkyWayPoint(rand, true);
      gal.push(g[0], g[1], g[2]);
      params.push(1.0, 0.65 + rand() * 0.72, rand(), hNorm);
    }
  }

  // 5. Micro Jewel & Fairy-Light 4-Point Diamond Star Glints
  const glintCount = isMobile ? 135 : 210;
  for (let i = 0; i < glintCount; i++) {
    const t = i / glintCount;
    const hNorm = 0.025 + Math.pow(t, 0.82) * 0.92;
    const onGarland = i % 2 === 0;
    const angle = onGarland
      ? (i % 4 === 0 ? 0 : Math.PI) + hNorm * turns * Math.PI * 2
      : i * 2.3999632 + (rand() - 0.5) * 0.35;

    const r = getTreeSilhouetteRadius(hNorm) * (onGarland ? 1.05 : 0.95 + rand() * 0.11);
    const y = TREE_BOTTOM_Y + hNorm * TREE_HEIGHT + (rand() - 0.5) * 0.14;

    pos.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const g = sampleMilkyWayPoint(rand, onGarland);
    gal.push(g[0], g[1], g[2]);
    params.push(2.0, 0.65 + rand() * 0.58, rand(), hNorm);
  }

  const totalCount = pos.length / 3;

  // 6. Sample Living Calligraphy Name (default "初雪星河" or custom ?name=...)
  const sampledName = await sampleCalligraphyPoints({
    text: config.name,
    bakedAsset: config.isDefaultName
      ? { dataUrl: NAME_GLYPH_DATA_URL, width: NAME_GLYPH_WIDTH, height: NAME_GLYPH_HEIGHT }
      : null,
    totalCount,
    rand,
    worldWidth: 8.0,
    centerY: 0.55,
    coreRatio: 0.70,
    emberRatio: 0.16,
    tipStarBudget: 68,
  });

  // 7. Sample Secret Easter Egg 3D Golden Stardust Finale ("还有  好久不见" or custom ?r3=...)
  const sampledFinale = await sampleCalligraphyPoints({
    text: config.easterEgg.reveals[2],
    bakedAsset: config.easterEgg.isDefaultFinale
      ? { dataUrl: FINALE_GLYPH_DATA_URL, width: FINALE_GLYPH_WIDTH, height: FINALE_GLYPH_HEIGHT }
      : null,
    totalCount,
    rand,
    worldWidth: 9.2,
    centerY: 0.55,
    coreRatio: 0.68,
    emberRatio: 0.18,
    tipStarBudget: 84,
  });

  // Prime-step permutations mix particles across tree tiers for silky vortex swirls
  const namePos = new Float32Array(totalCount * 3);
  const nameMeta = new Float32Array(totalCount * 4);
  const finalePos = new Float32Array(totalCount * 3);
  const finaleMeta = new Float32Array(totalCount * 4);

  const strideA = 7919;
  const strideB = 104729;
  for (let i = 0; i < totalCount; i++) {
    const srcA = (i * strideA) % totalCount;
    namePos[i * 3] = sampledName.positions[srcA * 3];
    namePos[i * 3 + 1] = sampledName.positions[srcA * 3 + 1];
    namePos[i * 3 + 2] = sampledName.positions[srcA * 3 + 2];
    nameMeta[i * 4] = sampledName.meta[srcA * 4];
    nameMeta[i * 4 + 1] = sampledName.meta[srcA * 4 + 1];
    nameMeta[i * 4 + 2] = sampledName.meta[srcA * 4 + 2];
    nameMeta[i * 4 + 3] = sampledName.meta[srcA * 4 + 3];

    const srcB = (i * strideB) % totalCount;
    finalePos[i * 3] = sampledFinale.positions[srcB * 3];
    finalePos[i * 3 + 1] = sampledFinale.positions[srcB * 3 + 1];
    finalePos[i * 3 + 2] = sampledFinale.positions[srcB * 3 + 2];
    finaleMeta[i * 4] = sampledFinale.meta[srcB * 4];
    finaleMeta[i * 4 + 1] = sampledFinale.meta[srcB * 4 + 1];
    finaleMeta[i * 4 + 2] = sampledFinale.meta[srcB * 4 + 2];
    finaleMeta[i * 4 + 3] = sampledFinale.meta[srcB * 4 + 3];
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aGalaxyPos', new THREE.Float32BufferAttribute(gal, 3));
  geometry.setAttribute('aNamePos', new THREE.Float32BufferAttribute(namePos, 3));
  geometry.setAttribute('aNameMeta', new THREE.Float32BufferAttribute(nameMeta, 4));
  geometry.setAttribute('aFinalePos', new THREE.Float32BufferAttribute(finalePos, 3));
  geometry.setAttribute('aFinaleMeta', new THREE.Float32BufferAttribute(finaleMeta, 4));
  geometry.setAttribute('aParams', new THREE.Float32BufferAttribute(params, 4));

  return {
    geometry,
    treeTopY: TREE_BOTTOM_Y + TREE_HEIGHT + 0.30,
    treeBottomY: TREE_BOTTOM_Y,
  };
}
