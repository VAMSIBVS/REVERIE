import { DISCOVERED_LOCAL_SONGS } from 'virtual:reverie-library';
import verifiedSongsJson from './songs.json';
import { styleSlugToId } from '../engines/AnimationController';
import type {
  ConcreteLyricStyle,
  LyricLine,
  LyricWord,
  MasonryAspect,
  Song,
  SongColorPalette,
  SongThemePreset,
} from '../types/reverie';

interface VerifiedSongTimingEntry {
  songId: string;
  matchFolder?: string;
  style?: string;
  lyrics: Array<{
    start: number;
    end: number;
    text: string;
    translation?: string;
    words?: Array<{ text: string; start: number; end: number }>;
  }>;
}

const VERIFIED_TIMINGS = verifiedSongsJson as VerifiedSongTimingEntry[];

const THEME_PALETTES: Record<SongThemePreset, SongColorPalette> = {
  nostalgic: {
    bgDeep: '#090705',
    bgMid: '#1f1610',
    primary: '#e5a971',
    secondary: '#c4745a',
    accent: '#fae2c8',
    text: '#fcf7f0',
    glow: 'rgba(229, 169, 113, 0.36)',
  },
  rainy: {
    bgDeep: '#050911',
    bgMid: '#0f1d30',
    primary: '#74c0f2',
    secondary: '#9d89d6',
    accent: '#daf1ff',
    text: '#f0f7ff',
    glow: 'rgba(116, 192, 242, 0.36)',
  },
  midnight: {
    bgDeep: '#04060d',
    bgMid: '#0d152a',
    primary: '#7d9fff',
    secondary: '#a084f5',
    accent: '#e0e9ff',
    text: '#f2f5ff',
    glow: 'rgba(125, 159, 255, 0.38)',
  },
  romantic: {
    bgDeep: '#0d070a',
    bgMid: '#24121b',
    primary: '#e68aa8',
    secondary: '#f2b89b',
    accent: '#ffe3ec',
    text: '#fdf4f7',
    glow: 'rgba(230, 138, 168, 0.36)',
  },
  energetic: {
    bgDeep: '#0c0705',
    bgMid: '#28140a',
    primary: '#ff6b4a',
    secondary: '#f5be4f',
    accent: '#ffe9c4',
    text: '#fffaf2',
    glow: 'rgba(255, 107, 74, 0.42)',
  },
  dreamy: {
    bgDeep: '#080610',
    bgMid: '#1a122e',
    primary: '#ba8cff',
    secondary: '#6ad9d2',
    accent: '#f0e2ff',
    text: '#f8f4ff',
    glow: 'rgba(186, 140, 255, 0.38)',
  },
};

const ASPECT_CYCLE: MasonryAspect[] = ['tall', 'portrait', 'square', 'editorial', 'portrait', 'tall'];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function findVerifiedEntry(songId: string, folderName: string): VerifiedSongTimingEntry | undefined {
  const fLower = folderName.toLowerCase();
  return VERIFIED_TIMINGS.find(
    (entry) =>
      entry.songId === songId ||
      (entry.matchFolder && entry.matchFolder.toLowerCase() === fLower)
  );
}

function inferSongProfile(
  title: string,
  artist: string,
  rawLyrics: string,
  idx: number,
  verifiedStyleSlug?: string
): {
  theme: SongThemePreset;
  defaultLyricStyle: ConcreteLyricStyle;
  collectionIds: string[];
  moodTags: string[];
} {
  const hay = `${title} ${artist} ${rawLyrics.slice(0, 400)}`.toLowerCase();
  const preferredStyle = verifiedStyleSlug ? styleSlugToId(verifiedStyleSlug) : undefined;

  if (hay.includes('beginning') || hay.includes('chicago') || hay.includes('djo') || hay.includes('goodbye')) {
    return {
      theme: 'nostalgic',
      defaultLyricStyle: 'MEMORY_HORIZON',
      collectionIds: ['the-nostalgia-room', 'late-night-drives', 'midnight-thoughts', 'songs-that-feel-like-home'],
      moodTags: ['Nostalgic', 'Synth Indie', 'Bittersweet'],
    };
  }

  if (hay.includes('loser') || hay.includes('tame impala') || hay.includes('tragedy') || hay.includes('stars')) {
    return {
      theme: 'dreamy',
      defaultLyricStyle: preferredStyle ?? 'FLOATING_TYPE',
      collectionIds: ['dreaming-in-colors', 'heartbreak-collection', 'midnight-thoughts', 'sunday-slowdown'],
      moodTags: ['Psychedelic', 'Confessional', 'Hazy'],
    };
  }

  if (hay.includes('no idea') || hay.includes('don toliver') || hay.includes('club') || hay.includes('party') || hay.includes('lemonade')) {
    return {
      theme: 'energetic',
      defaultLyricStyle: preferredStyle ?? 'KINETIC_EDITORIAL',
      collectionIds: ['after-hours', 'late-night-drives', 'main-character-energy', 'summer-memories'],
      moodTags: ['After Hours', 'Nocturnal', 'Atmospheric Trap'],
    };
  }

  if (hay.includes('wanna be yours') || hay.includes('arctic monkeys') || hay.includes('vacuum cleaner')) {
    return {
      theme: 'rainy',
      defaultLyricStyle: preferredStyle ?? 'LUMINOUS_RAIN',
      collectionIds: ['rainy-day-memories', 'midnight-thoughts', 'heartbreak-collection', 'late-night-drives'],
      moodTags: ['Nocturnal Indie', 'Romantic', 'Midnight'],
    };
  }

  if (hay.includes('solace') || hay.includes('c418') || hay.includes('aria math') || hay.includes('dreiton') || hay.includes('lena raine') || hay.includes('creator')) {
    return {
      theme: hay.includes('creator') ? 'nostalgic' : 'midnight',
      defaultLyricStyle: preferredStyle ?? 'MINIMAL_SILENCE',
      collectionIds: ['midnight-thoughts', 'dreaming-in-colors', 'sunday-slowdown', 'songs-that-feel-like-home'],
      moodTags: ['Ambient', 'Instrumental', 'Atmospheric'],
    };
  }

  if (hay.includes('last stand') || hay.includes('choir edit')) {
    return {
      theme: 'energetic',
      defaultLyricStyle: 'UNBROKEN_ASH',
      collectionIds: ['main-character-energy', 'midnight-thoughts', 'after-hours'],
      moodTags: ['Epic Choir', 'Unbroken', 'Battlefield'],
    };
  }

  if (hay.includes('yeh ishq') || hay.includes('sonu nigam') || hay.includes('shashwat')) {
    return {
      theme: 'romantic',
      defaultLyricStyle: preferredStyle ?? 'HANDWRITTEN_MEMORIES',
      collectionIds: ['main-character-energy', 'after-hours', 'midnight-thoughts', 'late-night-drives'],
      moodTags: ['Hindi', 'Sufi Fusion', 'Cinematic'],
    };
  }

  if (hay.includes('asterisk') || hay.includes('orange range')) {
    return {
      theme: 'energetic',
      defaultLyricStyle: preferredStyle ?? 'KINETIC_EDITORIAL',
      collectionIds: ['main-character-energy', 'summer-memories', 'the-nostalgia-room'],
      moodTags: ['J-Rock', 'Anime Classic', 'Nostalgic'],
    };
  }

  if (hay.includes('kanye') || hay.includes('i wonder')) {
    return {
      theme: 'nostalgic',
      defaultLyricStyle: preferredStyle ?? 'FLOATING_TYPE',
      collectionIds: ['main-character-energy', 'the-nostalgia-room', 'dreaming-in-colors', 'songs-that-feel-like-home'],
      moodTags: ['Soulful Hip-Hop', 'Anthemic', 'Dreamy'],
    };
  }

  if (hay.includes('travis scott') || hay.includes('highest in the room') || hay.includes('metro boomin') || hay.includes('too many nights')) {
    return {
      theme: 'midnight',
      defaultLyricStyle: preferredStyle ?? 'FLOATING_TYPE',
      collectionIds: ['after-hours', 'late-night-drives', 'midnight-thoughts', 'main-character-energy'],
      moodTags: ['Psychedelic Trap', 'After Hours', 'Nocturnal'],
    };
  }

  const fallbackThemes: SongThemePreset[] = ['midnight', 'nostalgic', 'dreamy', 'rainy', 'energetic', 'romantic'];
  const theme = fallbackThemes[idx % fallbackThemes.length];
  return {
    theme,
    defaultLyricStyle: preferredStyle ?? 'LUMINOUS_RAIN',
    collectionIds: ['midnight-thoughts', 'late-night-drives', 'dreaming-in-colors'],
    moodTags: ['Local Archive', 'Atmospheric'],
  };
}

export const LOCAL_SONGS: Song[] = DISCOVERED_LOCAL_SONGS.map((raw, idx) => {
  const verified = findVerifiedEntry(raw.id, raw.folderName);
  const profile = inferSongProfile(raw.title, raw.artist, raw.rawLyrics, idx, verified?.style);
  return {
    id: raw.id,
    folderName: raw.folderName,
    title: raw.title,
    artist: raw.artist,
    audioSrc: raw.audioUrl,
    coverUrl: raw.coverUrl,
    rawLyrics: raw.rawLyrics,
    lyricsFormat: verified ? 'json' : raw.lyricsFormat,
    duration: 180,
    collectionIds: profile.collectionIds,
    theme: profile.theme,
    defaultLyricStyle: profile.defaultLyricStyle,
    aspect: ASPECT_CYCLE[idx % ASPECT_CYCLE.length],
    palette: THEME_PALETTES[profile.theme],
    moodTags: profile.moodTags,
    isLocal: true,
    artworkSeed: hashString(raw.id) % 997,
  };
});

/**
 * Estimates sung English syllable count for a word so vocal word timing matches
 * actual musical rhythm instead of arbitrary letter spelling length.
 */
function estimateSyllables(raw: string): number {
  const clean = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

function buildWordsForLine(
  text: string,
  startTime: number,
  endTime: number,
  explicitWords?: Array<{ text: string; start: number; end: number }>
): LyricWord[] {
  if (explicitWords && explicitWords.length > 0) {
    const maxLen = Math.max(...explicitWords.map((w) => w.text.replace(/[^a-zA-Z0-9]/g, '').length));
    return explicitWords.map((w) => ({
      text: w.text,
      startTime: w.start,
      endTime: w.end,
      emphasis: w.text.replace(/[^a-zA-Z0-9]/g, '').length >= Math.max(6, maxLen - 1),
    }));
  }

  const tokens = text.split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const lineDur = Math.max(0.4, endTime - startTime);

  if (tokens.length === 1) {
    return [
      {
        text: tokens[0],
        startTime: Number(startTime.toFixed(3)),
        endTime: Number(endTime.toFixed(3)),
        emphasis: true,
      },
    ];
  }

  // Natural musical syllable weights (plus slight breath hold on commas/dashes and sustained final word)
  const weights = tokens.map((t, idx) => {
    const syl = estimateSyllables(t);
    const isLast = idx === tokens.length - 1;
    const hasCommaPause = /[,;:—-]$/.test(t);
    // Short 2-3 word lines sustain the last word more; long chant lines distribute evenly by syllable
    const finalSustainedBonus = isLast
      ? tokens.length <= 2
        ? 1.6
        : tokens.length <= 4
        ? 0.9
        : 0.45
      : 0;
    const commaBonus = hasCommaPause && !isLast ? 0.65 : 0;
    return syl + finalSustainedBonus + commaBonus;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const maxLen = Math.max(...tokens.map((t) => t.replace(/[^a-zA-Z0-9]/g, '').length));

  let cursor = startTime;
  return tokens.map((token, idx) => {
    const cleanLen = token.replace(/[^a-zA-Z0-9]/g, '').length;
    const dur = (weights[idx] / totalWeight) * lineDur;
    const wStart = Number(cursor.toFixed(3));
    const wEnd =
      idx === tokens.length - 1
        ? Number(endTime.toFixed(3))
        : Number((cursor + dur).toFixed(3));
    cursor += dur;
    return {
      text: token,
      startTime: wStart,
      endTime: wEnd,
      emphasis: cleanLen >= Math.max(6, maxLen - 1),
    };
  });
}

/**
 * Resolves exact timestamped LyricLine[] in strict priority order:
 * 1. User's custom calibrated timings (if manually calibrated in-app)
 * 2. Verified exact timestamps from src/data/songs.json
 * 3. LRC [mm:ss.xx] or JSON file inside the song's local folder
 * 4. Plain text fallback for newly added uncalibrated song folders
 */
export function buildSyncedLyricsForSong(
  song: Song,
  actualDuration: number,
  calibratedStartTimes?: number[]
): LyricLine[] {
  const dur = Number.isFinite(actualDuration) && actualDuration > 5 ? actualDuration : 180;
  const verified = findVerifiedEntry(song.id, song.folderName);

  // 1. User manual calibration takes highest priority
  if (calibratedStartTimes && calibratedStartTimes.length > 0) {
    const baseLines = verified
      ? verified.lyrics.map((l) => l.text)
      : (song.rawLyrics || '')
          .replace(/\r\n/g, '\n')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

    if (calibratedStartTimes.length === baseLines.length) {
      return baseLines.map((text, i) => {
        const start = calibratedStartTimes[i];
        const nextStart = calibratedStartTimes[i + 1];
        const end =
          nextStart !== undefined
            ? Math.min(start + 6.0, Math.max(start + 0.5, nextStart - 0.1))
            : Math.min(dur, start + 5.0);
        return {
          id: `${song.id}-l${i}`,
          startTime: start,
          endTime: end,
          text,
          translation: verified?.lyrics[i]?.translation,
          words: buildWordsForLine(text, start, end),
        };
      });
    }
  }

  // 2. Verified exact studio timestamps from src/data/songs.json
  if (verified && verified.lyrics.length > 0) {
    return verified.lyrics.map((item, i) => ({
      id: `${song.id}-l${i}`,
      startTime: item.start,
      endTime: item.end,
      text: item.text,
      translation: item.translation,
      words: buildWordsForLine(item.text, item.start, item.end, item.words),
    }));
  }

  // 3. LRC / JSON / plain text inside local song folder
  const raw = (song.rawLyrics || '').replace(/\r\n/g, '\n').trim();
  if (!raw) return [];

  if (/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/.test(raw)) {
    const lrcLines: Array<{ start: number; text: string }> = [];
    const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/;
    for (const line of raw.split('\n')) {
      const m = regex.exec(line.trim());
      if (m) {
        const mins = parseInt(m[1], 10);
        const secs = parseInt(m[2], 10);
        const ms = m[3] ? parseInt(m[3].padEnd(3, '0'), 10) : 0;
        const text = m[4].trim();
        if (text) lrcLines.push({ start: mins * 60 + secs + ms / 1000, text });
      }
    }
    if (lrcLines.length > 0) {
      lrcLines.sort((a, b) => a.start - b.start);
      return lrcLines.map((item, i) => {
        const next = lrcLines[i + 1];
        const end = next ? Math.min(item.start + 6.0, Math.max(item.start + 0.5, next.start - 0.1)) : Math.min(dur, item.start + 5);
        return {
          id: `${song.id}-l${i}`,
          startTime: item.start,
          endTime: end,
          text: item.text,
          words: buildWordsForLine(item.text, item.start, end),
        };
      });
    }
  }

  // Plain text fallback for newly added folders
  const textLines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (!textLines.length) return [];

  const introOffset = Math.min(12, dur * 0.065);
  const vocalSpan = Math.max(10, dur - introOffset - Math.min(10, dur * 0.055));
  const seg = vocalSpan / textLines.length;
  return textLines.map((text, i) => {
    const start = Number((introOffset + i * seg).toFixed(2));
    const end = Number((start + Math.min(seg - 0.12, 5.5)).toFixed(2));
    return {
      id: `${song.id}-l${i}`,
      startTime: start,
      endTime: Math.max(start + 0.5, end),
      text,
      words: buildWordsForLine(text, start, Math.max(start + 0.5, end)),
    };
  });
}
