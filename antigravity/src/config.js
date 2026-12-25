/**
 * Antigravity Zero-G Special Edition — Personalization Configuration
 *
 * Crafted as a bespoke Anti-Gravity Christmas Tree featuring Google's 4-color luxury prism palette,
 * reverse zero-gravity ascending snowfall, floating orbital planetary rings, and gyroscopic top star.
 */

export const DEFAULT_CONFIG = {
  name: 'Antigravity',
  defaultTheme: 'antigravity', // 'antigravity' | 'frost' | 'rose'
  defaultSnowLevel: 1,         // 0 = Clear, 1 = Zero-G Drift, 2 = Reverse Rise, 3 = Full Zero-G Ascension
  easterEgg: {
    title: '我和雪有三个不同点',
    reveals: ['雪有归期', '雪有重量', '而我  为你失重'],
  },
  blizzardGreeting: 'Merry Christmas',
  customAudioTracks: [],
};

export function loadAppConfig() {
  const params = new URLSearchParams(window.location.search);

  const name = (params.get('name') || DEFAULT_CONFIG.name).trim() || DEFAULT_CONFIG.name;
  const themeParam = (params.get('theme') || DEFAULT_CONFIG.defaultTheme).toLowerCase();
  const validThemes = ['antigravity', 'frost', 'rose'];
  const defaultTheme = validThemes.includes(themeParam) ? themeParam : DEFAULT_CONFIG.defaultTheme;

  const snowRaw = params.get('snow');
  let defaultSnowLevel = DEFAULT_CONFIG.defaultSnowLevel;
  if (snowRaw !== null && snowRaw !== '') {
    const parsed = parseInt(snowRaw, 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 3) {
      defaultSnowLevel = parsed;
    }
  }

  const title = (params.get('title') || DEFAULT_CONFIG.easterEgg.title).trim();
  const r1 = (params.get('r1') || DEFAULT_CONFIG.easterEgg.reveals[0]).trim();
  const r2 = (params.get('r2') || DEFAULT_CONFIG.easterEgg.reveals[1]).trim();
  const r3 = (params.get('r3') || DEFAULT_CONFIG.easterEgg.reveals[2]).trim();
  const blizzardGreeting = (params.get('greeting') || DEFAULT_CONFIG.blizzardGreeting).trim();

  return {
    name,
    isDefaultName: name === DEFAULT_CONFIG.name,
    defaultTheme,
    defaultSnowLevel,
    easterEgg: {
      title,
      reveals: [r1, r2, r3],
      isDefaultFinale: r3.replace(/\s+/g, '') === DEFAULT_CONFIG.easterEgg.reveals[2].replace(/\s+/g, ''),
    },
    blizzardGreeting,
    isDefaultGreeting: blizzardGreeting.toLowerCase() === DEFAULT_CONFIG.blizzardGreeting.toLowerCase(),
    customAudioTracks: DEFAULT_CONFIG.customAudioTracks,
  };
}
