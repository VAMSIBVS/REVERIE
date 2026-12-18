import songBeatsJson from '../data/songBeats.json';
import type { AudioAnalysisData } from '../types/reverie';

interface SongBeatMap {
  beats: number[];
  strengths: number[];
}

const SONG_BEATS = songBeatsJson as Record<string, SongBeatMap>;

/**
 * AudioEngine — Singleton Web Audio + HTMLAudioElement playback & FFT analysis engine.
 * Provides real audio playback, seeking, volume control, and 60fps frequency energy
 * for audio-reactive shaders, particles, and kinetic typography.
 */
class ReverieAudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer>;
  private currentSrc: string | null = null;
  private currentSongId: string | null = null;
  private smoothedBass = 0;
  private smoothedMid = 0;
  private smoothedTreble = 0;
  private avgBass = 0.18;
  private beatPulse = 0;
  private lastBeatTime = 0;
  private beatsEnabled = true;
  private volume = 0.82;
  private muted = false;

  constructor() {
    this.audio = new Audio();
    this.audio.crossOrigin = 'anonymous';
    this.audio.preload = 'auto';
    this.freqBins = new Uint8Array(new ArrayBuffer(128));
  }

  private ensureContext(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.52;

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.muted ? 0 : this.volume;

      this.sourceNode = this.ctx.createMediaElementSource(this.audio);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.gainNode);
      this.gainNode.connect(this.ctx.destination);

      this.freqBins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    } catch {
      // Fallback: HTMLAudioElement still plays directly if Web Audio graph fails
      this.ctx = null;
    }
  }

  public getElement(): HTMLAudioElement {
    return this.audio;
  }

  public async loadAndPlay(src: string, startTime = 0, songId?: string): Promise<boolean> {
    this.ensureContext();
    if (songId) this.currentSongId = songId;

    if (this.currentSrc !== src) {
      this.audio.pause();
      this.currentSrc = src;
      this.audio.src = src;
      this.audio.currentTime = 0;
      this.audio.load();
    }

    if (startTime > 0) {
      try {
        this.audio.currentTime = startTime;
      } catch {
        const onMeta = () => {
          this.audio.currentTime = startTime;
          this.audio.removeEventListener('loadedmetadata', onMeta);
        };
        this.audio.addEventListener('loadedmetadata', onMeta);
      }
    } else if (this.audio.ended) {
      this.audio.currentTime = 0;
    }

    if (!this.gainNode) {
      this.audio.volume = this.muted ? 0 : this.volume;
    }

    try {
      await this.audio.play();
      return true;
    } catch {
      return false;
    }
  }

  public async play(): Promise<boolean> {
    this.ensureContext();
    try {
      await this.audio.play();
      return true;
    } catch {
      return false;
    }
  }

  public pause(): void {
    this.audio.pause();
  }

  public seek(seconds: number): void {
    if (!Number.isFinite(seconds)) return;
    if (!Number.isFinite(this.audio.duration) || this.audio.duration <= 0) return;
    this.audio.currentTime = Math.max(0, Math.min(this.audio.duration, seconds));
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    } else {
      this.audio.volume = this.muted ? 0 : this.volume;
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    } else {
      this.audio.volume = this.muted ? 0 : this.volume;
    }
  }

  public getCurrentTime(): number {
    return this.audio.currentTime || 0;
  }

  public getDuration(fallback = 44): number {
    return Number.isFinite(this.audio.duration) && this.audio.duration > 0 ? this.audio.duration : fallback;
  }

  public setBeatsEnabled(enabled: boolean): void {
    this.beatsEnabled = enabled;
    if (!enabled) {
      this.beatPulse = 0;
    }
  }

  public isBeatsEnabled(): boolean {
    return this.beatsEnabled;
  }

  public isPlaying(): boolean {
    return !this.audio.paused && !this.audio.ended;
  }

  private samplePrecomputedBeat(t: number): number {
    if (!this.currentSongId) return 0;
    const map = SONG_BEATS[this.currentSongId];
    if (!map || !map.beats.length) return 0;
    const beats = map.beats;
    // Binary search for the latest beat <= t
    let lo = 0;
    let hi = beats.length - 1;
    let idx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (beats[mid] <= t) {
        idx = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    if (idx < 0) return 0;
    const dt = t - beats[idx];
    if (dt < 0 || dt > 0.32) return 0;
    const strength = map.strengths[idx] ?? 0.85;
    // Crisp attack at beat onset + smooth musical exponential decay
    return strength * Math.exp(-dt * 9.5);
  }

  public getAnalysis(): AudioAnalysisData {
    // When user turns Beats OFF, immediately return calm neutral values with zero beat pulse
    if (!this.beatsEnabled) {
      this.beatPulse = 0;
      return {
        bass: 0.05,
        mid: 0.04,
        treble: 0.03,
        energy: 0.05,
        beatPulse: 0,
        bins: this.freqBins,
      };
    }

    if (this.isPlaying()) {
      const preBeat = this.samplePrecomputedBeat(this.audio.currentTime || 0);
      const hasPrecomputedMap = Boolean(this.currentSongId && SONG_BEATS[this.currentSongId]?.beats.length);

      if (this.analyser) {
        this.analyser.getByteFrequencyData(this.freqBins);
        const n = this.freqBins.length;
        const bassEnd = Math.max(4, Math.floor(n * 0.08));
        const midEnd = Math.max(bassEnd + 4, Math.floor(n * 0.42));

        let bSum = 0;
        for (let i = 0; i < bassEnd; i++) bSum += this.freqBins[i];
        const rawBass = bSum / (bassEnd * 255);

        let mSum = 0;
        for (let i = bassEnd; i < midEnd; i++) mSum += this.freqBins[i];
        const rawMid = mSum / ((midEnd - bassEnd) * 255);

        let tSum = 0;
        for (let i = midEnd; i < n; i++) tSum += this.freqBins[i];
        const rawTreble = tSum / ((n - midEnd) * 255);

        this.smoothedBass = this.smoothedBass * 0.65 + rawBass * 0.35;
        this.smoothedMid = this.smoothedMid * 0.72 + rawMid * 0.28;
        this.smoothedTreble = this.smoothedTreble * 0.76 + rawTreble * 0.24;

        // Selective live fallback only for tracks without a pre-analyzed beat grid
        this.avgBass = this.avgBass * 0.96 + rawBass * 0.04;
        const now = performance.now();
        const threshold = Math.max(0.34, this.avgBass * 1.38);
        if (!hasPrecomputedMap && rawBass > threshold && now - this.lastBeatTime > 750) {
          const strength = Math.min(1, 0.55 + (rawBass - this.avgBass) * 2.4);
          this.beatPulse = Math.max(this.beatPulse, strength);
          this.lastBeatTime = now;
        } else {
          this.beatPulse *= 0.88;
        }
      }

      const lockedBeat = hasPrecomputedMap ? preBeat : this.beatPulse;
      const lockedBass = hasPrecomputedMap
        ? Math.max(this.smoothedBass * 0.5, preBeat * 0.75)
        : this.smoothedBass;
      const energy = Math.min(1, lockedBass * 0.48 + this.smoothedMid * 0.34 + this.smoothedTreble * 0.18);

      return {
        bass: lockedBass,
        mid: this.smoothedMid,
        treble: this.smoothedTreble,
        energy,
        beatPulse: lockedBeat,
        bins: this.freqBins,
      };
    }

    const t = performance.now() * 0.001;
    const breath = 0.05 + 0.025 * Math.sin(t * 0.9);
    this.smoothedBass = this.smoothedBass * 0.92 + breath * 0.08;
    this.smoothedMid = this.smoothedMid * 0.92 + breath * 0.06;
    this.smoothedTreble = this.smoothedTreble * 0.92 + breath * 0.05;
    this.beatPulse *= 0.86;

    const energy = Math.min(1, this.smoothedBass * 0.5 + this.smoothedMid * 0.35 + this.smoothedTreble * 0.15);

    return {
      bass: this.smoothedBass,
      mid: this.smoothedMid,
      treble: this.smoothedTreble,
      energy,
      beatPulse: this.beatPulse,
      bins: this.freqBins,
    };
  }
}

export const audioEngine = new ReverieAudioEngine();
