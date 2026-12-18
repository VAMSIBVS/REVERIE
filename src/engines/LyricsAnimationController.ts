import type {
  ConcreteLyricTreatment,
  LyricEmotionCue,
  LyricLine,
  LyricTreatmentId,
  Song,
} from '../types/reverie';
import {
  getExclusivePresetForSong,
  SONG_EXCLUSIVE_ID_SET,
  SONG_EXCLUSIVE_PRESETS,
} from './ExclusiveTreatmentRegistry';

export interface LyricTreatmentDefinition {
  id: LyricTreatmentId;
  slug: string;
  code: string;
  name: string;
  desc: string;
  darkStage?: boolean;
  songTitle?: string;
  artist?: string;
  previewGradient?: string;
  isSongExclusive?: boolean;
}

export const EXCLUSIVE_TREATMENTS = new Set<ConcreteLyricTreatment>([
  'UNBROKEN_ASH',
  'MEMORY_HORIZON',
]);

export const LYRIC_TREATMENT_REGISTRY: LyricTreatmentDefinition[] = [
  {
    id: 'AUTO',
    slug: 'auto',
    code: 'AUTO',
    name: 'Directed Auto',
    desc: 'Evolves per song vibe & lyric section',
  },
  {
    id: 'PERSPECTIVE_FLOW',
    slug: 'perspective-flow',
    code: '01',
    name: 'Perspective Flow',
    desc: '3D sleeping-plane cascade & word pop-in',
  },
  {
    id: 'LUMINOUS_RAIN',
    slug: 'luminous-rain',
    code: '02',
    name: 'Luminous Rain',
    desc: 'Illuminated words & raindrops on glass',
    darkStage: true,
  },
  {
    id: 'KINETIC_EDITORIAL',
    slug: 'kinetic-editorial',
    code: '03',
    name: 'Kinetic Editorial',
    desc: 'Oversized cropped & asymmetric type',
  },
  {
    id: 'HANDWRITTEN_MEMORIES',
    slug: 'handwritten-memories',
    code: '04',
    name: 'Handwritten Memories',
    desc: 'Luminous ink script woven into the scene',
  },
  {
    id: 'FLOATING_TYPE',
    slug: 'floating-type',
    code: '05',
    name: 'Floating Type',
    desc: 'Restrained spatial depth & drift',
  },
  {
    id: 'MINIMAL_SILENCE',
    slug: 'minimal-silence',
    code: '06',
    name: 'Minimal Silence',
    desc: 'Pure black & whisper-quiet typography',
    darkStage: true,
  },
  {
    id: 'UNBROKEN_ASH',
    slug: 'unbroken-ash',
    code: '07',
    name: 'Unbroken Ash',
    desc: 'Ember battlefield, forged fractures & unbroken resolve',
    darkStage: true,
  },
  {
    id: 'MEMORY_HORIZON',
    slug: 'memory-horizon',
    code: '08',
    name: 'Memory Horizon',
    desc: 'Golden-hour bokeh, fading echoes & bittersweet nostalgia',
    darkStage: false,
  },
  ...SONG_EXCLUSIVE_PRESETS.map((p) => ({
    id: p.id as LyricTreatmentId,
    slug: p.slug,
    code: p.code,
    name: p.name,
    desc: p.desc,
    darkStage: p.darkStage,
    songTitle: p.songTitle,
    artist: p.artist,
    previewGradient: p.previewGradient,
    isSongExclusive: true,
  })),
];

export const LYRIC_STYLE_REGISTRY = LYRIC_TREATMENT_REGISTRY;

export function styleSlugToId(slug?: string): ConcreteLyricTreatment {
  if (!slug) return 'PERSPECTIVE_FLOW';
  const legacyMap: Record<string, ConcreteLyricTreatment> = {
    'cinematic-type': 'MEMORY_HORIZON',
    'cinematic-reveal': 'FLOATING_TYPE',
    'image-collage': 'HANDWRITTEN_MEMORIES',
    'floating-dreams': 'PERSPECTIVE_FLOW',
    'kinetic-words': 'KINETIC_EDITORIAL',
    'blur-reveal': 'LUMINOUS_RAIN',
    'minimal-editorial': 'MINIMAL_SILENCE',
  };
  if (legacyMap[slug]) return legacyMap[slug];
  const found = LYRIC_TREATMENT_REGISTRY.find((s) => s.slug === slug && s.id !== 'AUTO');
  return (found?.id as ConcreteLyricTreatment) ?? 'PERSPECTIVE_FLOW';
}

export function detectLyricEmotionCue(text: string): LyricEmotionCue {
  const t = text.toLowerCase();
  if (/\b(love|heart|kiss|babe|baby|darling|tear|cry|teardrop|want|needed|wanted|hold)\b/.test(t)) {
    return 'love';
  }
  if (/\b(tell|call|message|say|said|talk|admit|write|letter|text|whisper|laugh|know)\b/.test(t)) {
    return 'communication';
  }
  if (/\b(remember|goodbye|beginning|version|time|twenty-four|closure|yesterday|home|back)\b/.test(t)) {
    return 'memory';
  }
  if (/\b(chicago|city|streets|club|taxi|uber|road|drive|house|crib)\b/.test(t)) {
    return 'city';
  }
  if (/\b(stars|sky|cloud|rain|air|breathe|flower|sun|wind|ocean|sea)\b/.test(t)) {
    return 'nature';
  }
  if (/\b(night|dark|midnight|black|white|shadow|alone|dream|sleep)\b/.test(t)) {
    return 'night';
  }
  return 'none';
}

/**
 * Song- & Section-Aware Lyric Animation Director.
 * Groups lines into cohesive 4-line visual scenes so transitions feel smooth and intentional
 * instead of jumping abruptly on every line.
 */
export function resolveTreatmentForLine(
  song: Song,
  line: LyricLine | null,
  lineIndex: number,
  totalLines: number,
  selectedStyle: LyricTreatmentId
): ConcreteLyricTreatment {
  // The Last Stand is strictly locked to Unbroken Ash only
  if (song.defaultLyricStyle === 'UNBROKEN_ASH') {
    return 'UNBROKEN_ASH';
  }
  // Song-exclusive preset from the 21-song library: allow only for its matching song
  if (selectedStyle !== 'AUTO' && SONG_EXCLUSIVE_ID_SET.has(selectedStyle)) {
    const match = getExclusivePresetForSong(song);
    if (match && match.id === selectedStyle) return selectedStyle;
    return song.defaultLyricStyle;
  }
  // Prevent original exclusive treatments from being used on other songs
  if (
    selectedStyle !== 'AUTO' &&
    EXCLUSIVE_TREATMENTS.has(selectedStyle) &&
    selectedStyle !== song.defaultLyricStyle
  ) {
    return song.defaultLyricStyle;
  }
  // End Of Beginning defaults to Memory Horizon in AUTO, but allows choosing any standard treatment
  if (song.defaultLyricStyle === 'MEMORY_HORIZON') {
    return selectedStyle === 'AUTO' ? 'MEMORY_HORIZON' : selectedStyle;
  }
  if (selectedStyle !== 'AUTO') return selectedStyle;
  if (!line || lineIndex < 0) return song.defaultLyricStyle;

  const cue = detectLyricEmotionCue(line.text);

  // Opening quiet lines
  if (lineIndex <= 1) {
    return song.theme === 'nostalgic' ? 'LUMINOUS_RAIN' : 'PERSPECTIVE_FLOW';
  }

  // Closing quiet outro lines
  if (totalLines > 6 && lineIndex >= totalLines - 2) {
    return 'MINIMAL_SILENCE';
  }

  // Cohesive 4-line visual scenes tailored to each song's researched vibe
  const sceneBlock = Math.floor(lineIndex / 4);

  if (song.theme === 'nostalgic') {
    const sequence: ConcreteLyricTreatment[] = [
      'PERSPECTIVE_FLOW',
      'HANDWRITTEN_MEMORIES',
      'FLOATING_TYPE',
      'LUMINOUS_RAIN',
    ];
    return sequence[sceneBlock % sequence.length];
  }

  if (song.theme === 'dreamy') {
    const sequence: ConcreteLyricTreatment[] = [
      'PERSPECTIVE_FLOW',
      'FLOATING_TYPE',
      'LUMINOUS_RAIN',
      'HANDWRITTEN_MEMORIES',
    ];
    return sequence[sceneBlock % sequence.length];
  }

  if (song.theme === 'energetic') {
    const sequence: ConcreteLyricTreatment[] = [
      'KINETIC_EDITORIAL',
      'PERSPECTIVE_FLOW',
      'LUMINOUS_RAIN',
      'KINETIC_EDITORIAL',
    ];
    return sequence[sceneBlock % sequence.length];
  }

  if (cue === 'love') return 'HANDWRITTEN_MEMORIES';
  return song.defaultLyricStyle;
}

export function resolveActiveLyricStyle(song: Song, selectedStyle: LyricTreatmentId): ConcreteLyricTreatment {
  if (selectedStyle !== 'AUTO') return selectedStyle;
  return song.defaultLyricStyle;
}

export function getTreatmentLabel(
  selectedStyle: LyricTreatmentId,
  activeTreatment?: ConcreteLyricTreatment
): string {
  if (selectedStyle === 'AUTO') {
    const activeMeta = LYRIC_TREATMENT_REGISTRY.find((s) => s.id === activeTreatment);
    return activeMeta ? `Auto · ${activeMeta.name}` : 'Directed Auto';
  }
  const meta = LYRIC_TREATMENT_REGISTRY.find((s) => s.id === selectedStyle);
  return meta?.name ?? 'Perspective Flow';
}
