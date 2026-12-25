import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { loadAppConfig } from './config.js';
import { THEMES } from './themes.js';
import { createSkyDome } from './shaders/skyShader.js';
import { createDiamondTreeMaterial } from './shaders/treeShader.js';
import { buildDiamondTreeData } from './treeGeometry.js';
import { createCrystalStarSystem } from './components/crystalStar.js';
import { createGroundReflectionSystem } from './components/groundReflection.js';
import { createBackgroundStarfield } from './components/backgroundStars.js';
import { createSnowfallSystem } from './components/snowfall.js';
import { createHorizonMountainsSystem } from './components/horizonMountains.js';
import { createWarmFirefliesSystem } from './components/fireflies.js';
import { createTouchMagicTrail } from './components/touchMagic.js';
import { createLuxuryFireworksSystem } from './components/fireworks.js';
import { createBlizzardGreetingSystem } from './components/blizzardGreeting.js';
import { RomanticMusicEngine } from './musicEngine.js';

// 4-State Unified Diamond Stardust System:
//   0 = Opening Living Calligraphy Name (default "初雪星河" or custom ?name=...)
//   1 = 3D Sculpted Diamond Christmas Tree
//   2 = Sweeping Full-Screen Milky Way River
//   3 = Secret Easter Egg 3D Golden Stardust Finale ("还有  好久不见" or custom ?r3=...)
const STAGE_NAME = 0;
const STAGE_TREE = 1;
const STAGE_GALAXY = 2;
const STAGE_FINALE = 3;

const STAGE_WEIGHTS = [
  new THREE.Vector4(1, 0, 0, 0),
  new THREE.Vector4(0, 1, 0, 0),
  new THREE.Vector4(0, 0, 1, 0),
  new THREE.Vector4(0, 0, 0, 1),
];

async function init() {
  const config = loadAppConfig();
  const root = document.getElementById('canvas-root');
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5);

  // 1. Native High-DPR MSAA WebGL Renderer (razor-sharp diamonds, zero bloom haze, zero square boxes!)
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // 2. Responsive Framing for Desktop & Mobile Portrait
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 180);
  const targetLookAt = new THREE.Vector3(0, 0.44, 0);
  const defaultCamPos = new THREE.Vector3(0, 1.62, 14.0);

  function updateCameraFraming(isInitial = false) {
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.78) {
      camera.fov = 46;
      targetLookAt.set(0, 0.54, 0);
      defaultCamPos.set(0, 1.38, 14.8);
    } else if (aspect < 1.15) {
      camera.fov = 43;
      targetLookAt.set(0, 0.46, 0);
      defaultCamPos.set(0, 1.5, 14.2);
    } else {
      camera.fov = 41;
      targetLookAt.set(0, 0.40, 0);
      defaultCamPos.set(0, 1.62, 14.0);
    }
    if (isInitial) {
      camera.position.copy(defaultCamPos);
    }
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  updateCameraFraming(true);

  // 3. Silky Damped 360° OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(targetLookAt);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.36;
  controls.minDistance = 5.5;
  controls.maxDistance = 22.0;
  controls.minPolarAngle = Math.PI * 0.12;
  controls.maxPolarAngle = Math.PI * 0.58;
  controls.rotateSpeed = isMobile ? 0.72 : 0.65;
  controls.zoomSpeed = 0.85;
  controls.update();

  // 4. Scene Layers
  let themeIndex = Math.max(
    0,
    THEMES.findIndex((t) => t.id === config.defaultTheme)
  );
  const initialTheme = THEMES[themeIndex];

  const skyDome = createSkyDome(initialTheme);
  scene.add(skyDome.mesh);

  const bgStars = createBackgroundStarfield(isMobile, pixelRatio);
  scene.add(bgStars.points);

  const treeData = await buildDiamondTreeData(isMobile, config);

  // Distant Nordic snow mountains & frozen lake horizon mist (emerges softly in Heavy Snow / Blizzard / Easter Egg)
  const horizonMountains = createHorizonMountainsSystem(initialTheme, treeData.treeBottomY);
  scene.add(horizonMountains.group);

  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  function computeNameScale() {
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.62) return 0.56;
    if (aspect < 0.85) return 0.68;
    if (aspect < 1.15) return 0.84;
    return 1.0;
  }

  function computeFinaleScale() {
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.62) return 0.49;
    if (aspect < 0.85) return 0.62;
    if (aspect < 1.15) return 0.82;
    return 1.0;
  }

  // Unified 4-Stage Diamond Stardust System
  const diamondTree = createDiamondTreeMaterial(initialTheme, pixelRatio);
  diamondTree.uniforms.uNameScale.value = computeNameScale();
  diamondTree.uniforms.uFinaleScale.value = computeFinaleScale();
  const treePoints = new THREE.Points(treeData.geometry, diamondTree.material);
  treePoints.frustumCulled = false;
  treeGroup.add(treePoints);

  // Symmetric Faceted Golden Bethlehem Top Star + Wishing Dust + Shooting Star Meteors
  const crystalStar = createCrystalStarSystem(initialTheme, treeData.treeTopY, pixelRatio);
  treeGroup.add(crystalStar.group);
  scene.add(crystalStar.wishPoints);
  scene.add(crystalStar.meteorGroup);

  // Razor-Thin Hairline Concentric Dotted Stardust Base Rings
  const ground = createGroundReflectionSystem(initialTheme, treeData.treeBottomY, isMobile, pixelRatio);
  scene.add(ground.group);

  // Warm Low-Altitude Golden Fireflies
  const fireflies = createWarmFirefliesSystem(initialTheme, treeData.treeBottomY, isMobile, pixelRatio);
  scene.add(fireflies.points);

  // 4-Level Snowfall + Blizzard Ground Snow Vortex
  const snowfall = createSnowfallSystem(initialTheme, treeData.treeBottomY, isMobile, pixelRatio);
  scene.add(snowfall.points);

  function computeGreetingScale() {
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.62) return 0.66;
    if (aspect < 0.85) return 0.78;
    if (aspect < 1.15) return 0.90;
    return 1.0;
  }

  // Hidden Blizzard Easter Egg: 3D Flowing Champagne-Gold "Merry Christmas" high in the aurora sky!
  const blizzardGreeting = await createBlizzardGreetingSystem(initialTheme, config, isMobile, pixelRatio);
  blizzardGreeting.setScale(computeGreetingScale());
  scene.add(blizzardGreeting.group);

  // Interactive Fingertip Stardust Trail + Luxury Cold Fireworks
  const touchTrail = createTouchMagicTrail(initialTheme, isMobile, pixelRatio);
  scene.add(touchTrail.points);

  const fireworks = createLuxuryFireworksSystem(initialTheme, isMobile, pixelRatio);
  scene.add(fireworks.points);

  // 5. Music Engine (with automatic graceful pruning for open-source clones without private MP3!)
  const music = new RomanticMusicEngine(config.customAudioTracks);

  const hud = document.getElementById('hud');
  const btnReplay = document.getElementById('btn-replay');
  const btnMorph = document.getElementById('btn-morph');
  const btnSnow = document.getElementById('btn-snow');
  const btnTheme = document.getElementById('btn-theme');
  const themeOrb = document.getElementById('theme-orb');
  const btnAudio = document.getElementById('btn-audio');
  const btnHide = document.getElementById('btn-hide');
  const btnShow = document.getElementById('btn-show');

  const musicDrawer = document.getElementById('music-drawer');
  const musicList = document.getElementById('music-list');
  const musicNowTitle = document.getElementById('music-now-title');
  const musicTogglePlay = document.getElementById('music-toggle-play');

  // Borderless 3-Star Easter Egg Ceremony elements
  const easterStage = document.getElementById('easter-stage');
  const easterClose = document.getElementById('easter-close');
  const easterTitle = document.getElementById('easter-title');
  const easterStarBtns = [
    document.getElementById('easter-star-0'),
    document.getElementById('easter-star-1'),
    document.getElementById('easter-star-2'),
  ];
  const easterWords = [
    document.getElementById('easter-word-0'),
    document.getElementById('easter-word-1'),
    document.getElementById('easter-word-2'),
  ];

  // Hydrate customizable copy from config.js / URL parameters!
  easterTitle.textContent = config.easterEgg.title;
  easterWords[0].textContent = config.easterEgg.reveals[0];
  easterWords[1].textContent = config.easterEgg.reveals[1];

  let musicDrawerOpen = false;
  let hudUserHidden = false;
  let hasAutoUnlockedAudio = false;

  function renderMusicList() {
    musicList.innerHTML = '';
    const tracks = music.getTracks();
    const activeIdx = music.currentTrackIndex;
    const isNowPlaying = music.isPlaying && !music.isMuted;

    tracks.forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'music-item';
      if (idx === activeIdx) {
        btn.classList.add('active');
        if (isNowPlaying) btn.classList.add('playing');
      }
      btn.innerHTML =
        `<span class="music-item-main">` +
        `<span class="music-item-title">${track.title}</span>` +
        `<span class="music-item-sub">${track.subtitle}</span>` +
        `</span>` +
        `<span class="music-eq" aria-hidden="true"><span></span><span></span><span></span></span>`;

      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        hasAutoUnlockedAudio = true;
        const ok = await music.selectTrack(idx);
        syncAudioUI(ok);
      });
      musicList.appendChild(btn);
    });

    const cur = music.getCurrentTrack();
    musicNowTitle.textContent = `${cur.title} · ${cur.subtitle}`;
  }

  function syncAudioUI(playing) {
    if (playing) {
      btnAudio.classList.remove('muted');
      btnAudio.classList.add('playing');
      musicTogglePlay.classList.add('playing');
    } else {
      btnAudio.classList.add('muted');
      btnAudio.classList.remove('playing');
      musicTogglePlay.classList.remove('playing');
    }
    renderMusicList();
  }

  function closeMusicDrawer() {
    if (!musicDrawerOpen) return;
    musicDrawerOpen = false;
    musicDrawer.classList.remove('open');
    musicDrawer.setAttribute('aria-hidden', 'true');
  }

  function toggleMusicDrawer() {
    musicDrawerOpen = !musicDrawerOpen;
    musicDrawer.classList.toggle('open', musicDrawerOpen);
    musicDrawer.setAttribute('aria-hidden', musicDrawerOpen ? 'false' : 'true');
  }

  musicDrawer.addEventListener('click', (e) => e.stopPropagation());
  musicTogglePlay.addEventListener('click', async (e) => {
    e.stopPropagation();
    hasAutoUnlockedAudio = true;
    const playing = await music.togglePlay();
    syncAudioUI(playing);
  });

  btnAudio.classList.add('muted');
  renderMusicList();

  function updateThemeOrbUI(theme) {
    themeOrb.style.background = theme.orbGradient;
    themeOrb.style.boxShadow = theme.orbGlow;
  }
  updateThemeOrbUI(initialTheme);

  setTimeout(() => {
    if (!hudUserHidden && easterPhase === 'idle') {
      hud.classList.add('visible');
    }
  }, 1100);

  // 6. Stage Choreography & Easter Egg Ceremony State Machine
  let currentStage = STAGE_NAME;
  let fromWeights = STAGE_WEIGHTS[STAGE_NAME].clone();
  let currentWeights = STAGE_WEIGHTS[STAGE_NAME].clone();
  let transitionProgress = 1.0;
  let revealProgress = 0.0;
  let finaleRevealProgress = 1.0;
  let autoIntroTimer = null;
  let recenterCameraToFront = false;

  // 4-Level Snow State: 0 = Clear, 1 = Light (default), 2 = Heavy, 3 = Blizzard
  let snowLevel = config.defaultSnowLevel;
  let smoothSnowLevel = snowLevel;
  btnSnow.dataset.snow = String(snowLevel);

  // Easter Egg Ceremony State: 'idle' | 'stars' (interactive 3-star reveal) | 'finale' (3D stardust climax!)
  let easterPhase = 'idle';
  let easterStarsLit = 0;
  let ceremonyDimSmooth = 0;
  let finaleReadyToDismissAt = 0;

  let starTapCount = 0;
  let starTapResetTimer = null;

  function syncMorphButtonUI() {
    btnMorph.classList.toggle('active', currentStage === STAGE_GALAXY);
  }

  function goToStage(nextStage, playSound = true) {
    if (autoIntroTimer) {
      clearTimeout(autoIntroTimer);
      autoIntroTimer = null;
    }
    if (nextStage === currentStage && transitionProgress >= 0.99) return;

    fromWeights.copy(currentWeights);
    currentStage = nextStage;
    transitionProgress = 0.0;
    syncMorphButtonUI();

    recenterCameraToFront = nextStage === STAGE_NAME || nextStage === STAGE_FINALE;

    if (playSound) {
      music.playGalaxySwell(nextStage === STAGE_GALAXY);
    }
  }

  function startOpeningSequence() {
    if (easterPhase !== 'idle') {
      exitEasterCeremony(false);
    }
    if (autoIntroTimer) {
      clearTimeout(autoIntroTimer);
      autoIntroTimer = null;
    }
    currentStage = STAGE_NAME;
    fromWeights.copy(STAGE_WEIGHTS[STAGE_NAME]);
    currentWeights.copy(STAGE_WEIGHTS[STAGE_NAME]);
    transitionProgress = 1.0;
    revealProgress = 0.0;
    recenterCameraToFront = true;
    syncMorphButtonUI();

    autoIntroTimer = window.setTimeout(() => {
      autoIntroTimer = null;
      if (currentStage === STAGE_NAME && easterPhase === 'idle') {
        goToStage(STAGE_TREE, false);
      }
    }, 3600);
  }

  startOpeningSequence();

  // --- Borderless 3-Star Ceremony -> 3D Stardust Finale Controller ---
  function resetEasterStarButtons() {
    easterStarsLit = 0;
    easterStarBtns.forEach((btn, i) => {
      btn.classList.remove('lit', 'next');
      if (i === 0) btn.classList.add('next');
    });
    easterWords.forEach((w) => w.classList.remove('revealed'));
  }

  function enterEasterCeremony() {
    closeMusicDrawer();
    resetEasterStarButtons();
    easterPhase = 'stars';
    easterStage.classList.remove('finale-mode');
    easterStage.classList.add('open');
    easterStage.setAttribute('aria-hidden', 'false');
    hud.classList.add('hidden');
  }

  function exitEasterCeremony(returnToTree = true) {
    easterPhase = 'idle';
    easterStage.classList.remove('open', 'finale-mode');
    easterStage.setAttribute('aria-hidden', 'true');
    if (!hudUserHidden) {
      hud.classList.remove('hidden');
      hud.classList.add('visible');
    }
    if (returnToTree && currentStage === STAGE_FINALE) {
      goToStage(STAGE_TREE, true);
    }
  }

  function handleEasterStarClick() {
    if (easterPhase !== 'stars') return;

    const step = easterStarsLit; // Always progresses 0 -> 1 -> 2 cleanly even if tapped out of order!
    if (step === 0) {
      easterStarsLit = 1;
      easterStarBtns[0].classList.remove('next');
      easterStarBtns[0].classList.add('lit');
      easterStarBtns[1].classList.add('next');
      easterWords[0].classList.add('revealed');
      music.playWishChime(1);
      touchTrail.emit(new THREE.Vector3(-2.0, 0.8, 1.5), 24);
    } else if (step === 1) {
      easterStarsLit = 2;
      easterStarBtns[1].classList.remove('next');
      easterStarBtns[1].classList.add('lit');
      easterStarBtns[2].classList.add('next');
      easterWords[1].classList.add('revealed');
      music.playWishChime(2);
      touchTrail.emit(new THREE.Vector3(0.0, 0.8, 1.5), 28);
    } else if (step === 2) {
      // GRAND FINALE: 48,000 stardust particles transform into 3D golden calligraphy "还有 好久不见"
      // flanked by 3 luxury champagne cold fireworks + 5 shooting stars + silk aurora!
      easterStarsLit = 3;
      easterStarBtns[2].classList.remove('next');
      easterStarBtns[2].classList.add('lit');
      easterPhase = 'finale';
      finaleRevealProgress = 0.0;
      finaleReadyToDismissAt = performance.now() + 2400;

      music.playWishChime(3);
      easterStage.classList.add('finale-mode');

      // Morph all 48,000 particles into the 3D stardust finale calligraphy ("而我  为你失重")!
      goToStage(STAGE_FINALE, false);

      // Trigger shooting star meteor shower + choreographed 5-burst Zero-G Google Prism Fireworks Symphony!
      crystalStar.triggerWish(new THREE.Vector3(0, 3.6, 0));
      fireworks.launchAt(new THREE.Vector3(-4.1, 2.35, -1.2), 0.55, 1.08, () => music.playFireworkSpark());
      fireworks.launchAt(new THREE.Vector3(4.1, 2.55, -1.3), 1.15, 1.14, () => music.playFireworkSpark());
      fireworks.launchAt(new THREE.Vector3(-2.4, 3.05, -1.6), 1.85, 1.06, () => music.playFireworkSpark());
      fireworks.launchAt(new THREE.Vector3(2.5, 2.95, -1.6), 2.45, 1.12, () => music.playFireworkSpark());
      fireworks.launchAt(new THREE.Vector3(0.0, 3.25, -1.8), 3.10, 1.18, () => music.playFireworkSpark());
      finaleFireworkTimer = 5.4;
    }
  }

  easterStarBtns.forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await tryAutoStartAudio();
      handleEasterStarClick();
    });
  });

  easterClose.addEventListener('click', (e) => {
    e.stopPropagation();
    exitEasterCeremony(true);
  });

  async function tryAutoStartAudio() {
    if (hasAutoUnlockedAudio) return;
    hasAutoUnlockedAudio = true;
    const started = await music.playCurrent(true);
    if (started) syncAudioUI(true);
  }

  // Normal 3-Stage Cycle: Name -> Tree -> Milky Way -> Name
  function cycleNextStage() {
    const next = currentStage === STAGE_FINALE ? STAGE_TREE : (currentStage + 1) % 3;
    goToStage(next, true);
  }

  btnReplay.addEventListener('click', async (e) => {
    e.stopPropagation();
    closeMusicDrawer();
    await tryAutoStartAudio();
    startOpeningSequence();
    music.playGalaxySwell(false);
  });

  btnMorph.addEventListener('click', async (e) => {
    e.stopPropagation();
    closeMusicDrawer();
    await tryAutoStartAudio();
    cycleNextStage();
  });

  btnSnow.addEventListener('click', async (e) => {
    e.stopPropagation();
    closeMusicDrawer();
    await tryAutoStartAudio();
    snowLevel = (snowLevel + 1) % 4; // 0 Clear -> 1 Light -> 2 Heavy -> 3 Blizzard (unlocks Merry Christmas!) -> 0
    btnSnow.dataset.snow = String(snowLevel);

    // Unlocking Level 3 Blizzard in Tree mode triggers celebratory flanking fireworks + festive chimes!
    if (snowLevel === 3 && currentStage === STAGE_TREE && easterPhase === 'idle') {
      music.playWishChime(3);
      crystalStar.triggerWish(new THREE.Vector3(0, treeData.treeTopY, 0));
      fireworks.launchAt(new THREE.Vector3(-4.4, 3.1, -1.6), 0.25, 0.95, () => music.playFireworkSpark());
      fireworks.launchAt(new THREE.Vector3(4.4, 3.2, -1.6), 0.62, 0.98, () => music.playFireworkSpark());
    }
  });

  btnTheme.addEventListener('click', async (e) => {
    e.stopPropagation();
    await tryAutoStartAudio();
    themeIndex = (themeIndex + 1) % THEMES.length;
    updateThemeOrbUI(THEMES[themeIndex]);
  });

  btnAudio.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!hasAutoUnlockedAudio) {
      await tryAutoStartAudio();
    }
    toggleMusicDrawer();
  });

  btnHide.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMusicDrawer();
    hudUserHidden = true;
    hud.classList.add('hidden');
    btnShow.classList.add('visible');
  });

  btnShow.addEventListener('click', (e) => {
    e.stopPropagation();
    hudUserHidden = false;
    hud.classList.remove('hidden');
    hud.classList.add('visible');
    btnShow.classList.remove('visible');
  });

  // 7. Interactive Pointer System:
  //    - Glide/Drag: Fingertip stardust trail + 3D particle ripple wave!
  //    - Long-Press (~420ms hold): Launch Luxury Cold Firework right in the sky!
  //    - Single Tap: Top Star (3x -> Secret Ceremony) OR Cycle Name/Tree/Galaxy (zero delay!)
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const interactPlane = new THREE.Plane();
  const camDir = new THREE.Vector3();
  const planeHit = new THREE.Vector3();
  const smoothPointerWorld = new THREE.Vector3(0, -99, 0);
  let pointerEnergy = 0;
  let lastTrailX = -999;
  let lastTrailY = -999;

  const activePointers = new Set();
  let pointerDownInfo = null;
  let multiTouchOccurred = false;
  let longPressTimer = null;
  let longPressTriggered = false;

  const domElem = renderer.domElement;

  function projectScreenToWorld(clientX, clientY, outVec) {
    const rect = domElem.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    camera.getWorldDirection(camDir);
    interactPlane.setFromNormalAndCoplanarPoint(camDir, targetLookAt);
    return raycaster.ray.intersectPlane(interactPlane, outVec);
  }

  function clearLongPress() {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }

  domElem.addEventListener('pointermove', (e) => {
    if (easterPhase === 'stars') return;

    // Cancel long-press if user starts dragging to orbit
    if (pointerDownInfo && pointerDownInfo.id === e.pointerId) {
      const dragDist = Math.hypot(e.clientX - pointerDownInfo.x, e.clientY - pointerDownInfo.y);
      if (dragDist > 10) {
        clearLongPress();
      }
    }

    const moveDelta = Math.hypot(e.clientX - lastTrailX, e.clientY - lastTrailY);
    if (moveDelta < 6) return;
    lastTrailX = e.clientX;
    lastTrailY = e.clientY;

    if (projectScreenToWorld(e.clientX, e.clientY, planeHit)) {
      if (pointerEnergy < 0.05) {
        smoothPointerWorld.copy(planeHit);
      } else {
        smoothPointerWorld.lerp(planeHit, 0.55);
      }
      pointerEnergy = Math.min(1.0, pointerEnergy + 0.42);
      touchTrail.emit(planeHit, isMobile ? 2 : 3);
    }
  });

  domElem.addEventListener('pointerdown', (e) => {
    activePointers.add(e.pointerId);
    if (activePointers.size > 1) {
      multiTouchOccurred = true;
      pointerDownInfo = null;
      clearLongPress();
      return;
    }
    multiTouchOccurred = false;
    longPressTriggered = false;
    pointerDownInfo = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      id: e.pointerId,
    };

    // Schedule Long-Press Luxury Cold Firework (420ms stationary hold!)
    clearLongPress();
    if (easterPhase !== 'stars' && !musicDrawerOpen) {
      const startX = e.clientX;
      const startY = e.clientY;
      longPressTimer = window.setTimeout(async () => {
        longPressTimer = null;
        if (!pointerDownInfo || multiTouchOccurred) return;
        longPressTriggered = true;
        await tryAutoStartAudio();
        if (projectScreenToWorld(startX, startY, planeHit)) {
          fireworks.launchAt(planeHit, 0, 1.05, () => music.playFireworkSpark());
          touchTrail.emit(planeHit, 16);
        }
      }, 420);
    }
  });

  domElem.addEventListener('pointerup', async (e) => {
    activePointers.delete(e.pointerId);
    clearLongPress();

    if (longPressTriggered) {
      longPressTriggered = false;
      pointerDownInfo = null;
      return;
    }

    if (multiTouchOccurred || !pointerDownInfo || pointerDownInfo.id !== e.pointerId) {
      if (activePointers.size === 0) multiTouchOccurred = false;
      return;
    }

    const dx = e.clientX - pointerDownInfo.x;
    const dy = e.clientY - pointerDownInfo.y;
    const dist = Math.hypot(dx, dy);
    const dtMs = performance.now() - pointerDownInfo.time;
    pointerDownInfo = null;

    if (dist > 11 || dtMs > 390 || easterPhase === 'stars') return;

    // Tapping sky during 3D Finale smoothly returns to the Christmas Tree once write-in settles!
    if (easterPhase === 'finale') {
      if (performance.now() >= finaleReadyToDismissAt) {
        exitEasterCeremony(true);
      }
      return;
    }

    if (musicDrawerOpen) {
      closeMusicDrawer();
      return;
    }

    await tryAutoStartAudio();

    // Check Top Star generous hit-sphere first!
    if (currentStage === STAGE_TREE || currentStage === STAGE_GALAXY) {
      const rect = domElem.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const starHits = raycaster.intersectObject(crystalStar.hitTarget, false);
      if (starHits.length > 0) {
        starTapCount += 1;
        if (starTapResetTimer) clearTimeout(starTapResetTimer);
        starTapResetTimer = window.setTimeout(() => {
          starTapCount = 0;
          starTapResetTimer = null;
        }, 2500);

        const worldStarPos = new THREE.Vector3();
        crystalStar.group.getWorldPosition(worldStarPos);
        crystalStar.triggerWish(worldStarPos);
        music.playWishChime(starTapCount);

        if (starTapCount >= 3) {
          starTapCount = 0;
          if (starTapResetTimer) {
            clearTimeout(starTapResetTimer);
            starTapResetTimer = null;
          }
          window.setTimeout(() => {
            enterEasterCeremony();
          }, 260);
        }
        return;
      }
    }

    starTapCount = 0;
    cycleNextStage();
  });

  domElem.addEventListener('pointercancel', (e) => {
    activePointers.delete(e.pointerId);
    clearLongPress();
    pointerDownInfo = null;
  });

  controls.addEventListener('start', () => {
    recenterCameraToFront = false;
    if (!hasAutoUnlockedAudio) {
      tryAutoStartAudio();
    }
  });

  // 8. Resize
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5);

    updateCameraFraming(false);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h);

    diamondTree.uniforms.uPixelRatio.value = pixelRatio;
    diamondTree.uniforms.uNameScale.value = computeNameScale();
    diamondTree.uniforms.uFinaleScale.value = computeFinaleScale();
    blizzardGreeting.setPixelRatio(pixelRatio);
    blizzardGreeting.setScale(computeGreetingScale());
    crystalStar.setPixelRatio(pixelRatio);
    ground.setPixelRatio(pixelRatio);
    bgStars.setPixelRatio(pixelRatio);
    snowfall.setPixelRatio(pixelRatio);
    fireflies.setPixelRatio(pixelRatio);
    touchTrail.setPixelRatio(pixelRatio);
    fireworks.setPixelRatio(pixelRatio);
  });

  // 9. Main Animation Loop
  const clock = new THREE.Clock();
  let smoothTier1 = snowLevel >= 1 ? 1.0 : 0.0;
  let smoothTier2 = snowLevel >= 2 ? 1.0 : 0.0;
  let smoothTier3 = snowLevel >= 3 ? 1.0 : 0.0;
  let smoothMountainVis = 0;
  let smoothBlizzardCam = snowLevel === 3 ? 1.0 : 0.0;
  let smoothZeroG = snowLevel >= 3 ? 1.0 : snowLevel === 2 ? 0.76 : snowLevel === 1 ? 0.24 : 0.10;
  let finaleFireworkTimer = 4.2;
  const dynamicTargetLookAt = new THREE.Vector3().copy(targetLookAt);

  function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth opening calligraphy write-in (~1.4s)
    if (revealProgress < 1.0) {
      revealProgress = Math.min(1.0, revealProgress + dt * 0.72);
    }
    const easedReveal = 1.0 - Math.pow(1.0 - revealProgress, 2.2);

    // Smooth finale 3D stardust write-in (~1.6s)
    if (finaleRevealProgress < 1.0) {
      finaleRevealProgress = Math.min(1.0, finaleRevealProgress + dt * 0.62);
    }
    const easedFinaleReveal = 1.0 - Math.pow(1.0 - finaleRevealProgress, 2.1);

    // Smooth 4-stage transition (~1.75s vortex swirl)
    if (transitionProgress < 1.0) {
      transitionProgress = Math.min(1.0, transitionProgress + dt * 0.58);
    }
    const t = transitionProgress;
    const smoothT = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);

    const targetWeights = STAGE_WEIGHTS[currentStage];
    currentWeights.lerpVectors(fromWeights, targetWeights, smoothT);
    const swirlVal = Math.sin(smoothT * Math.PI);

    // Recenter camera gently when forming Name or 3D Finale calligraphy
    if (recenterCameraToFront) {
      camera.position.lerp(defaultCamPos, 1.0 - Math.exp(-dt * 3.8));
      controls.target.lerp(targetLookAt, 1.0 - Math.exp(-dt * 4.0));
      if (camera.position.distanceTo(defaultCamPos) < 0.04) {
        recenterCameraToFront = false;
      }
    }

    const shouldAutoRotate = currentStage === STAGE_TREE || currentStage === STAGE_GALAXY;
    controls.autoRotate = shouldAutoRotate;
    controls.autoRotateSpeed = currentStage === STAGE_TREE ? 0.36 : 0.14;
    controls.update();

    // Smooth 4-level snow float (0 -> 3)
    smoothSnowLevel += (snowLevel - smoothSnowLevel) * (1.0 - Math.exp(-dt * 2.8));

    // Smooth cinema camera headroom lift when Level 3 Blizzard unlocks "Merry Christmas" above the star!
    const greetingActive = snowLevel === 3 && currentStage === STAGE_TREE && easterPhase === 'idle';
    const targetBlizzardCam = greetingActive ? 1.0 : 0.0;
    const prevBlizzardCam = smoothBlizzardCam;
    smoothBlizzardCam += (targetBlizzardCam - smoothBlizzardCam) * (1.0 - Math.exp(-dt * 2.4));

    // Gently shift look-target up & dolly out slightly when Blizzard greeting opens so "Merry Christmas" has generous headroom!
    const aspectNow = window.innerWidth / window.innerHeight;
    const extraLiftY = aspectNow < 0.78 ? 0.78 : 0.92;
    const extraPullDist = aspectNow < 0.78 ? 1.90 : 2.85;
    if (Math.abs(smoothBlizzardCam - prevBlizzardCam) > 0.0002 && !recenterCameraToFront) {
      const deltaCam = smoothBlizzardCam - prevBlizzardCam;
      controls.target.y += deltaCam * extraLiftY;
      // Pull camera gently outward along its current view ray without interrupting 360° orbit angle!
      const offset = camera.position.clone().sub(controls.target);
      const curDist = offset.length();
      const newDist = THREE.MathUtils.clamp(curDist + deltaCam * extraPullDist, controls.minDistance, controls.maxDistance);
      offset.setLength(newDist);
      camera.position.copy(controls.target).add(offset);
    }
    dynamicTargetLookAt.copy(targetLookAt);
    dynamicTargetLookAt.y += smoothBlizzardCam * extraLiftY;

    // Decay fingertip ripple energy smoothly
    pointerEnergy = Math.max(0, pointerEnergy - dt * 1.65);

    // Smooth ceremony dim during interactive 3-star reveal
    const targetCeremonyDim = easterPhase === 'stars' ? 1.0 : 0.0;
    ceremonyDimSmooth += (targetCeremonyDim - ceremonyDimSmooth) * (1.0 - Math.exp(-dt * 3.4));

    // 4-Tier Progressive Background Art Direction:
    //   Tier 0 (Clear): Pure obsidian midnight void (all tiers = 0)
    //   Tier 1 (Light Snow): Frosted deep-space nebula & soft horizon glow
    //   Tier 2 (Heavy Snow): Authentic Icelandic volumetric light-curtain aurora + frozen lake pine-fjord horizon
    //   Tier 3 (Blizzard / Easter Egg): Grand twin-curtain aurora cathedral + Merry Christmas 3D script!
    const t1Target = THREE.MathUtils.smoothstep(smoothSnowLevel, 0.05, 0.95);
    const t2Target = Math.max(
      THREE.MathUtils.smoothstep(smoothSnowLevel, 1.05, 1.95),
      easterPhase !== 'idle' ? 0.85 : 0.0
    );
    const t3Target = Math.max(
      THREE.MathUtils.smoothstep(smoothSnowLevel, 2.05, 2.95),
      easterPhase === 'finale' ? 1.0 : easterPhase === 'stars' ? 0.45 : 0.0
    );
    const mountainTarget = Math.min(1.0, Math.max(t2Target * 0.85, t3Target)) * currentWeights.y;

    // Progressive Anti-Gravity (Zero-G) Field:
    //   Clear = 0.10 | Light = 0.24 (gentle float) | Heavy = 0.76 (snow REVERSES UPWARD + orbital rings lift!)
    //   Blizzard or 3-Star Finale = 1.0 (full Zero-G Ascension Cathedral!)
    let zeroGTarget = 0.10;
    if (snowLevel === 1) zeroGTarget = 0.24;
    else if (snowLevel === 2) zeroGTarget = 0.76;
    else if (snowLevel >= 3) zeroGTarget = 1.0;

    if (easterPhase === 'stars') {
      zeroGTarget = Math.max(zeroGTarget, 0.56 + easterStarsLit * 0.18);
    } else if (easterPhase === 'finale') {
      zeroGTarget = 1.0;
    }
    smoothZeroG += (zeroGTarget - smoothZeroG) * (1.0 - Math.exp(-dt * 2.1));

    const bgRate = 1.0 - Math.exp(-dt * 2.4);
    smoothTier1 += (t1Target - smoothTier1) * bgRate;
    smoothTier2 += (t2Target - smoothTier2) * bgRate;
    smoothTier3 += (t3Target - smoothTier3) * bgRate;
    smoothMountainVis += (mountainTarget - smoothMountainVis) * bgRate;

    // Silky audio-reactive breathing pulse
    const musicPulse = music.getEnergyPulse(elapsed, dt);

    // Smooth real-time color grading across themes
    const targetTheme = THEMES[themeIndex];
    const themeLerp = 1.0 - Math.exp(-dt * 3.6);

    skyDome.uniforms.uSkyCenter.value.lerp(targetTheme.skyCenter, themeLerp);
    skyDome.uniforms.uSkyEdge.value.lerp(targetTheme.skyEdge, themeLerp);
    skyDome.uniforms.uAuroraA.value.lerp(targetTheme.auroraA, themeLerp);
    skyDome.uniforms.uAuroraB.value.lerp(targetTheme.auroraB, themeLerp);
    skyDome.uniforms.uAuroraC.value.lerp(targetTheme.auroraC, themeLerp);
    skyDome.uniforms.uAuroraD.value.lerp(targetTheme.auroraD, themeLerp);
    skyDome.uniforms.uSpectralMode.value += (targetTheme.spectralMode - skyDome.uniforms.uSpectralMode.value) * themeLerp;

    diamondTree.uniforms.uTreeDeep.value.lerp(targetTheme.treeDeep, themeLerp);
    diamondTree.uniforms.uTreeMid.value.lerp(targetTheme.treeMid, themeLerp);
    diamondTree.uniforms.uTreeFrost.value.lerp(targetTheme.treeFrost, themeLerp);
    diamondTree.uniforms.uTreeGold.value.lerp(targetTheme.treeGold, themeLerp);
    diamondTree.uniforms.uNamePrimary.value.lerp(targetTheme.namePrimary, themeLerp);
    diamondTree.uniforms.uNameAccent.value.lerp(targetTheme.nameAccent, themeLerp);
    diamondTree.uniforms.uGarlandCore.value.lerp(targetTheme.garlandCore, themeLerp);
    diamondTree.uniforms.uGarlandGold.value.lerp(targetTheme.garlandGold, themeLerp);
    diamondTree.uniforms.uJewelA.value.lerp(targetTheme.jewelA, themeLerp);
    diamondTree.uniforms.uJewelB.value.lerp(targetTheme.jewelB, themeLerp);
    diamondTree.uniforms.uJewelC.value.lerp(targetTheme.jewelC, themeLerp);
    diamondTree.uniforms.uJewelD.value.lerp(targetTheme.jewelD, themeLerp);
    diamondTree.uniforms.uSpectralMode.value += (targetTheme.spectralMode - diamondTree.uniforms.uSpectralMode.value) * themeLerp;
    diamondTree.uniforms.uZeroG.value = smoothZeroG;

    crystalStar.applyTheme(targetTheme, themeLerp);
    ground.applyTheme(targetTheme, themeLerp);
    snowfall.applyTheme(targetTheme, themeLerp);
    horizonMountains.applyTheme(targetTheme, themeLerp);
    fireflies.applyTheme(targetTheme, themeLerp);
    touchTrail.applyTheme(targetTheme, themeLerp);
    fireworks.applyTheme(targetTheme, themeLerp);
    blizzardGreeting.applyTheme(targetTheme, themeLerp);

    const wishPulse = crystalStar.getWishPulse();
    const blizzardGlow = THREE.MathUtils.smoothstep(smoothSnowLevel, 2.0, 3.0);

    skyDome.uniforms.uTime.value = elapsed;
    skyDome.uniforms.uTier1.value = smoothTier1;
    skyDome.uniforms.uTier2.value = smoothTier2;
    skyDome.uniforms.uTier3.value = smoothTier3;
    skyDome.uniforms.uAuroraBoost.value = wishPulse;
    skyDome.uniforms.uGalaxyWeight.value = currentWeights.z;

    diamondTree.uniforms.uTime.value = elapsed;
    diamondTree.uniforms.uWeights.value.copy(currentWeights);
    diamondTree.uniforms.uSwirl.value = swirlVal;
    diamondTree.uniforms.uReveal.value = easedReveal;
    diamondTree.uniforms.uFinaleReveal.value = easedFinaleReveal;
    diamondTree.uniforms.uPointerWorld.value.copy(smoothPointerWorld);
    diamondTree.uniforms.uPointerPower.value = pointerEnergy;
    diamondTree.uniforms.uMusicPulse.value = musicPulse;
    diamondTree.uniforms.uBlizzardGlow.value = blizzardGlow;
    diamondTree.uniforms.uCeremonyDim.value = ceremonyDimSmooth;
    diamondTree.uniforms.uWishPulse.value = wishPulse;

    // Gentle ambient suspended Zero-G fireworks while admiring the 3D Finale ("而我  为你失重")!
    if (easterPhase === 'finale') {
      finaleFireworkTimer -= dt;
      if (finaleFireworkTimer <= 0) {
        finaleFireworkTimer = 3.2 + Math.random() * 1.4;
        const side = Math.random() < 0.5 ? -1 : 1;
        const fx = side * (2.6 + Math.random() * 2.1);
        const fy = 2.1 + Math.random() * 1.3;
        fireworks.launchAt(new THREE.Vector3(fx, fy, -1.5), 0, 1.02 + Math.random() * 0.16, () => music.playFireworkSpark());
      }
    }

    horizonMountains.update(elapsed, smoothMountainVis);
    bgStars.update(elapsed);
    snowfall.update(dt, elapsed, smoothSnowLevel, currentWeights.y, smoothZeroG);
    fireflies.update(elapsed, currentWeights.y * (1.0 - ceremonyDimSmooth * 0.5), musicPulse);
    crystalStar.update(dt, elapsed, currentWeights, easedReveal, ceremonyDimSmooth, smoothZeroG, camera);
    ground.update(elapsed, currentWeights, wishPulse, musicPulse, smoothZeroG);
    touchTrail.update(dt, smoothZeroG);
    fireworks.update(dt, elapsed, smoothZeroG);
    blizzardGreeting.update(dt, elapsed, greetingActive, camera, smoothZeroG);

    renderer.render(scene, camera);
  }

  animate();
}

init();
