import * as THREE from 'three';

/**
 * Three Luxury Jewelry-Box Palettes (calibrated for linear->sRGB color-managed rendering)
 */
export const THEMES = [
  {
    id: 'frost',
    // Default: Obsidian Velvet Midnight + Ice Blue + Frost Diamond White + Champagne Gold
    skyCenter: new THREE.Color('#091834'),
    skyEdge: new THREE.Color('#02050d'),
    auroraA: new THREE.Color('#1d69b8'),
    auroraB: new THREE.Color('#394aa8'),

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
    id: 'warm',
    // Classic Warm Christmas: Deep Velvet Pine + Luminous Emerald + Candlelight Gold + Ruby Glints
    skyCenter: new THREE.Color('#091b1c'),
    skyEdge: new THREE.Color('#020608'),
    auroraA: new THREE.Color('#176e52'),
    auroraB: new THREE.Color('#8a6026'),

    treeDeep: new THREE.Color('#0f5936'),
    treeMid: new THREE.Color('#30b572'),
    treeFrost: new THREE.Color('#dcfce6'),
    treeGold: new THREE.Color('#ffd875'),

    namePrimary: new THREE.Color('#fff4d6'),
    nameAccent: new THREE.Color('#ffc45c'),

    garlandCore: new THREE.Color('#ffdc7a'),
    garlandGold: new THREE.Color('#ff9d1c'),

    jewelA: new THREE.Color('#ff2442'), // vivid ruby sparkle
    jewelB: new THREE.Color('#ffb833'), // rich antique gold
    jewelC: new THREE.Color('#fff0cc'), // warm pearl

    starCore: new THREE.Color('#fff8de'),
    starGold: new THREE.Color('#ffbe47'),
    starHalo: new THREE.Color('#ffd87a'),

    ringInner: new THREE.Color('#f7cc72'),
    ringOuter: new THREE.Color('#84dba8'),
    snowColor: new THREE.Color('#fff8ee'),

    orbGradient: 'radial-gradient(circle at 32% 30%, #fff4cf 0%, #f0b956 45%, #166e49 100%)',
    orbGlow: '0 0 11px rgba(245, 195, 95, 0.78)',
  },
  {
    id: 'rose',
    // Romantic Rose Stardust: Deep Velvet Plum + Rose Quartz + Moonlight Pearl + Rose Gold
    skyCenter: new THREE.Color('#1c0b2e'),
    skyEdge: new THREE.Color('#05020a'),
    auroraA: new THREE.Color('#8f3b84'),
    auroraB: new THREE.Color('#464ca8'),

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
