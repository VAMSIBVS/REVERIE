export type SfxKind = 'click' | 'toggleOn' | 'toggleOff' | 'select' | 'close' | 'tick';

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private lastTickAt = 0;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      // Exponentially decaying white noise for clean mechanical impulse
      const env = Math.pow(1 - i / length, 2.6);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private jitter(amount = 0.035): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  play(kind: SfxKind = 'click'): void {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const j = this.jitter();

    switch (kind) {
      case 'click':
        this.playClick(ctx, now, j);
        break;
      case 'toggleOn':
        this.playToggle(ctx, now, j, true);
        break;
      case 'toggleOff':
        this.playToggle(ctx, now, j, false);
        break;
      case 'select':
        this.playSelect(ctx, now, j);
        break;
      case 'close':
        this.playClose(ctx, now, j);
        break;
      case 'tick':
        this.playTick(ctx, now, j);
        break;
    }
  }

  /** Crisp tactile ceramic/mechanical click */
  private playClick(ctx: AudioContext, now: number, j: number): void {
    // 1. Short filtered transient snap
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600 * j, now);
    filter.Q.setValueAtTime(2.0, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.015);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.018);

    // 2. Tight resonant body thump
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480 * j, now);
    osc.frequency.exponentialRampToValueAtTime(140 * j, now + 0.022);
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.16, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  /** Satisfying upward/downward switch snap */
  private playToggle(ctx: AudioContext, now: number, j: number, on: boolean): void {
    // Micro transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime((on ? 3200 : 1900) * j, now);
    filter.Q.setValueAtTime(2.4, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.11, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.014);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.016);

    // Pitch-gliding glass pop
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    if (on) {
      osc.frequency.setValueAtTime(440 * j, now);
      osc.frequency.exponentialRampToValueAtTime(780 * j, now + 0.032);
    } else {
      osc.frequency.setValueAtTime(520 * j, now);
      osc.frequency.exponentialRampToValueAtTime(260 * j, now + 0.03);
    }
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.13, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.042);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /** Warm lush glass-pluck for picking a song or hitting play */
  private playSelect(ctx: AudioContext, now: number, j: number): void {
    // Soft low-mid tactile thump
    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(220 * j, now);
    body.frequency.exponentialRampToValueAtTime(95 * j, now + 0.032);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.16, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.038);
    body.connect(bodyGain).connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.042);

    // Warm harmonic fifth shimmer
    const chime1 = ctx.createOscillator();
    chime1.type = 'sine';
    chime1.frequency.setValueAtTime(523.25 * j, now); // C5
    const chime1Gain = ctx.createGain();
    chime1Gain.gain.setValueAtTime(0.075, now);
    chime1Gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.075);
    chime1.connect(chime1Gain).connect(ctx.destination);
    chime1.start(now);
    chime1.stop(now + 0.08);

    const chime2 = ctx.createOscillator();
    chime2.type = 'sine';
    chime2.frequency.setValueAtTime(783.99 * j, now + 0.012); // G5
    const chime2Gain = ctx.createGain();
    chime2Gain.gain.setValueAtTime(0.0001, now);
    chime2Gain.gain.setValueAtTime(0.055, now + 0.012);
    chime2Gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.09);
    chime2.connect(chime2Gain).connect(ctx.destination);
    chime2.start(now + 0.012);
    chime2.stop(now + 0.095);
  }

  /** Soft dampened release click for closing/back */
  private playClose(ctx: AudioContext, now: number, j: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300 * j, now);
    osc.frequency.exponentialRampToValueAtTime(115 * j, now + 0.026);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.034);
  }

  /** Precision rotary detent tick for sliders */
  private playTick(ctx: AudioContext, now: number, j: number): void {
    const perfNow = performance.now();
    if (perfNow - this.lastTickAt < 42) return;
    this.lastTickAt = perfNow;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3600 * j, now);
    filter.Q.setValueAtTime(3.2, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.008);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.01);
  }
}

export const soundEffects = new SoundEffectsEngine();

function classifyElement(el: HTMLElement): SfxKind {
  const explicit = el.getAttribute('data-sfx') as SfxKind | null;
  if (explicit) return explicit;

  const role = el.getAttribute('role');
  if (role === 'switch') {
    const checked = el.getAttribute('aria-checked') === 'true';
    return checked ? 'toggleOff' : 'toggleOn';
  }

  const pressed = el.getAttribute('aria-pressed');
  if (pressed === 'true' || pressed === 'false') {
    return pressed === 'true' ? 'toggleOff' : 'toggleOn';
  }

  const label = (
    el.getAttribute('aria-label') ||
    el.getAttribute('title') ||
    ''
  ).toLowerCase();

  if (/\b(close|back|clear|cancel|dismiss|delete|remove)\b/.test(label)) {
    return 'close';
  }

  if (
    el.hasAttribute('data-song-card') ||
    /\b(play|open player|featured|mood)\b/.test(label)
  ) {
    return 'select';
  }

  return 'click';
}

/**
 * Installs global delegated pointer & slider listeners so every interactive control
 * across REVERIE plays a crisp, zero-latency tactile click sound.
 */
export function installGlobalClickSounds(): () => void {
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const interactive = target.closest<HTMLElement>(
      'button, a, [role="button"], [role="switch"], [role="tab"], select, summary, [data-sfx], [data-song-card]'
    );
    if (!interactive) return;

    if (
      (interactive as HTMLButtonElement).disabled ||
      interactive.getAttribute('aria-disabled') === 'true'
    ) {
      return;
    }

    soundEffects.play(classifyElement(interactive));
  };

  const onInput = (event: Event) => {
    const target = event.target as HTMLInputElement | null;
    if (!target || target.tagName !== 'INPUT' || target.type !== 'range') return;
    soundEffects.play('tick');
  };

  window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
  window.addEventListener('input', onInput, { capture: true, passive: true });

  return () => {
    window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    window.removeEventListener('input', onInput, { capture: true });
  };
}
