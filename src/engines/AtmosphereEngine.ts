import type { Season, Song, TimeOfDay } from '../types/reverie';

const COSMIC_COLLECTIONS = new Set([
  'midnight-thoughts',
  'dreaming-in-colors',
  'late-night-drives',
]);

/**
 * Determines whether the automatic visual engine should selectively engage Cosmic Drift
 * for expansive, dreamy, or nocturnal songs and collections (never forced onto every song).
 */
export function shouldAutoEnableCosmicDrift(
  song?: Song | null,
  selectedCollection?: string
): boolean {
  if (selectedCollection && COSMIC_COLLECTIONS.has(selectedCollection)) {
    return true;
  }
  if (song) {
    if (song.theme === 'dreamy' || song.theme === 'midnight') return true;
    const hay = `${song.title} ${song.artist} ${song.moodTags.join(' ')}`.toLowerCase();
    if (/\b(psychedelic|ambient|cosmic|stars|space|dreamy|hazy)\b/.test(hay)) return true;
  }
  return false;
}

export interface TimeAtmosphereProfile {
  id: TimeOfDay;
  label: string;
  baseBg: string;
  primaryLight: string;
  secondaryLight: string;
  horizonWash: string;
  vignetteOpacity: number;
  ambientGlowA: string;
  ambientGlowB: string;
  brightnessShift: number;
}

export interface SeasonalProfile {
  id: Season;
  label: string;
  atmosphereNote: string;
  overlayGradient: string;
  edgeFrostOpacity: number;
  tint: string;
  weatherMode: 'rain' | 'snow' | 'sunlight' | 'leaves';
  accentColor: string;
}

export function detectLocalTimeOfDay(date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'midnight';
}

export function detectLocalSeason(date = new Date()): Season {
  const month = date.getMonth(); // 0..11
  if (month === 11 || month === 0 || month === 1) return 'winter';
  if (month >= 2 && month <= 4) return 'summer';
  if (month >= 5 && month <= 8) return 'monsoon';
  return 'autumn';
}

export const TIME_PROFILES: Record<TimeOfDay, TimeAtmosphereProfile> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    baseBg: '#0c0b0e',
    primaryLight:
      'radial-gradient(ellipse 75% 58% at 18% 8%, rgba(255, 206, 150, 0.28) 0%, rgba(240, 174, 128, 0.12) 42%, transparent 72%)',
    secondaryLight:
      'radial-gradient(ellipse 68% 55% at 86% 24%, rgba(162, 198, 236, 0.20) 0%, transparent 66%)',
    horizonWash:
      'linear-gradient(180deg, rgba(255, 212, 168, 0.14) 0%, rgba(18, 16, 22, 0.0) 52%, rgba(8, 8, 10, 0.65) 100%)',
    vignetteOpacity: 0.42,
    ambientGlowA: '#ffce96',
    ambientGlowB: '#a2c6ec',
    brightnessShift: 1.06,
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    baseBg: '#0c1017',
    primaryLight:
      'radial-gradient(ellipse 85% 60% at 50% -6%, rgba(215, 234, 255, 0.26) 0%, rgba(154, 196, 240, 0.12) 44%, transparent 74%)',
    secondaryLight:
      'radial-gradient(ellipse 65% 50% at 84% 78%, rgba(255, 236, 196, 0.12) 0%, transparent 64%)',
    horizonWash:
      'linear-gradient(180deg, rgba(196, 222, 248, 0.15) 0%, rgba(18, 25, 36, 0.04) 50%, rgba(6, 8, 12, 0.55) 100%)',
    vignetteOpacity: 0.34,
    ambientGlowA: '#d7eaff',
    ambientGlowB: '#ffecbf',
    brightnessShift: 1.1,
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    baseBg: '#0d090a',
    primaryLight:
      'radial-gradient(ellipse 82% 58% at 22% 16%, rgba(235, 134, 82, 0.28) 0%, rgba(176, 84, 62, 0.12) 46%, transparent 74%)',
    secondaryLight:
      'radial-gradient(ellipse 70% 55% at 82% 76%, rgba(112, 92, 148, 0.20) 0%, transparent 66%)',
    horizonWash:
      'linear-gradient(180deg, rgba(218, 118, 72, 0.14) 0%, rgba(30, 18, 24, 0.08) 54%, rgba(5, 4, 6, 0.78) 100%)',
    vignetteOpacity: 0.56,
    ambientGlowA: '#eb8652',
    ambientGlowB: '#705c94',
    brightnessShift: 0.96,
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    baseBg: '#03050a',
    primaryLight:
      'radial-gradient(ellipse 68% 52% at 50% 6%, rgba(112, 142, 206, 0.16) 0%, rgba(44, 64, 114, 0.08) 45%, transparent 72%)',
    secondaryLight:
      'radial-gradient(ellipse 55% 48% at 80% 82%, rgba(140, 158, 194, 0.09) 0%, transparent 62%)',
    horizonWash:
      'linear-gradient(180deg, rgba(64, 92, 150, 0.10) 0%, rgba(3, 5, 10, 0.15) 48%, rgba(0, 0, 0, 0.88) 100%)',
    vignetteOpacity: 0.72,
    ambientGlowA: '#708ece',
    ambientGlowB: '#8c9ec2',
    brightnessShift: 0.88,
  },
};

export const SEASON_PROFILES: Record<Season, SeasonalProfile> = {
  winter: {
    id: 'winter',
    label: 'Winter',
    atmosphereNote: 'Cool frost mist & restrained snowfall',
    overlayGradient:
      'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(196, 224, 250, 0.16), transparent 65%), linear-gradient(180deg, rgba(164, 198, 232, 0.10) 0%, transparent 45%, rgba(154, 188, 224, 0.08) 100%)',
    edgeFrostOpacity: 0.5,
    tint: 'rgba(182, 214, 244, 0.12)',
    weatherMode: 'snow',
    accentColor: '#d4e8ff',
  },
  monsoon: {
    id: 'monsoon',
    label: 'Monsoon',
    atmosphereNote: 'Raindrops on dark glass & wet reflections',
    overlayGradient:
      'radial-gradient(ellipse 80% 65% at 50% 20%, rgba(144, 182, 214, 0.14), transparent 68%), linear-gradient(180deg, rgba(18, 28, 42, 0.28) 0%, rgba(6, 10, 16, 0.18) 100%)',
    edgeFrostOpacity: 0.15,
    tint: 'rgba(128, 174, 214, 0.14)',
    weatherMode: 'rain',
    accentColor: '#b8d8f0',
  },
  summer: {
    id: 'summer',
    label: 'Summer',
    atmosphereNote: 'Warm sunlight wash & gentle heat shimmer',
    overlayGradient:
      'radial-gradient(ellipse 80% 60% at 78% 12%, rgba(255, 212, 138, 0.22), transparent 62%), radial-gradient(ellipse 70% 55% at 22% 85%, rgba(242, 184, 104, 0.10), transparent 60%)',
    edgeFrostOpacity: 0,
    tint: 'rgba(255, 210, 138, 0.12)',
    weatherMode: 'sunlight',
    accentColor: '#ffe0a3',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn',
    atmosphereNote: 'Warm amber shadows & drifting leaves',
    overlayGradient:
      'radial-gradient(ellipse 85% 60% at 24% 18%, rgba(214, 128, 66, 0.22), transparent 64%), radial-gradient(ellipse 75% 58% at 78% 80%, rgba(132, 74, 42, 0.18), transparent 62%)',
    edgeFrostOpacity: 0,
    tint: 'rgba(216, 134, 72, 0.14)',
    weatherMode: 'leaves',
    accentColor: '#e69b5c',
  },
};

export function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
