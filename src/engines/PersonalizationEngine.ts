import type {
  SavedLyricMoment,
  Season,
  TimeOfDay,
  UserPersonalization,
  UserPlaylist,
} from '../types/reverie';

const STORAGE_KEY = 'reverie_moonwave_v2_personalization';

export function getDefaultPersonalization(): UserPersonalization {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    favouriteSongIds: [],
    playlists: [],
    recentlyPlayedIds: [],
    listeningHistory: [],
    savedLyricMoments: [],
    calibratedTimings: {},
    timeOverride: 'auto',
    seasonOverride: 'auto',
    cosmicDrift: false,
    beatsEnabled: true,
    slicedWavesEnabled: true,
    soundEffectsEnabled: true,
    reducedMotion: prefersReduced,
  };
}

export function loadPersonalization(): UserPersonalization {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersonalization();
    const parsed = JSON.parse(raw) as Partial<UserPersonalization>;
    return {
      ...getDefaultPersonalization(),
      ...parsed,
    };
  } catch {
    return getDefaultPersonalization();
  }
}

export function savePersonalization(state: UserPersonalization): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordSongPlay(state: UserPersonalization, songId: string): UserPersonalization {
  const recentlyPlayedIds = [songId, ...state.recentlyPlayedIds.filter((id) => id !== songId)].slice(0, 12);
  const listeningHistory = [{ songId, playedAt: Date.now() }, ...state.listeningHistory].slice(0, 30);
  return { ...state, recentlyPlayedIds, listeningHistory };
}

export function toggleFavouriteSong(state: UserPersonalization, songId: string): UserPersonalization {
  const exists = state.favouriteSongIds.includes(songId);
  const favouriteSongIds = exists
    ? state.favouriteSongIds.filter((id) => id !== songId)
    : [songId, ...state.favouriteSongIds];
  return { ...state, favouriteSongIds };
}

export function saveLyricMoment(
  state: UserPersonalization,
  moment: Omit<SavedLyricMoment, 'id' | 'savedAt'>
): UserPersonalization {
  const duplicate = state.savedLyricMoments.find(
    (m) => m.songId === moment.songId && m.lineId === moment.lineId
  );
  if (duplicate) return state;

  const next: SavedLyricMoment = {
    ...moment,
    id: `moment-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: Date.now(),
  };

  return {
    ...state,
    savedLyricMoments: [next, ...state.savedLyricMoments].slice(0, 24),
  };
}

export function removeLyricMoment(state: UserPersonalization, id: string): UserPersonalization {
  return {
    ...state,
    savedLyricMoments: state.savedLyricMoments.filter((m) => m.id !== id),
  };
}

export function saveCalibratedTimings(
  state: UserPersonalization,
  songId: string,
  timings: number[]
): UserPersonalization {
  return {
    ...state,
    calibratedTimings: {
      ...state.calibratedTimings,
      [songId]: timings,
    },
  };
}

export function clearCalibratedTimings(state: UserPersonalization, songId: string): UserPersonalization {
  const copy = { ...state.calibratedTimings };
  delete copy[songId];
  return { ...state, calibratedTimings: copy };
}

export function setAtmosphereOverrides(
  state: UserPersonalization,
  timeOverride: TimeOfDay | 'auto',
  seasonOverride: Season | 'auto',
  cosmicDrift = false
): UserPersonalization {
  return { ...state, timeOverride, seasonOverride, cosmicDrift };
}

export function createPlaylist(
  state: UserPersonalization,
  name: string,
  initialSongId?: string
): UserPersonalization {
  const clean = name.trim();
  if (!clean) return state;
  const next: UserPlaylist = {
    id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: clean,
    songIds: initialSongId ? [initialSongId] : [],
    createdAt: Date.now(),
  };
  return { ...state, playlists: [next, ...(state.playlists ?? [])] };
}

export function deletePlaylist(state: UserPersonalization, playlistId: string): UserPersonalization {
  return {
    ...state,
    playlists: (state.playlists ?? []).filter((p) => p.id !== playlistId),
  };
}

export function toggleSongInPlaylist(
  state: UserPersonalization,
  playlistId: string,
  songId: string
): UserPersonalization {
  return {
    ...state,
    playlists: (state.playlists ?? []).map((p) => {
      if (p.id !== playlistId) return p;
      const exists = p.songIds.includes(songId);
      return {
        ...p,
        songIds: exists ? p.songIds.filter((id) => id !== songId) : [...p.songIds, songId],
      };
    }),
  };
}
