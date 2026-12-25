import * as THREE from 'three';

/**
 * Antigravity Special Edition — Haute-Joaillerie Spectral Palettes
 * Theme 0 ('antigravity'): Google / Antigravity Logo 4-Color Luxury Prism Edition
 *   - Sapphire Cobalt & Liquid Silver sculpted diamond silhouette
 *   - Refracted Google Blue (#4285F4), Coral Red (#EA4335), Warm Gold (#FBBC05), Emerald Green (#34A853)
 *     in the 4-point faceted jewels, twin spectral garlands, orbital planetary rings, and polar aurora!
 */
export const THEMES = [
  {
    id: 'antigravity',
    spectralMode: 1.0,
    skyCenter: new THREE.Color('#07142e'),
    skyEdge: new THREE.Color('#02050c'),
    auroraA: new THREE.Color('#2d74eb'), // Google Sapphire Blue
    auroraB: new THREE.Color('#27a85a'), // Google Quantum Emerald
    auroraC: new THREE.Color('#fbbc05'), // Google Warm Gold
    auroraD: new THREE.Color('#e8483c'), // Google Coral Red

    treeDeep: new THREE.Color('#1946ab'),
    treeMid: new THREE.Color('#4c94ff'),
    treeFrost: new THREE.Color('#f0f7ff'),
    treeGold: new THREE.Color('#ffe07a'),

    namePrimary: new THREE.Color('#f2f8ff'),
    nameAccent: new THREE.Color('#ffd766'),

    garlandCore: new THREE.Color('#ffe48a'),
    garlandGold: new THREE.Color('#fbbc05'),

    // Iconic Google 4-Color Luxury Cut Jewels (calibrated to stay saturated under ACES Filmic!)
    jewelA: new THREE.Color('#2f7cff'), // Google Sapphire Blue (#4285F4 deepened for ACES)
    jewelB: new THREE.Color('#ffbe0b'), // Google Solar Gold (#FBBC05)
    jewelC: new THREE.Color('#ff3b30'), // Google Ruby Coral (#EA4335)
    jewelD: new THREE.Color('#1fc964'), // Google Quantum Emerald (#34A853)

    starCore: new THREE.Color('#ffffff'),
    starGold: new THREE.Color('#ffd452'),
    starHalo: new THREE.Color('#8ec0ff'),

    ringInner: new THREE.Color('#70adff'),
    ringOuter: new THREE.Color('#ffe282'),
    snowColor: new THREE.Color('#edf6ff'),

    orbGradient:
      'conic-gradient(from 38deg, #4285f4 0deg 95deg, #34a853 95deg 185deg, #fbbc05 185deg 272deg, #ea4335 272deg 360deg)',
    orbGlow: '0 0 12px rgba(66, 133, 244, 0.85), 0 0 20px rgba(251, 188, 5, 0.34)',
  },
  {
    id: 'frost',
    spectralMode: 0.0,
    skyCenter: new THREE.Color('#091834'),
    skyEdge: new THREE.Color('#02050d'),
    auroraA: new THREE.Color('#1d69b8'),
    auroraB: new THREE.Color('#394aa8'),
    auroraC: new THREE.Color('#ffe08c'),
    auroraD: new THREE.Color('#5fb2ff'),

    treeDeep: new THREE.Color('#1c4d96'),
    treeMid: new THREE.Color('#5fb2ff'),
    treeFrost: new THREE.Color('#f0f8ff'),
    treeGold: new THREE.Color('#ffe09c'),

    namePrimary: new THREE.Color('#e6f4ff'),
    nameAccent: new THREE.Color('#ffdca0'),

    garlandCore: new THREE.Color('#ffe08c'),
    garlandGold: new THREE.Color('#f5a832'),

    jewelA: new THREE.Color('#5cb8ff'),
    jewelB: new THREE.Color('#ffbe45'),
    jewelC: new THREE.Color('#ffffff'),
    jewelD: new THREE.Color('#9ad8ff'),

    starCore: new THREE.Color('#fffaf0'),
    starGold: new THREE.Color('#f5cc78'),
    starHalo: new THREE.Color('#ffe19e'),

    ringInner: new THREE.Color('#f5d596'),
    ringOuter: new THREE.Color('#9ad2ff'),
    snowColor: new THREE.Color('#eef7ff'),

    orbGradient: 'radial-gradient(circle at 32% 30%, #f8fcff 0%, #5fb4ff 48%, #f2c97e 100%)',
    orbGlow: '0 0 11px rgba(125, 200, 255, 0.75)',
  },
  {
    id: 'rose',
    spectralMode: 0.0,
    skyCenter: new THREE.Color('#1c0b2e'),
    skyEdge: new THREE.Color('#05020a'),
    auroraA: new THREE.Color('#8f3b84'),
    auroraB: new THREE.Color('#464ca8'),
    auroraC: new THREE.Color('#ffd9ad'),
    auroraD: new THREE.Color('#ff7eb8'),

    treeDeep: new THREE.Color('#6e246a'),
    treeMid: new THREE.Color('#e87ebe'),
    treeFrost: new THREE.Color('#fff2fa'),
    treeGold: new THREE.Color('#ffe0c2'),

    namePrimary: new THREE.Color('#ffeff8'),
    nameAccent: new THREE.Color('#ffcaa8'),

    garlandCore: new THREE.Color('#ffd9ad'),
    garlandGold: new THREE.Color('#ff9f5e'),

    jewelA: new THREE.Color('#ff7eb8'),
    jewelB: new THREE.Color('#ffbd66'),
    jewelC: new THREE.Color('#ffffff'),
    jewelD: new THREE.Color('#d29eff'),

    starCore: new THREE.Color('#fff6ee'),
    starGold: new THREE.Color('#ffc296'),
    starHalo: new THREE.Color('#ffd9bf'),

    ringInner: new THREE.Color('#f7d0a3'),
    ringOuter: new THREE.Color('#f5a8d0'),
    snowColor: new THREE.Color('#fff2fa'),

    orbGradient: 'radial-gradient(circle at 32% 30%, #fff2f8 0%, #f294c2 50%, #f0c488 100%)',
    orbGlow: '0 0 11px rgba(242, 150, 198, 0.78)',
  },
];
