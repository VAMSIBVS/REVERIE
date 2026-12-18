export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'midnight';
export type Season = 'winter' | 'monsoon' | 'summer' | 'autumn';

export type LyricTreatmentId =
  | 'AUTO'
  | 'LUMINOUS_RAIN'
  | 'PERSPECTIVE_FLOW'
  | 'KINETIC_EDITORIAL'
  | 'HANDWRITTEN_MEMORIES'
  | 'FLOATING_TYPE'
  | 'MINIMAL_SILENCE'
  | 'UNBROKEN_ASH'
  | 'MEMORY_HORIZON'
  | 'DREAMSCAPE_NO_IDEA'
  | 'LIQUID_LUXURY'
  | 'ENDLESS_CLUB'
  | 'NEON_HIGHWAY_NIGHTS'
  | 'VELVET_AFTER_DARK'
  | 'BRUTALIST_IMPACT'
  | 'CLOUD_MEMORY'
  | 'OUTLAW_GRAFFITI'
  | 'CONTROLLED_DESTRUCTION'
  | 'COSMIC_OBSESSION'
  | 'PSYCHEDELIC_CIRCLES'
  | 'COASTLINE_SOLACE'
  | 'VELOCITY_PROTOCOL'
  | 'MONSOON_PASSION'
  | 'ABOVE_REALITY'
  | 'GOLDEN_HORIZON'
  | 'VOXEL_WONDER'
  | 'GENESIS_CREATOR'
  | 'OCEAN_EXPLORATION'
  | 'HOPE_ADVENTURE'
  | 'MIDNIGHT_DEVOTION';

export type ConcreteLyricTreatment = Exclude<LyricTreatmentId, 'AUTO'>;

// Keep legacy alias exported for compatibility
export type LyricStyleId = LyricTreatmentId;
export type ConcreteLyricStyle = ConcreteLyricTreatment;

export type LyricEmotionCue =
  | 'love'
  | 'memory'
  | 'communication'
  | 'nature'
  | 'night'
  | 'city'
  | 'none';

export type SongThemePreset =
  | 'nostalgic'
  | 'rainy'
  | 'midnight'
  | 'romantic'
  | 'energetic'
  | 'dreamy';

export type MasonryAspect = 'tall' | 'portrait' | 'square' | 'editorial';

export interface LyricWord {
  text: string;
  startTime: number;
  endTime: number;
  emphasis?: boolean;
}

export interface LyricLine {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  translation?: string;
  words: LyricWord[];
}

export interface SongColorPalette {
  bgDeep: string;
  bgMid: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  glow: string;
}

export interface Song {
  id: string;
  folderName: string;
  title: string;
  artist: string;
  audioSrc: string;
  coverUrl: string | null;
  rawLyrics: string;
  lyricsFormat: 'lrc' | 'json' | 'plain';
  duration: number;
  collectionIds: string[];
  theme: SongThemePreset;
  defaultLyricStyle: ConcreteLyricTreatment;
  aspect: MasonryAspect;
  palette: SongColorPalette;
  moodTags: string[];
  isLocal: boolean;
  artworkSeed: number;
}

export interface EmotionalCollection {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  accentColor: string;
  recommendedTimes: TimeOfDay[];
}

export interface SavedLyricMoment {
  id: string;
  songId: string;
  lineId: string;
  text: string;
  timestamp: number;
  savedAt: number;
}

export interface ListeningHistoryItem {
  songId: string;
  playedAt: number;
}

export interface UserPlaylist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export interface UserPersonalization {
  favouriteSongIds: string[];
  playlists: UserPlaylist[];
  recentlyPlayedIds: string[];
  listeningHistory: ListeningHistoryItem[];
  savedLyricMoments: SavedLyricMoment[];
  calibratedTimings: Record<string, number[]>;
  timeOverride: TimeOfDay | 'auto';
  seasonOverride: Season | 'auto';
  cosmicDrift: boolean;
  beatsEnabled: boolean;
  slicedWavesEnabled: boolean;
  soundEffectsEnabled: boolean;
  reducedMotion: boolean;
}

export interface AudioAnalysisData {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  beatPulse: number;
  bins: Uint8Array;
}

export interface AudioReactiveState {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  /** Beat onset pulse (0..1) for beat-reactive sci-fi/cosmic light blooms */
  beatPulse: number;
  /** Slow musical envelope (0..1) for organic lighting & breathing */
  ambientBreath: number;
  /** Gentle swell for subtle scale / glow modulation */
  intensity: number;
}
