import { useEffect, useState } from 'react';
import { audioEngine } from './AudioEngine';
import type { AudioReactiveState } from '../types/reverie';

const IDLE_STATE: AudioReactiveState = {
  bass: 0.06,
  mid: 0.05,
  treble: 0.04,
  energy: 0.06,
  beatPulse: 0,
  ambientBreath: 0.12,
  intensity: 0.1,
};

/**
 * AudioReactiveEngine — Translates Web Audio FFT frequency bands into smooth,
 * musical envelopes (slow attack / gentle release) so lighting, scale, and
 * atmospheric depth breathe organically with the song rather than jittering on every beat.
 * Automatically pauses requestAnimationFrame when playback is inactive or reducedMotion is on.
 */
class AudioReactiveEngine {
  private ambientBreath = 0.12;
  private intensity = 0.1;

  public sample(): AudioReactiveState {
    const raw = audioEngine.getAnalysis();
    // Smooth musical envelopes (slow rise, graceful decay)
    this.ambientBreath = this.ambientBreath * 0.92 + raw.energy * 0.08;
    const targetIntensity = Math.min(1, raw.bass * 0.45 + raw.mid * 0.4 + raw.treble * 0.15);
    this.intensity = this.intensity * 0.86 + targetIntensity * 0.14;

    return {
      bass: raw.bass,
      mid: raw.mid,
      treble: raw.treble,
      energy: raw.energy,
      beatPulse: raw.beatPulse,
      ambientBreath: this.ambientBreath,
      intensity: this.intensity,
    };
  }
}

export const audioReactiveEngine = new AudioReactiveEngine();

/**
 * React hook for audio-reactive UI components.
 * Throttles React state updates to ~24fps for smooth CSS transitions with minimal CPU cost,
 * and stops completely when paused or when reducedMotion is enabled.
 */
export function useAudioReactive(active: boolean, reducedMotion: boolean): AudioReactiveState {
  const [state, setState] = useState<AudioReactiveState>(IDLE_STATE);

  useEffect(() => {
    if (!active || reducedMotion) {
      setState(IDLE_STATE);
      return;
    }

    let rafId = 0;
    let lastEmit = 0;

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;
      const sample = audioReactiveEngine.sample();
      if (now - lastEmit >= 42) {
        lastEmit = now;
        setState(sample);
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  return state;
}
