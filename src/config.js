/**
 * Starlight Christmas Tree 3D — Personalization Configuration
 *
 * Customize the opening calligraphy, default theme, snow level, secret 3-star easter egg,
 * Blizzard greeting, and optional local MP3 tracks right here — or override live via URL parameters:
 *   ?name=初雪星河&theme=frost&snow=1&title=你和雪有三个共同点&r1=寒冷刺骨&r2=纯洁无瑕&r3=还有 好久不见&greeting=Merry Christmas
 */

export const DEFAULT_CONFIG = {
  name: '初雪星河',
  defaultTheme: 'frost', // 'frost' | 'warm' | 'rose'
  defaultSnowLevel: 1,   // 0 = Clear, 1 = Light Snow, 2 = Heavy Snow, 3 = Blizzard
  easterEgg: {
    title: '你和雪有三个共同点',
    reveals: ['寒冷刺骨', '纯洁无瑕', '还有  好久不见'],
  },
  blizzardGreeting: 'Merry Christmas',

  // Optional custom local MP3 tracks placed in public/audio/
  // Example:
  // customAudioTracks: [
  //   { id: 'custom-song', title: 'Your Song Title', subtitle: 'Artist', type: 'audio', src: './audio/your-song.mp3' },
  // ],
  customAudioTracks: [],
};

export function loadAppConfig() {
  const params = new URLSearchParams(window.location.search);

  const name = (params.get('name') || DEFAULT_CONFIG.name).trim() || DEFAULT_CONFIG.name;
  const themeParam = (params.get('theme') || DEFAULT_CONFIG.defaultTheme).toLowerCase();
  const validThemes = ['frost', 'warm', 'rose'];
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
