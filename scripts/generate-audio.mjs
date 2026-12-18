/**
 * REVERIE — Original Procedural Polyphonic Audio Generator
 * Synthesizes 12 genuinely musical, emotionally distinct stereo WAV tracks
 * into public/audio/*.wav so playback, seeking, Web Audio FFT analysis,
 * and beat-locked lyric synchronization work 100% reliably offline & online.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'public', 'audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SAMPLE_RATE = 22050; // Crisp, warm, compact (~2.1MB per 48s stereo? Actually 22050 * 2 * 2 * 48 = 4.2MB; let's use 16000Hz stereo or 22050Hz mono+stereo width — wait: 22050Hz 16-bit mono is 2.1MB, stereo is 4.2MB. 16000Hz stereo is 3.0MB. Let's use 22050Hz stereo for lush stereo width, 44 seconds = 3.8MB, super fast locally!)

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Deterministic pseudo-random for reproducible textures (rain, vinyl crackle)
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

function writeWavStereo(filePath, left, right, sampleRate) {
  const numSamples = left.length;
  const numChannels = 2;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    // Soft saturation limiter for warm analog mastering
    const l = Math.tanh(left[i] * 0.92);
    const r = Math.tanh(right[i] * 0.92);
    buffer.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32767))), offset);
    buffer.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32767))), offset + 2);
    offset += 4;
  }

  fs.writeFileSync(filePath, buffer);
}

// Simple stereo feedback delay + subtle algorithmic reverb tail
function applyStereoSpace(left, right, sampleRate, wet = 0.28, delaySec = 0.32) {
  const n = left.length;
  const dL = Math.floor(delaySec * sampleRate);
  const dR = Math.floor((delaySec * 1.17) * sampleRate);
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  let lpL = 0;
  let lpR = 0;

  for (let i = 0; i < n; i++) {
    const tapL = i >= dL ? outR[i - dL] * 0.44 : 0;
    const tapR = i >= dR ? outL[i - dR] * 0.42 : 0;
    // Gentle low-pass damping on echoes
    lpL = lpL * 0.72 + tapL * 0.28;
    lpR = lpR * 0.72 + tapR * 0.28;
    outL[i] = left[i] + lpL * wet;
    outR[i] = right[i] + lpR * wet;
  }
  return [outL, outR];
}

// Add a musical note with rich harmonics & envelope
function addVoice(left, right, sampleRate, startSec, durSec, freq, gain, pan, voiceType, wobble = 0) {
  const startIdx = Math.floor(startSec * sampleRate);
  const totalSamples = Math.floor(durSec * sampleRate);
  const endIdx = Math.min(left.length, startIdx + totalSamples);
  if (startIdx >= left.length || endIdx <= 0) return;

  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = Math.max(0, startIdx); i < endIdx; i++) {
    const t = (i - startIdx) / sampleRate;
    const norm = t / durSec;

    let env = 1;
    let sample = 0;

    if (voiceType === 'pad') {
      const att = Math.min(1, t / 0.85);
      const rel = Math.min(1, (durSec - t) / 1.1);
      env = att * rel;
      const vib = 1 + Math.sin(2 * Math.PI * 0.45 * t) * (0.002 + wobble);
      const f = freq * vib;
      sample =
        0.55 * Math.sin(2 * Math.PI * f * t) +
        0.24 * Math.sin(2 * Math.PI * f * 2 * t + 0.4) * (0.5 + 0.5 * Math.sin(t * 0.8)) +
        0.14 * Math.sin(2 * Math.PI * f * 1.5 * t) +
        0.08 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 0.6);
    } else if (voiceType === 'rhodes') {
      const att = Math.min(1, t / 0.018);
      env = att * Math.exp(-t * 1.15) * Math.min(1, (durSec - t) / 0.15);
      const trem = 0.88 + 0.12 * Math.sin(2 * Math.PI * 4.2 * t);
      const f = freq * (1 + Math.sin(2 * Math.PI * 0.8 * t) * wobble);
      const bell = Math.sin(2 * Math.PI * f * 7 * t) * Math.exp(-t * 16) * 0.14;
      sample =
        (0.68 * Math.sin(2 * Math.PI * f * t) +
          0.22 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 2.5) +
          0.08 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 5) +
          bell) *
        trem;
    } else if (voiceType === 'piano') {
      const att = Math.min(1, t / 0.01);
      env = att * Math.exp(-t * 1.45) * Math.min(1, (durSec - t) / 0.12);
      sample =
        0.62 * Math.sin(2 * Math.PI * freq * t) +
        0.24 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 2.2) +
        0.10 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 4.2) +
        0.04 * Math.sin(2 * Math.PI * freq * 4 * t) * Math.exp(-t * 7.5);
    } else if (voiceType === 'bell') {
      const att = Math.min(1, t / 0.008);
      env = att * Math.exp(-t * 2.2);
      const fm = Math.sin(2 * Math.PI * freq * 2.0 * t) * Math.exp(-t * 4.0) * 1.4;
      sample =
        0.65 * Math.sin(2 * Math.PI * freq * t + fm) +
        0.25 * Math.sin(2 * Math.PI * freq * 3.01 * t) * Math.exp(-t * 3.5);
    } else if (voiceType === 'pluck') {
      const att = Math.min(1, t / 0.005);
      env = att * Math.exp(-t * 4.2);
      sample =
        0.55 * Math.sin(2 * Math.PI * freq * t) +
        0.30 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 6) +
        0.15 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 9);
    } else if (voiceType === 'bass') {
      const att = Math.min(1, t / 0.03);
      const rel = Math.min(1, (durSec - t) / 0.12);
      env = att * rel * (0.65 + 0.35 * Math.exp(-t * 2.5));
      sample =
        0.72 * Math.sin(2 * Math.PI * freq * t) +
        0.22 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 1.8) +
        0.06 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 4);
    } else if (voiceType === 'brass') {
      const att = Math.min(1, t / 0.14);
      const rel = Math.min(1, (durSec - t) / 0.2);
      env = att * rel;
      const bright = Math.min(1, t / 0.25);
      sample =
        0.48 * Math.sin(2 * Math.PI * freq * t) +
        0.26 * Math.sin(2 * Math.PI * freq * 2 * t) * bright +
        0.15 * Math.sin(2 * Math.PI * freq * 3 * t) * bright +
        0.09 * Math.sin(2 * Math.PI * freq * 4 * t) * bright * 0.7;
    }

    const v = sample * env * gain;
    left[i] += v * panL;
    right[i] += v * panR;
  }
}

function addKick(left, right, sampleRate, startSec, gain = 0.45) {
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor(0.26 * sampleRate);
  const endIdx = Math.min(left.length, startIdx + len);
  let phase = 0;
  for (let i = Math.max(0, startIdx); i < endIdx; i++) {
    const t = (i - startIdx) / sampleRate;
    const freq = 42 + 105 * Math.exp(-t * 26);
    phase += (2 * Math.PI * freq) / sampleRate;
    const env = Math.exp(-t * 11) * Math.min(1, t / 0.004);
    const s = Math.sin(phase) * env * gain;
    left[i] += s;
    right[i] += s;
  }
}

function addSnareOrBrush(left, right, sampleRate, startSec, gain = 0.18, rng, soft = true) {
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor((soft ? 0.18 : 0.22) * sampleRate);
  const endIdx = Math.min(left.length, startIdx + len);
  let lp = 0;
  for (let i = Math.max(0, startIdx); i < endIdx; i++) {
    const t = (i - startIdx) / sampleRate;
    const env = Math.exp(-t * (soft ? 18 : 14));
    const noise = rng() * 2 - 1;
    lp = lp * (soft ? 0.65 : 0.35) + noise * (soft ? 0.35 : 0.65);
    const body = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 24) * 0.35;
    const s = (lp * 0.75 + body) * env * gain;
    left[i] += s * 0.96;
    right[i] += s * 1.04;
  }
}

function addHiHat(left, right, sampleRate, startSec, gain = 0.06, rng, pan = 0.15) {
  const startIdx = Math.floor(startSec * sampleRate);
  const len = Math.floor(0.06 * sampleRate);
  const endIdx = Math.min(left.length, startIdx + len);
  let prev = 0;
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = Math.max(0, startIdx); i < endIdx; i++) {
    const t = (i - startIdx) / sampleRate;
    const noise = rng() * 2 - 1;
    const hp = noise - prev * 0.85;
    prev = noise;
    const s = hp * Math.exp(-t * 55) * gain;
    left[i] += s * panL;
    right[i] += s * panR;
  }
}

function addAmbience(left, right, sampleRate, type, level, seed) {
  const rng = mulberry32(seed);
  const n = left.length;
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const fade = Math.min(1, t / 2.5) * Math.min(1, (n / sampleRate - t) / 2.5);
    if (type === 'rain') {
      const nL = rng() * 2 - 1;
      const nR = rng() * 2 - 1;
      lpL = lpL * 0.82 + nL * 0.18;
      lpR = lpR * 0.82 + nR * 0.18;
      const swell = 0.8 + 0.2 * Math.sin(t * 0.35);
      left[i] += lpL * level * swell * fade;
      right[i] += lpR * level * swell * fade;
    } else if (type === 'vinyl') {
      const hiss = (rng() * 2 - 1) * 0.25;
      lpL = lpL * 0.7 + hiss * 0.3;
      const crackle = rng() > 0.9994 ? (rng() * 2 - 1) * 1.8 : 0;
      left[i] += (lpL + crackle) * level * fade;
      right[i] += (lpL + crackle * 0.7) * level * fade;
    } else if (type === 'air') {
      const nL = rng() * 2 - 1;
      const nR = rng() * 2 - 1;
      lpL = lpL * 0.94 + nL * 0.06;
      lpR = lpR * 0.94 + nR * 0.06;
      left[i] += lpL * level * fade;
      right[i] += lpR * level * fade;
    }
  }
}

const TRACKS = [
  {
    id: 'nocturne-in-cobalt',
    duration: 44,
    bpm: 72,
    chords: [
      [50, 57, 60, 64, 69], // Dm9
      [46, 53, 57, 60, 65], // Bbmaj9
      [48, 55, 60, 64, 67], // Cadd9
      [45, 52, 57, 60, 64], // Am7
    ],
    melody: [74, 72, 69, 67, 69, 72, 76, 74, 69, 65, 67, 69, 64, 67, 72, 69],
    leadVoice: 'piano',
    padVoice: 'pad',
    arpVoice: 'bell',
    groove: 'minimal-pulse',
    ambience: { type: 'air', level: 0.035 },
    wobble: 0.001,
    reverbWet: 0.42,
    seed: 101,
  },
  {
    id: 'crown-of-gold',
    duration: 44,
    bpm: 112,
    chords: [
      [53, 60, 65, 69, 72], // Fmaj7
      [55, 62, 67, 71, 74], // G6
      [57, 64, 69, 72, 76], // Am7
      [48, 55, 60, 64, 67], // C
    ],
    melody: [77, 79, 81, 84, 79, 77, 76, 74, 72, 76, 79, 81, 84, 81, 79, 77],
    leadVoice: 'brass',
    padVoice: 'pad',
    arpVoice: 'pluck',
    groove: 'driving',
    ambience: { type: 'air', level: 0.02 },
    wobble: 0.0,
    reverbWet: 0.34,
    seed: 202,
  },
  {
    id: 'polaroid-summer-98',
    duration: 44,
    bpm: 84,
    chords: [
      [55, 62, 66, 69, 71], // Gmaj9
      [52, 59, 62, 66, 67], // Em9
      [48, 55, 59, 62, 64], // Cmaj9
      [50, 57, 60, 64, 66], // D9
    ],
    melody: [74, 71, 69, 67, 71, 74, 76, 74, 71, 67, 69, 71, 74, 71, 67, 66],
    leadVoice: 'rhodes',
    padVoice: 'pad',
    arpVoice: 'pluck',
    groove: 'lofi',
    ambience: { type: 'vinyl', level: 0.055 },
    wobble: 0.0045,
    reverbWet: 0.32,
    seed: 303,
  },
  {
    id: 'glass-rain-tokyo',
    duration: 44,
    bpm: 78,
    chords: [
      [51, 58, 61, 65, 68], // Ebm9
      [47, 54, 58, 61, 66], // Bmaj7
      [49, 56, 61, 65, 68], // Dbmaj7
      [46, 53, 56, 61, 65], // Bbm7
    ],
    melody: [73, 70, 68, 66, 70, 73, 75, 73, 70, 66, 68, 70, 65, 68, 70, 73],
    leadVoice: 'rhodes',
    padVoice: 'pad',
    arpVoice: 'bell',
    groove: 'lofi',
    ambience: { type: 'rain', level: 0.08 },
    wobble: 0.0025,
    reverbWet: 0.45,
    seed: 404,
  },
  {
    id: 'porchlight-lullaby',
    duration: 44,
    bpm: 70,
    chords: [
      [48, 55, 60, 64, 67], // C
      [53, 60, 64, 67, 69], // Fmaj7
      [57, 60, 64, 67, 72], // Am7
      [55, 59, 62, 67, 71], // G
    ],
    melody: [72, 74, 76, 72, 69, 72, 74, 72, 67, 69, 72, 76, 74, 72, 69, 67],
    leadVoice: 'pluck',
    padVoice: 'pad',
    arpVoice: 'piano',
    groove: 'heartbeat',
    ambience: { type: 'vinyl', level: 0.025 },
    wobble: 0.001,
    reverbWet: 0.36,
    seed: 505,
  },
  {
    id: 'neon-boulevard',
    duration: 44,
    bpm: 108,
    chords: [
      [45, 52, 57, 60, 64], // Am7
      [53, 57, 60, 64, 69], // Fmaj7
      [48, 55, 60, 64, 67], // C
      [55, 59, 62, 67, 71], // G
    ],
    melody: [76, 79, 81, 76, 72, 76, 79, 76, 74, 76, 79, 81, 84, 79, 76, 74],
    leadVoice: 'brass',
    padVoice: 'pad',
    arpVoice: 'pluck',
    groove: 'synthwave',
    ambience: { type: 'air', level: 0.02 },
    wobble: 0.0015,
    reverbWet: 0.38,
    seed: 606,
  },
  {
    id: 'sunbeam-kaleidoscope',
    duration: 44,
    bpm: 116,
    chords: [
      [50, 57, 62, 66, 69], // D
      [57, 61, 64, 69, 73], // A
      [59, 62, 66, 69, 74], // Bm7
      [55, 59, 62, 66, 71], // Gmaj7
    ],
    melody: [78, 81, 83, 86, 81, 78, 76, 74, 78, 81, 83, 81, 78, 76, 74, 78],
    leadVoice: 'bell',
    padVoice: 'pad',
    arpVoice: 'pluck',
    groove: 'driving',
    ambience: { type: 'air', level: 0.015 },
    wobble: 0.0,
    reverbWet: 0.28,
    seed: 707,
  },
  {
    id: 'paper-ghosts',
    duration: 44,
    bpm: 66,
    chords: [
      [49, 56, 61, 64, 68], // C#m7
      [45, 52, 57, 61, 64], // Amaj7
      [52, 56, 59, 64, 68], // E
      [47, 54, 59, 63, 66], // B
    ],
    melody: [73, 71, 68, 64, 68, 71, 73, 76, 73, 71, 68, 66, 64, 66, 68, 64],
    leadVoice: 'piano',
    padVoice: 'pad',
    arpVoice: 'bell',
    groove: 'minimal-pulse',
    ambience: { type: 'rain', level: 0.035 },
    wobble: 0.001,
    reverbWet: 0.48,
    seed: 808,
  },
  {
    id: 'prism-drift',
    duration: 44,
    bpm: 92,
    chords: [
      [54, 61, 66, 70, 73], // F#maj7
      [51, 58, 61, 65, 68], // D#m9
      [47, 54, 58, 61, 66], // Bmaj9
      [49, 56, 61, 65, 68], // C#add9
    ],
    melody: [78, 80, 82, 85, 82, 80, 78, 75, 73, 75, 78, 80, 82, 80, 78, 73],
    leadVoice: 'bell',
    padVoice: 'pad',
    arpVoice: 'rhodes',
    groove: 'lofi',
    ambience: { type: 'air', level: 0.03 },
    wobble: 0.003,
    reverbWet: 0.46,
    seed: 909,
  },
  {
    id: 'linen-and-honey',
    duration: 44,
    bpm: 76,
    chords: [
      [46, 53, 58, 62, 65], // Bbmaj7
      [55, 58, 62, 65, 69], // Gm9
      [51, 58, 62, 65, 67], // Ebmaj9
      [53, 57, 60, 65, 69], // F6
    ],
    melody: [74, 72, 70, 69, 70, 74, 77, 74, 72, 70, 67, 69, 70, 74, 72, 70],
    leadVoice: 'rhodes',
    padVoice: 'pad',
    arpVoice: 'pluck',
    groove: 'heartbeat',
    ambience: { type: 'vinyl', level: 0.03 },
    wobble: 0.002,
    reverbWet: 0.34,
    seed: 1010,
  },
  {
    id: 'whispered-to-the-ceiling',
    duration: 44,
    bpm: 68,
    chords: [
      [52, 59, 62, 66, 67], // Em9
      [48, 55, 59, 62, 64], // Cmaj9
      [55, 59, 62, 66, 71], // Gmaj7
      [50, 57, 62, 66, 69], // D
    ],
    melody: [71, 74, 76, 74, 71, 69, 67, 66, 67, 71, 74, 71, 69, 67, 64, 67],
    leadVoice: 'piano',
    padVoice: 'pad',
    arpVoice: 'bell',
    groove: 'heartbeat',
    ambience: { type: 'air', level: 0.04 },
    wobble: 0.0015,
    reverbWet: 0.5,
    seed: 1111,
  },
  {
    id: 'velvet-horizon',
    duration: 44,
    bpm: 88,
    chords: [
      [56, 63, 67, 70, 72], // Abmaj9
      [53, 60, 63, 67, 70], // Fm9
      [49, 56, 60, 63, 65], // Dbmaj9
      [51, 58, 63, 67, 70], // Eb6
    ],
    melody: [75, 79, 80, 79, 75, 72, 75, 77, 75, 72, 70, 72, 75, 79, 77, 75],
    leadVoice: 'pad',
    padVoice: 'pad',
    arpVoice: 'bell',
    groove: 'synthwave',
    ambience: { type: 'air', level: 0.035 },
    wobble: 0.002,
    reverbWet: 0.44,
    seed: 1212,
  },
];

function synthesizeTrack(track) {
  const numSamples = Math.floor(track.duration * SAMPLE_RATE);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const rng = mulberry32(track.seed);

  const beatDur = 60 / track.bpm;
  const barDur = beatDur * 4;
  const totalBars = Math.ceil(track.duration / barDur);

  // Musical arc: Intro (0-18%), Verse (18-48%), Chorus Peak (48-78%), Outro/Breathe (78-100%)
  for (let bar = 0; bar < totalBars; bar++) {
    const barStart = bar * barDur;
    if (barStart >= track.duration - 1) break;
    const progress = barStart / track.duration;
    const isIntro = progress < 0.16;
    const isChorus = progress >= 0.45 && progress < 0.78;
    const isOutro = progress >= 0.82;
    const energy = isChorus ? 1.0 : isIntro ? 0.55 : isOutro ? 0.5 : 0.78;

    const chord = track.chords[bar % track.chords.length];
    const root = chord[0];

    // 1. Lush Stereo Pad
    chord.forEach((midi, idx) => {
      const pan = ((idx / (chord.length - 1)) * 2 - 1) * 0.65;
      addVoice(
        left,
        right,
        SAMPLE_RATE,
        barStart,
        barDur * 1.15,
        midiToFreq(midi),
        0.11 * energy,
        pan,
        track.padVoice,
        track.wobble
      );
    });

    // 2. Deep Warm Bass
    if (!isIntro) {
      addVoice(
        left,
        right,
        SAMPLE_RATE,
        barStart,
        barDur * 0.95,
        midiToFreq(root - 12),
        0.24 * energy,
        0,
        'bass',
        0
      );
      if (track.groove === 'synthwave' || track.groove === 'driving') {
        for (let step = 0; step < 8; step++) {
          addVoice(
            left,
            right,
            SAMPLE_RATE,
            barStart + step * (beatDur / 2),
            beatDur * 0.44,
            midiToFreq(root - 12),
            0.14 * energy,
            0,
            'bass',
            0
          );
        }
      }
    }

    // 3. Arpeggiated Texture
    const arpSteps = isChorus ? 8 : 4;
    for (let s = 0; s < arpSteps; s++) {
      const t = barStart + s * (barDur / arpSteps);
      const note = chord[(s + bar) % chord.length] + (isChorus && s % 2 === 1 ? 12 : 0);
      const pan = Math.sin(s * 1.1 + bar) * 0.55;
      addVoice(
        left,
        right,
        SAMPLE_RATE,
        t,
        beatDur * 1.35,
        midiToFreq(note),
        0.105 * energy,
        pan,
        track.arpVoice,
        track.wobble
      );
    }

    // 4. Expressive Lead Melody
    if (!isIntro && !isOutro) {
      const mBase = (bar * 2) % track.melody.length;
      const m1 = track.melody[mBase];
      const m2 = track.melody[(mBase + 1) % track.melody.length];
      addVoice(
        left,
        right,
        SAMPLE_RATE,
        barStart + beatDur * 0.5,
        beatDur * 1.8,
        midiToFreq(m1),
        0.16 * energy,
        -0.15,
        track.leadVoice,
        track.wobble
      );
      addVoice(
        left,
        right,
        SAMPLE_RATE,
        barStart + beatDur * 2.5,
        beatDur * 1.9,
        midiToFreq(m2),
        0.15 * energy,
        0.18,
        track.leadVoice,
        track.wobble
      );
    }

    // 5. Rhythmic Percussion Groove (gives real bass/beat pulse to audio-reactive shaders)
    if (!isIntro && !isOutro) {
      if (track.groove === 'driving' || track.groove === 'synthwave') {
        for (let b = 0; b < 4; b++) {
          addKick(left, right, SAMPLE_RATE, barStart + b * beatDur, 0.34 * energy);
          if (b === 1 || b === 3) {
            addSnareOrBrush(left, right, SAMPLE_RATE, barStart + b * beatDur, 0.16 * energy, rng, false);
          }
          addHiHat(left, right, SAMPLE_RATE, barStart + (b + 0.5) * beatDur, 0.055 * energy, rng, b % 2 ? 0.25 : -0.25);
        }
      } else if (track.groove === 'lofi') {
        addKick(left, right, SAMPLE_RATE, barStart, 0.3 * energy);
        addKick(left, right, SAMPLE_RATE, barStart + beatDur * 2.5, 0.24 * energy);
        addSnareOrBrush(left, right, SAMPLE_RATE, barStart + beatDur * 1, 0.12 * energy, rng, true);
        addSnareOrBrush(left, right, SAMPLE_RATE, barStart + beatDur * 3, 0.13 * energy, rng, true);
        for (let h = 0; h < 8; h++) {
          addHiHat(left, right, SAMPLE_RATE, barStart + h * (beatDur / 2), 0.03 * energy, rng, 0.2);
        }
      } else if (track.groove === 'heartbeat') {
        addKick(left, right, SAMPLE_RATE, barStart, 0.24 * energy);
        addKick(left, right, SAMPLE_RATE, barStart + beatDur * 0.75, 0.15 * energy);
        if (isChorus) {
          addSnareOrBrush(left, right, SAMPLE_RATE, barStart + beatDur * 2, 0.08 * energy, rng, true);
        }
      } else if (track.groove === 'minimal-pulse') {
        addKick(left, right, SAMPLE_RATE, barStart, 0.22 * energy);
        if (isChorus) {
          addKick(left, right, SAMPLE_RATE, barStart + beatDur * 2, 0.18 * energy);
        }
      }
    }
  }

  // 6. Add environmental ambience (rain, vinyl crackle, atmospheric air)
  if (track.ambience) {
    addAmbience(left, right, SAMPLE_RATE, track.ambience.type, track.ambience.level, track.seed + 77);
  }

  // 7. Apply stereo space & smooth fade-in / fade-out
  const [spL, spR] = applyStereoSpace(left, right, SAMPLE_RATE, track.reverbWet, (60 / track.bpm) * 0.75);
  const fadeInSamples = Math.floor(1.4 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(3.0 * SAMPLE_RATE);
  for (let i = 0; i < numSamples; i++) {
    let f = 1;
    if (i < fadeInSamples) f *= i / fadeInSamples;
    if (i > numSamples - fadeOutSamples) f *= (numSamples - i) / fadeOutSamples;
    spL[i] *= f;
    spR[i] *= f;
  }

  const outPath = path.join(OUT_DIR, `${track.id}.wav`);
  writeWavStereo(outPath, spL, spR, SAMPLE_RATE);
  console.log(`Generated ${track.id}.wav (${track.duration}s @ ${track.bpm} BPM)`);
}

for (const track of TRACKS) {
  synthesizeTrack(track);
}
console.log(`All ${TRACKS.length} REVERIE audio tracks generated in ${OUT_DIR}`);
