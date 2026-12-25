/**
 * Unified Romantic Music Engine:
 * - Optional custom local MP3 tracks placed in public/audio/ and registered in src/config.js
 * - 5 Built-in studio-grade synthesized Crystal Celesta & Felt-Harp Christmas / Winter Music Boxes
 *   with algorithmic stereo cathedral hall reverb (zero external dependencies)
 * - Interactive Web Audio SFX: progressive wishing wind-chimes, firework sparkles & harp swells
 */

const NOTE_FREQ = {};
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
for (let oct = 2; oct <= 7; oct++) {
  for (let i = 0; i < 12; i++) {
    const midi = (oct + 1) * 12 + i;
    NOTE_FREQ[`${NOTE_NAMES[i]}${oct}`] = 440 * Math.pow(2, (midi - 69) / 12);
  }
}

function buildPhraseTrack(items, beatScale = 0.54, endRest = 1.4) {
  const events = [];
  let t = 0;
  for (const [mel, dur, chord] of items) {
    events.push({ time: t, mel, dur: dur * beatScale, chord: chord || null });
    t += dur * beatScale;
  }
  return { events, totalDuration: t + endRest };
}

const SYNTH_SCORES = {
  // Original Antigravity Zero-G Theme: Floating Lydian Maj9 Astral Celesta & Glass Harp
  'zero-g-starlight': buildPhraseTrack(
    [
      // Ascending weightless Cmaj9(#11) cosmos motif
      ['G5', 1.5, ['C3', 'G3', 'B3', 'D4']],
      ['A5', 0.5, null],
      ['B5', 1.0, ['E4', 'G4']],
      ['F#5', 3.0, ['D3', 'A3', 'D4', 'F#4']],

      ['G5', 1.5, ['C3', 'G3', 'B3', 'E4']],
      ['B5', 0.5, null],
      ['D6', 1.0, ['G4', 'B4']],
      ['A5', 3.0, ['A2', 'E3', 'A3', 'C4', 'E4']],

      // Floating anti-gravity shimmer cascade
      ['E5', 1.0, ['F3', 'C4', 'E4', 'A4']],
      ['G5', 1.0, ['C4', 'G4']],
      ['B5', 1.0, ['F3', 'A3', 'E4']],
      ['C6', 1.5, ['C3', 'G3', 'B3', 'E4']],
      ['B5', 0.5, null],
      ['G5', 1.0, ['G3', 'D4']],

      ['F#5', 2.0, ['D3', 'A3', 'C4', 'F#4']],
      ['G5', 1.0, ['A3', 'D4']],
      ['A5', 3.0, ['G3', 'B3', 'D4', 'F#4']],

      // High-altitude orbital aurora swell
      ['D6', 1.5, ['C3', 'G3', 'B3', 'E4']],
      ['C6', 0.5, null],
      ['B5', 1.0, ['G3', 'E4']],
      ['A5', 1.5, ['A2', 'E3', 'A3', 'C4']],
      ['G5', 0.5, null],
      ['E5', 1.0, ['E3', 'B3']],

      ['F#5', 1.5, ['D3', 'A3', 'D4', 'F#4']],
      ['G5', 0.5, null],
      ['A5', 1.0, ['A3', 'E4']],
      ['B5', 1.5, ['G2', 'D3', 'G3', 'B3']],
      ['D6', 1.5, ['D4', 'F#4', 'A4']],

      ['E6', 2.0, ['C3', 'G3', 'B3', 'D4', 'E4']],
      ['D6', 1.0, ['G3', 'B3']],
      ['B5', 1.5, ['F3', 'C4', 'E4', 'A4']],
      ['A5', 0.5, null],
      ['G5', 1.0, ['D3', 'A3', 'C4']],
      ['G5', 4.5, ['C3', 'G3', 'B3', 'D4', 'E4']],
    ],
    0.56,
    1.8
  ),

  'silent-night': buildPhraseTrack(
    [
      ['C5', 1.5, ['F3', 'A3', 'C4', 'E4']],
      ['D5', 0.5, null],
      ['C5', 1.0, ['C4', 'F4']],
      ['A4', 3.0, ['F3', 'C4', 'A4']],

      ['C5', 1.5, ['F3', 'A3', 'C4', 'E4']],
      ['D5', 0.5, null],
      ['C5', 1.0, ['C4', 'F4']],
      ['A4', 3.0, ['F3', 'C4', 'A4']],

      ['G5', 2.0, ['C3', 'G3', 'C4', 'E4']],
      ['G5', 1.0, ['G3', 'E4']],
      ['E5', 3.0, ['C3', 'G3', 'B3', 'E4']],

      ['F5', 2.0, ['F3', 'A3', 'C4', 'F4']],
      ['F5', 1.0, ['A3', 'C4']],
      ['C5', 3.0, ['F3', 'A3', 'C4', 'E4']],

      ['D5', 2.0, ['A#3', 'D4', 'F4']],
      ['D5', 1.0, ['F3', 'A#3']],
      ['F5', 1.5, ['A#3', 'D4', 'F4']],
      ['E5', 0.5, null],
      ['D5', 1.0, ['A#3', 'D4']],

      ['C5', 1.5, ['F3', 'A3', 'C4']],
      ['D5', 0.5, null],
      ['C5', 1.0, ['A3', 'C4']],
      ['A4', 3.0, ['F3', 'A3', 'C4', 'E4']],

      ['G5', 2.0, ['C3', 'G3', 'A#3', 'E4']],
      ['G5', 1.0, ['G3', 'C4']],
      ['A#5', 1.5, ['C3', 'G3', 'A#3', 'E4']],
      ['G5', 0.5, null],
      ['E5', 1.0, ['G3', 'C4']],

      ['F5', 3.0, ['F3', 'A3', 'C4', 'E4']],
      ['A5', 3.0, ['D3', 'A3', 'C4', 'F4']],

      ['F5', 1.5, ['F3', 'A3', 'C4']],
      ['C5', 0.5, null],
      ['A4', 1.0, ['A3', 'C4']],
      ['C5', 1.5, ['C3', 'G3', 'A#3', 'E4']],
      ['A#4', 0.5, null],
      ['G4', 1.0, ['G3', 'A#3']],
      ['F4', 4.5, ['F3', 'A3', 'C4', 'E4', 'A4']],
    ],
    0.58
  ),

  // Pachelbel Canon in D — Winter First-Snow Music Box arrangement
  'canon-snow': buildPhraseTrack(
    [
      // Gentle crystalline theme (D -> A -> Bm -> F#m -> G -> D -> G -> A)
      ['F#5', 2.0, ['D3', 'A3', 'D4', 'F#4']],
      ['E5', 2.0, ['A2', 'E3', 'A3', 'C#4']],
      ['D5', 2.0, ['B2', 'F#3', 'B3', 'D4']],
      ['C#5', 2.0, ['F#2', 'C#3', 'F#3', 'A3']],
      ['B4', 2.0, ['G2', 'D3', 'G3', 'B3']],
      ['A4', 2.0, ['D3', 'A3', 'D4', 'F#4']],
      ['B4', 2.0, ['G2', 'D3', 'G3', 'B3']],
      ['C#5', 2.0, ['A2', 'E3', 'A3', 'C#4']],

      // Flowing snowfall variation
      ['D5', 1.0, ['D3', 'A3', 'F#4']],
      ['F#5', 1.0, ['D4', 'A4']],
      ['A5', 1.0, ['A2', 'E3', 'C#4']],
      ['G5', 1.0, ['E4', 'A4']],
      ['F#5', 1.0, ['B2', 'F#3', 'D4']],
      ['D5', 1.0, ['F#4', 'B4']],
      ['F#5', 1.0, ['F#2', 'C#3', 'A3']],
      ['E5', 1.0, ['C#4', 'F#4']],

      ['D5', 1.0, ['G2', 'D3', 'B3']],
      ['B4', 1.0, ['G3', 'D4']],
      ['D5', 1.0, ['D3', 'A3', 'F#4']],
      ['A5', 1.0, ['F#4', 'D5']],
      ['G5', 1.0, ['G2', 'D3', 'B3']],
      ['B5', 1.0, ['G3', 'D4']],
      ['A5', 1.0, ['A2', 'E3', 'C#4']],
      ['G5', 1.0, ['E4', 'C#5']],

      // Shimmering high-register snowflake cascade
      ['F#5', 0.5, ['D3', 'A3', 'D4']],
      ['E5', 0.5, null],
      ['F#5', 0.5, null],
      ['D5', 0.5, ['A3', 'F#4']],
      ['E5', 0.5, ['A2', 'E3', 'C#4']],
      ['C#5', 0.5, null],
      ['A4', 0.5, null],
      ['E5', 0.5, ['E4', 'A4']],

      ['D5', 0.5, ['B2', 'F#3', 'D4']],
      ['C#5', 0.5, null],
      ['B4', 0.5, null],
      ['D5', 0.5, ['F#3', 'B3']],
      ['C#5', 0.5, ['F#2', 'C#3', 'A3']],
      ['B4', 0.5, null],
      ['A4', 0.5, null],
      ['C#5', 0.5, ['C#4', 'F#4']],

      ['B4', 1.0, ['G2', 'D3', 'G3', 'B3']],
      ['G5', 1.0, ['D4', 'B4']],
      ['F#5', 1.0, ['D3', 'A3', 'D4', 'F#4']],
      ['D5', 1.0, ['A3', 'F#4']],
      ['E5', 1.5, ['G2', 'D3', 'G3', 'B3']],
      ['C#5', 0.5, ['A2', 'E3', 'A3']],
      ['D5', 4.0, ['D3', 'A3', 'D4', 'F#4', 'A4']],
    ],
    0.50
  ),

  'jingle-bells': buildPhraseTrack(
    [
      ['E5', 1.0, ['C3', 'G3', 'B3', 'E4']],
      ['E5', 1.0, ['G3', 'C4']],
      ['E5', 2.0, ['C3', 'G3', 'E4']],

      ['E5', 1.0, ['A3', 'E4', 'G4']],
      ['E5', 1.0, ['E3', 'C4']],
      ['E5', 2.0, ['A3', 'C4', 'E4']],

      ['E5', 1.0, ['F3', 'A3', 'C4', 'E4']],
      ['G5', 1.0, ['C4', 'E4']],
      ['C5', 1.5, ['F3', 'A3', 'C4']],
      ['D5', 0.5, null],
      ['E5', 4.0, ['C3', 'G3', 'B3', 'E4']],

      ['F5', 1.0, ['F3', 'A3', 'C4', 'F4']],
      ['F5', 1.0, ['A3', 'C4']],
      ['F5', 1.5, ['D3', 'A3', 'D4', 'F4']],
      ['F5', 0.5, null],

      ['F5', 1.0, ['C3', 'G3', 'C4', 'E4']],
      ['E5', 1.0, ['G3', 'C4']],
      ['E5', 1.0, ['A3', 'C4', 'E4']],
      ['E5', 0.5, null],
      ['E5', 0.5, null],

      ['G5', 1.0, ['G3', 'B3', 'D4', 'F4']],
      ['G5', 1.0, ['D3', 'G3', 'B3']],
      ['F5', 1.0, ['G3', 'B3', 'D4']],
      ['D5', 1.0, ['G3', 'F4']],
      ['C5', 4.5, ['C3', 'G3', 'C4', 'E4', 'G4']],
    ],
    0.50
  ),

  'merry-christmas': buildPhraseTrack(
    [
      ['G4', 1.0, ['C3', 'G3', 'E4']],
      ['C5', 1.0, ['C3', 'G3', 'C4', 'E4']],
      ['C5', 0.5, null],
      ['D5', 0.5, null],
      ['C5', 0.5, ['G3', 'E4']],
      ['B4', 0.5, null],

      ['A4', 1.0, ['F3', 'A3', 'C4', 'E4']],
      ['A4', 1.0, ['C4', 'F4']],
      ['A4', 1.0, null],

      ['D5', 1.0, ['D3', 'A3', 'D4', 'F4']],
      ['D5', 0.5, null],
      ['E5', 0.5, null],
      ['D5', 0.5, ['A3', 'F4']],
      ['C5', 0.5, null],

      ['B4', 1.0, ['G3', 'B3', 'D4', 'F4']],
      ['G4', 1.0, ['G3', 'D4']],
      ['G4', 1.0, null],

      ['E5', 1.0, ['E3', 'B3', 'E4', 'G4']],
      ['E5', 0.5, null],
      ['F5', 0.5, null],
      ['E5', 0.5, ['B3', 'G4']],
      ['D5', 0.5, null],

      ['C5', 1.0, ['A3', 'C4', 'E4', 'G4']],
      ['A4', 1.0, ['E3', 'C4']],
      ['G4', 0.5, null],
      ['G4', 0.5, null],

      ['A4', 1.0, ['F3', 'C4', 'F4']],
      ['D5', 1.0, ['G3', 'B3', 'D4', 'F4']],
      ['B4', 1.0, ['G3', 'D4']],
      ['C5', 3.5, ['C3', 'G3', 'C4', 'E4', 'G4']],
    ],
    0.53
  ),

  // O Holy Night — Dreamy Starlight Music Box
  'o-holy-night': buildPhraseTrack(
    [
      ['E5', 2.0, ['C3', 'G3', 'C4', 'E4']],
      ['E5', 1.0, ['G3', 'C4']],
      ['E5', 1.5, ['C3', 'G3', 'E4']],
      ['G5', 1.5, ['C3', 'G3', 'B3', 'E4']],

      ['G5', 1.5, ['F3', 'A3', 'C4', 'F4']],
      ['A5', 0.5, null],
      ['A5', 1.0, ['C4', 'F4']],
      ['F5', 1.5, ['F3', 'A3', 'C4']],
      ['A5', 1.5, ['F3', 'A3', 'D4']],

      ['C6', 3.0, ['C3', 'G3', 'C4', 'E4', 'G4']],
      ['G5', 1.5, ['C3', 'G3', 'E4']],
      ['E5', 1.5, ['G3', 'C4']],

      ['D5', 1.5, ['G3', 'B3', 'D4', 'F4']],
      ['E5', 0.5, null],
      ['F5', 1.0, ['G3', 'D4']],
      ['G5', 1.5, ['G3', 'B3', 'F4']],
      ['F5', 1.5, ['G3', 'B3', 'D4']],

      ['E5', 3.0, ['C3', 'G3', 'C4', 'E4']],
      ['C5', 1.5, ['A3', 'E4']],
      ['D5', 1.5, ['F3', 'A3', 'C4']],

      ['E5', 1.5, ['C3', 'G3', 'C4', 'E4']],
      ['G5', 1.5, ['G3', 'B3', 'D4']],
      ['C5', 4.5, ['C3', 'G3', 'C4', 'E4', 'G4']],
    ],
    0.56
  ),
};

export const BUILTIN_SYNTH_TRACKS = [
  { id: 'zero-g-starlight', title: '失重星海', subtitle: 'Zero-G 星际八音盒', type: 'synth' },
  { id: 'silent-night', title: '平安夜', subtitle: '水晶八音盒', type: 'synth' },
  { id: 'canon-snow', title: '卡农 · 初雪', subtitle: '冰雪八音盒', type: 'synth' },
  { id: 'jingle-bells', title: '铃儿响叮当', subtitle: '雪夜慢板', type: 'synth' },
  { id: 'merry-christmas', title: '祝你圣诞快乐', subtitle: '圆舞曲八音盒', type: 'synth' },
  { id: 'o-holy-night', title: '圣善夜', subtitle: '星光八音盒', type: 'synth' },
];

export class RomanticMusicEngine {
  constructor(customAudioTracks = []) {
    this.tracks = [...customAudioTracks, ...BUILTIN_SYNTH_TRACKS];
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.freqData = null;
    this.reverbNode = null;
    this.reverbGain = null;
    this.dryGain = null;
    this.smoothPulse = 0;

    // Native HTML5 Audio element for real MP3 playback (smooth streaming on mobile WeChat)
    this.audioEl = new Audio();
    this.audioEl.loop = true;
    this.audioEl.preload = 'metadata';
    this.audioEl.playsInline = true;
    this.audioEl.setAttribute('playsinline', '');
    this.audioEl.setAttribute('webkit-playsinline', '');
    this.audioEl.volume = 0;

    this.currentTrackIndex = 0;
    this.isPlaying = false;
    this.isMuted = false;
    this.userExplicitlyPaused = false;

    this.timerId = null;
    this.fadeInterval = null;
    this.nextEventIndex = 0;
    this.loopStartTime = 0;
  }

  getTracks() {
    return this.tracks;
  }

  /**
   * Probes optional custom MP3 files (for clean GitHub open-source fallback when private MP3s are absent)
   */
  async pruneMissingCustomTracks() {
    const valid = [];
    for (const t of this.tracks) {
      if (t.type !== 'audio') {
        valid.push(t);
        continue;
      }
      try {
        const res = await fetch(t.src, { method: 'HEAD' });
        if (res.ok) valid.push(t);
      } catch {
        // Skip absent custom audio gracefully
      }
    }
    this.tracks = valid.length ? valid : [...BUILTIN_SYNTH_TRACKS];
    if (this.currentTrackIndex >= this.tracks.length) {
      this.currentTrackIndex = 0;
    }
    return this.tracks;
  }

  getCurrentTrack() {
    return this.tracks[this.currentTrackIndex] || this.tracks[0];
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.65;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.85;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.68;
    this.dryGain.connect(this.masterGain);

    this.reverbNode = this.ctx.createConvolver();
    this.reverbNode.buffer = this._createReverbImpulse(3.1, 2.4);

    const reverbFilter = this.ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 3400;

    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.48;

    this.reverbNode.connect(reverbFilter);
    reverbFilter.connect(this.reverbGain);
    this.reverbGain.connect(this.masterGain);
  }

  _createReverbImpulse(durationSec, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = this.ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const n = i / length;
        const env = Math.pow(1 - n, decay) * Math.min(1, i / (rate * 0.025));
        const white = (Math.random() * 2 - 1) * env;
        prev = prev * 0.55 + white * 0.45;
        data[i] = prev;
      }
    }
    return impulse;
  }

  _routeVoice(node, panVal = 0) {
    if (this.ctx.createStereoPanner) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, panVal));
      node.connect(panner);
      panner.connect(this.dryGain);
      panner.connect(this.reverbNode);
    } else {
      node.connect(this.dryGain);
      node.connect(this.reverbNode);
    }
  }

  _playCelestaNote(freq, startTime, duration, velocity = 0.24) {
    if (!this.ctx || !freq) return;

    const voiceGain = this.ctx.createGain();
    const tail = Math.max(1.5, duration * 1.45);
    voiceGain.gain.setValueAtTime(0.0001, startTime);
    voiceGain.gain.linearRampToValueAtTime(velocity, startTime + 0.012);
    voiceGain.gain.exponentialRampToValueAtTime(velocity * 0.32, startTime + 0.32);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + tail);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.connect(voiceGain);

    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.0, startTime);
    g2.gain.setValueAtTime(velocity * 0.22, startTime);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.48);
    osc2.connect(g2);
    g2.connect(voiceGain);

    const osc3 = this.ctx.createOscillator();
    const g3 = this.ctx.createGain();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 5.42, startTime);
    g3.gain.setValueAtTime(velocity * 0.065, startTime);
    g3.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);
    osc3.connect(g3);
    g3.connect(voiceGain);

    const pan = Math.max(-0.45, Math.min(0.45, Math.log2(freq / 523.25) * 0.28));
    this._routeVoice(voiceGain, pan);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(startTime + tail + 0.05);
    osc2.stop(startTime + 0.55);
    osc3.stop(startTime + 0.12);
  }

  _playAccompanimentChord(notes, startTime, duration) {
    if (!this.ctx || !notes || !notes.length) return;

    notes.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const t0 = startTime + idx * 0.068;
      const tail = Math.max(1.8, duration * 1.6);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, t0);
      filter.frequency.exponentialRampToValueAtTime(420, t0 + tail);

      const gain = this.ctx.createGain();
      const vel = idx === 0 ? 0.075 : 0.055;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vel, t0 + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);

      osc.connect(filter);
      filter.connect(gain);
      const pan = (idx / Math.max(1, notes.length - 1) - 0.5) * 0.55;
      this._routeVoice(gain, pan);

      osc.start(t0);
      osc.stop(t0 + tail + 0.05);
    });
  }

  _stopSynthLoop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _fadeAudioVolume(targetVol, durationMs = 650, onDone = null) {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
    const startVol = this.audioEl.volume;
    const steps = Math.max(1, Math.round(durationMs / 25));
    let step = 0;
    this.fadeInterval = window.setInterval(() => {
      step++;
      const t = Math.min(1, step / steps);
      this.audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t >= 1) {
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
        if (onDone) onDone();
      }
    }, 25);
  }

  _scheduleSynthAhead(score) {
    if (!this.isPlaying || !this.ctx || !score) return;
    const lookAhead = 0.25;
    const now = this.ctx.currentTime;

    while (true) {
      const ev = score.events[this.nextEventIndex];
      const scheduledTime = this.loopStartTime + ev.time;
      if (scheduledTime > now + lookAhead) break;

      if (scheduledTime >= now - 0.08) {
        if (ev.mel && NOTE_FREQ[ev.mel]) {
          const vel = 0.21 + Math.random() * 0.04;
          this._playCelestaNote(NOTE_FREQ[ev.mel], scheduledTime, ev.dur, vel);
        }
        if (ev.chord) {
          this._playAccompanimentChord(ev.chord, scheduledTime, ev.dur);
        }
      }

      this.nextEventIndex++;
      if (this.nextEventIndex >= score.events.length) {
        this.nextEventIndex = 0;
        this.loopStartTime += score.totalDuration;
      }
    }
  }

  async _ensureAudioContextReady() {
    this._initContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Ignore if gesture not ready
      }
    }
  }

  /**
   * Starts playing the currently selected track (MP3 or synthesized crystal music box)
   */
  async playCurrent(fromAutoGesture = false) {
    if (fromAutoGesture && this.userExplicitlyPaused) return false;

    await this._ensureAudioContextReady();
    const track = this.getCurrentTrack();
    this.isMuted = false;

    if (track.type === 'audio') {
      this._stopSynthLoop();
      // Keep synth bus softly ready for top-star wind chimes!
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0.62, now);
      }

      const desiredSrc = new URL(track.src, window.location.href).href;
      if (this.audioEl.src !== desiredSrc) {
        this.audioEl.src = track.src;
      }

      // Graceful fallback: if a custom MP3 file isn't deployed (e.g. open-source GitHub clone),
      // seamlessly fall back to the first built-in crystal music box track!
      try {
        await this.audioEl.play();
        this.isPlaying = true;
        this._fadeAudioVolume(0.86, 800);
        return true;
      } catch (err) {
        if (err && err.name !== 'NotAllowedError' && this.tracks.length > 1) {
          const synthIdx = this.tracks.findIndex((t) => t.type === 'synth');
          if (synthIdx >= 0 && synthIdx !== this.currentTrackIndex) {
            this.tracks.splice(this.currentTrackIndex, 1);
            this.currentTrackIndex = 0;
            return await this.playCurrent(false);
          }
        }
        return false;
      }
    } else {
      // Stop HTML5 audio track gracefully
      if (!this.audioEl.paused) {
        this._fadeAudioVolume(0, 260, () => this.audioEl.pause());
      }
      this._stopSynthLoop();

      if (!this.ctx) return false;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.66, now + 0.85);

      const score = SYNTH_SCORES[track.id];
      this.isPlaying = true;
      this.nextEventIndex = 0;
      this.loopStartTime = now + 0.12;
      this._scheduleSynthAhead(score);
      this.timerId = window.setInterval(() => this._scheduleSynthAhead(score), 90);
      return true;
    }
  }

  async selectTrack(index) {
    if (index < 0 || index >= this.tracks.length) return false;
    const changed = index !== this.currentTrackIndex;
    this.currentTrackIndex = index;
    this.userExplicitlyPaused = false;

    if (changed && this.tracks[index].type === 'audio') {
      this.audioEl.currentTime = 0;
    }
    return await this.playCurrent(false);
  }

  pause() {
    this.isPlaying = false;
    this.isMuted = true;
    this.userExplicitlyPaused = true;
    this._stopSynthLoop();

    if (!this.audioEl.paused) {
      this._fadeAudioVolume(0, 320, () => {
        if (!this.isPlaying) this.audioEl.pause();
      });
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
    }
  }

  async togglePlay() {
    if (this.isPlaying && !this.isMuted) {
      this.pause();
      return false;
    }
    this.userExplicitlyPaused = false;
    return await this.playCurrent(false);
  }

  /**
   * Shimmering crystal wind-chime on Top Star tap!
   * Progressively builds excitement across tap 1 -> tap 2 -> radiant chord on tap 3!
   */
  playWishChime(tapStep = 3) {
    if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + 0.01;
    const volScale = this.getCurrentTrack().type === 'audio' ? 0.72 : 1.0;

    if (tapStep === 1) {
      ['C6', 'E6', 'G6'].forEach((n, idx) => {
        const f = NOTE_FREQ[n];
        if (f) this._playCelestaNote(f, now + idx * 0.055, 1.3, 0.11 * volScale);
      });
    } else if (tapStep === 2) {
      ['E6', 'G6', 'B6', 'D7'].forEach((n, idx) => {
        const f = NOTE_FREQ[n];
        if (f) this._playCelestaNote(f, now + idx * 0.052, 1.5, 0.12 * volScale);
      });
    } else {
      const chimeNotes = ['C6', 'E6', 'G6', 'B6', 'D7', 'E7', 'G7'];
      chimeNotes.forEach((n, idx) => {
        const f = NOTE_FREQ[n];
        if (f) this._playCelestaNote(f, now + idx * 0.05, 2.2, (0.13 - idx * 0.008) * volScale);
      });
      this._playAccompanimentChord(['C4', 'G4', 'B4', 'E5'], now + 0.04, 2.6);
    }
  }

  /**
   * Returns a silky smoothed 0..1 audio-reactive breathing pulse for garlands, rings, and fireflies.
   * Uses real Web Audio AnalyserNode for synthesized music boxes and a gentle iOS-safe time-synced
   * musical breath envelope for HTML5 MP3 playback (avoids iOS Safari MediaElementAudioSource mute bugs).
   */
  getEnergyPulse(elapsed, dt) {
    let raw = 0;
    if (this.isPlaying && !this.isMuted) {
      const track = this.getCurrentTrack();
      if (track && track.type === 'audio' && !this.audioEl.paused) {
        const t = this.audioEl.currentTime;
        // Silky ballad breathing cadence synced to song playback time (~72 BPM sway)
        const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 2.45), 2.0);
        const swell = 0.5 + 0.5 * Math.sin(t * 0.62);
        raw = 0.25 + beat * 0.45 + swell * 0.25;
      } else if (this.analyser && this.freqData) {
        this.analyser.getByteFrequencyData(this.freqData);
        let sum = 0;
        const bins = 24;
        for (let i = 1; i <= bins; i++) sum += this.freqData[i];
        raw = Math.min(1.0, (sum / (bins * 255)) * 2.8);
      }
    }
    const rate = 1.0 - Math.exp(-dt * 5.0);
    this.smoothPulse += (raw - this.smoothPulse) * rate;
    return this.smoothPulse;
  }

  /**
   * Delicate sparkling shimmer chime when a cold firework blossoms in the night sky
   */
  playFireworkSpark() {
    if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
    const volScale = this.getCurrentTrack().type === 'audio' ? 0.55 : 0.85;
    const now = this.ctx.currentTime + 0.01;
    ['G6', 'B6', 'D7', 'F#7', 'A7'].forEach((n, idx) => {
      const f = NOTE_FREQ[n];
      if (f) this._playCelestaNote(f, now + idx * 0.032, 1.4, (0.095 - idx * 0.01) * volScale);
    });
  }

  /**
   * Soft cosmic harp arpeggio on stage cycle
   */
  playGalaxySwell(expanding) {
    if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
    const volScale = this.getCurrentTrack().type === 'audio' ? 0.55 : 1.0;
    const notes = expanding
      ? ['C5', 'G5', 'B5', 'D6', 'E6']
      : ['E6', 'D6', 'B5', 'G5', 'C5'];
    const now = this.ctx.currentTime + 0.01;
    notes.forEach((n, idx) => {
      const f = NOTE_FREQ[n];
      if (!f) return;
      this._playCelestaNote(f, now + idx * 0.058, 1.3, 0.08 * volScale);
    });
  }
}
