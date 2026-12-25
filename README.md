# ❄️ Starlight Christmas Tree 3D · 星尘圣诞树

> **一颗会写字、会化作漫天星河、藏着两枚浪漫彩蛋的 3D 碎钻交互圣诞树网页**
>
> 🔗 **Live Demo · 在线体验**：[https://qirui-vovo.github.io/starlight-christmas-tree/](https://qirui-vovo.github.io/starlight-christmas-tree/)
>
> *A razor-sharp, high-DPR Three.js interactive 3D diamond-stardust Christmas tree with calligraphic particle morphing, 4-tier progressive Icelandic aurora atmospheres, fingertip stardust ripples, long-press cold fireworks, dual hidden easter eggs, and a built-in Web Audio crystal music box — bundled into a single self-contained HTML file (~215 KB gzipped) with zero external CDN dependencies.*

---

## ✨ Visual Preview · 实拍预览

| ❄️ Frost Diamond Tree · 冰蓝碎钻树 | 🌌 Level 3 Blizzard · 漫天飞雪解锁彩蛋 |
| :---: | :---: |
| ![Frost Diamond Tree](docs/screenshots/tree-frost.png) | ![Blizzard Merry Christmas](docs/screenshots/blizzard-merry.png) |

| 🎆 Triple-Tap Star Finale · 终幕星尘诗句 | 🌸 Custom Calligraphy · 任意人名与配色 |
| :---: | :---: |
| ![3D Finale Fireworks](docs/screenshots/easter-finale.png) | ![Custom Rose Name](docs/screenshots/custom-name-rose.png) |

---

## 🌟 Highlights · 核心特性

- **💎 Native High-DPR Razor-Sharp Diamond Dust (零模糊高定质感)**
  - 48,000+ (desktop) / 28,000+ (mobile) custom GLSL diamond micro-particles rendered natively with MSAA + linear-to-sRGB ACES Filmic color management — crisp drooping evergreen boughs, 18K champagne-gold double-helix garlands, symmetric faceted Bethlehem top star, and 3 gossamer dotted concentric base rings.
- **✨ 3-Stage Particle Morphing Cycle (三段星尘循环)**
  - Opens with left-to-right flowing stardust calligraphy → automatically swirls into the 3D Diamond Christmas Tree → tap screen to unfurl into a full-screen sweeping Milky Way river → tap again to gather back into living calligraphy!
- **🌌 4-Tier Progressive Winter Atmospheres (4 档背景层层递进)**
  - Click the `❄️` snowflake button to cycle cleanly through 4 art-directed atmospheres:
    1. **Level 0 · Clear Starry Night (静夜无雪)**: Pure obsidian velvet deep space & crisp starfield.
    2. **Level 1 · Light Snow (轻柔小雪 · 默认)**: Subtle frosted deep-space nebula mist, soft twilight depth, warm fireflies, and 6-branched icy snow crystals.
    3. **Level 2 · Heavy Snow (浪漫大雪)**: Authentic Icelandic volumetric vertical-ray aurora curtains + painterly low frozen-lake reflection & distant misty pine-fjord horizon.
    4. **Level 3 · Blizzard of Dreams (漫天飞雪)**: Grand twin-curtain polar aurora cathedral, foreground soft bokeh snowstorm, ground snow vortex — **and unlocks the hidden 3D golden cursive `Merry Christmas` easter egg written high above the star!**
- **🪄 Tactile Fingertip Magic & Dual Hidden Easter Eggs (高定指尖互动与双彩蛋)**
  - **Glide / Drag**: Emits champagne-gold stardust trails and ripples nearby 3D particles like touching living starlight, alongside smooth 360° orbit & pinch zoom.
  - **Long-Press (~0.45s)**: Launches a 7-segment weeping-willow luxury cold-spark firework anywhere in the sky (zero conflict with single-tap!).
  - **Triple-Tap the Golden Top Star (秘密彩蛋)**: Opens a borderless 3-star ceremony — tap each glowing star jewel one by one to reveal the first two poetic clues, and tapping the 3rd star transforms all 48,000 particles into a golden 3D stardust finale flanked by 3 weeping-willow fireworks & shooting stars!
- **🎵 Built-in Frosted Glass Song Picker (内置水晶八音盒点歌单 + 支持自定义 MP3)**
  - Ships with **5 zero-dependency Web Audio studio-reverb crystal music boxes** (*Silent Night*, *Canon in D · First Snow*, *Jingle Bells Ballad*, *We Wish You a Merry Christmas*, *O Holy Night*) with music-reactive light breathing — plus drop-in support for your own local `.mp3` tracks!
- **⚡ Mobile & WeChat Ready (移动端秒开)**
  - Zero external CDN requests, single-file Vite bundle (~215 KB gzipped), responsive framing for desktop and portrait smartphones (`390×844` verified).

---

## 🎁 Zero-Code Personalization · 一键定制专属链接

You can personalize the entire experience for someone special **without touching a single line of code** by appending URL query parameters to your deployed link:

| Parameter | Default | Description |
| :--- | :--- | :--- |
| `name` | `初雪星河` | Opening 3D stardust calligraphy text (any Chinese or English name) |
| `theme` | `frost` | Default palette: `frost` (冰蓝香槟金) · `warm` (暖金祖母绿) · `rose` (玫瑰星尘) |
| `snow` | `1` | Initial weather tier: `0` Clear · `1` Light · `2` Heavy · `3` Blizzard |
| `title` | `你和雪有三个共同点` | Secret 3-star ceremony title (triple-tap top star) |
| `r1` | `寒冷刺骨` | First star reveal |
| `r2` | `纯洁无瑕` | Second star reveal |
| `r3` | `还有  好久不见` | Third star 3D particle finale quote |
| `greeting` | `Merry Christmas` | Hidden Level 3 Blizzard sky greeting |

**Example · 专属链接示例：**
```text
https://qirui-vovo.github.io/starlight-christmas-tree/?name=初雪星河&theme=rose&snow=2&greeting=Merry%20Christmas
```

Or edit `DEFAULT_CONFIG` directly in [`src/config.js`](src/config.js) and rebuild!

---

## 🎵 Adding Your Own MP3 Song · 添加自定义本地歌曲

1. Put your `.mp3` file into `public/audio/` (e.g. `public/audio/my-song.mp3` — ignored by git automatically to keep your public repo copyright-clean).
2. Add it to `customAudioTracks` in `src/config.js`:
   ```js
   customAudioTracks: [
     { id: 'my-song', title: 'My Song', subtitle: 'Artist', type: 'audio', src: './audio/my-song.mp3' },
   ],
   ```
3. Run `npm run build` and deploy the `dist/` folder!

---

## 🚀 Quick Start · 本地运行与构建

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Build self-contained production bundle into dist/
npm run build

# 4. Preview production build locally
npm run preview
```

---

## 🕹️ Controls · 交互说明

| Action · 操作 | Effect · 效果 |
| :--- | :--- |
| **Single Tap · 单击空白/树身** | Cycle `Calligraphy → Tree → Milky Way → Calligraphy` |
| **Drag / Pinch · 拖拽 / 双指缩放** | 360° orbit + fingertip stardust trail + particle ripple |
| **Long Press (0.45s) · 长按夜空** | Launch luxury weeping-willow cold firework |
| **Triple-Tap Top Star · 连点树顶星 3 下** | Unlock borderless 3-star secret reveal & 3D stardust finale |
| **Bottom Dock · 底部极简图标** | `↺` Replay · `✦` Next Stage · `❄️` 4-Tier Snow (Level 3 unlocks `Merry Christmas`) · `●` 3 Themes · `♪` Song Picker · `👁` Pure Fullscreen |

---

## 📄 License

Released under the [MIT License](LICENSE). Made with Three.js, custom GLSL shaders, and Web Audio API.
