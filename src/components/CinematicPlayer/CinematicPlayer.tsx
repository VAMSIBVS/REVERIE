import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { DISCOVERED_SCENE_PHOTOS } from 'virtual:reverie-library';
import {
  Activity,
  ArrowLeft,
  Bookmark,
  Check,
  Heart,
  Image as ImageIcon,
  Layers,
  ListPlus,
  Orbit,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatDuration, shouldAutoEnableCosmicDrift } from '../../engines/AtmosphereEngine';
import {
  EXCLUSIVE_TREATMENTS,
  getTreatmentLabel,
  LYRIC_TREATMENT_REGISTRY,
  resolveTreatmentForLine,
} from '../../engines/LyricsAnimationController';
import {
  getExclusivePresetForSong,
  SONG_EXCLUSIVE_ID_SET,
} from '../../engines/ExclusiveTreatmentRegistry';
import type { SyncedLyricState } from '../../engines/LyricsSynchronizer';
import type {
  AudioReactiveState,
  LyricLine,
  LyricTreatmentId,
  Season,
  Song,
  TimeOfDay,
  UserPlaylist,
} from '../../types/reverie';
import { AtmospherePopover } from '../Atmosphere/AtmospherePopover';
import { AuroraBlurCanvas } from '../Atmosphere/AuroraBlurCanvas';
import { CosmicDriftCanvas } from '../Atmosphere/CosmicDriftCanvas';
import { GlitterWarpCanvas } from '../Atmosphere/GlitterWarpCanvas';
import { GrainMassCanvas } from '../Atmosphere/GrainMassCanvas';
import { LyricsEngine } from '../LyricsEngine';

type BackdropPresetId =
  | 'auto'
  | 'cosmic-drift'
  | 'glitter-warp'
  | 'aurora-blur'
  | 'grain-mass'
  | 'cover'
  | string;

type DynamicSceneId = 'cosmic-drift' | 'glitter-warp' | 'aurora-blur' | 'grain-mass';

const DYNAMIC_SCENE_IDS = new Set<BackdropPresetId>([
  'cosmic-drift',
  'glitter-warp',
  'aurora-blur',
  'grain-mass',
]);

const SCENIC_BACKDROPS: Array<{
  id: BackdropPresetId;
  label: string;
  tag: string;
  src: string | null;
  swatch?: string;
}> = [
  { id: 'auto', label: 'Auto Scene', tag: 'Song-aware', src: null },
  {
    id: 'cosmic-drift',
    label: 'Cosmic Drift',
    tag: 'Living Nebula',
    src: null,
    swatch: 'from-[#1d4e89] via-[#7c3f8a] to-[#e08b67]',
  },
  {
    id: 'glitter-warp',
    label: 'Glitter Warp',
    tag: 'Beat Tunnel',
    src: null,
    swatch: 'from-[#050816] via-[#5b6ef5] to-[#e0f2fe]',
  },
  {
    id: 'aurora-blur',
    label: 'Aurora Blur',
    tag: 'Soft Aurora',
    src: null,
    swatch: 'from-[#0e746c] via-[#2563eb] to-[#9333ea]',
  },
  {
    id: 'grain-mass',
    label: 'Grain Mass',
    tag: 'Billowing Silk',
    src: null,
    swatch: 'from-[#1e1b4b] via-[#7c6ae6] to-[#bae6fd]',
  },
  ...DISCOVERED_SCENE_PHOTOS.map((p) => ({
    id: p.id,
    label: p.label,
    tag: 'Photo',
    src: p.url,
  })),
  { id: 'cover', label: 'Song Cover', tag: 'Artwork', src: null },
];

function resolveDefaultScenicSrc(song: Song): string | null {
  if (song.defaultLyricStyle === 'UNBROKEN_ASH' && song.coverUrl) {
    return song.coverUrl;
  }
  if (DISCOVERED_SCENE_PHOTOS.length > 0) {
    const idx = song.artworkSeed % DISCOVERED_SCENE_PHOTOS.length;
    return DISCOVERED_SCENE_PHOTOS[idx].url;
  }
  return song.coverUrl;
}

interface CinematicPlayerProps {
  song: Song;
  lyrics: LyricLine[];
  syncState: SyncedLyricState;
  audio: AudioReactiveState;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatOne: boolean;
  isFavourite: boolean;
  hasCalibratedTimings: boolean;
  syncOffset: number;
  lyricStyle: LyricTreatmentId;
  timeOfDay: TimeOfDay;
  season: Season;
  timeOverride: TimeOfDay | 'auto';
  seasonOverride: Season | 'auto';
  cosmicDrift: boolean;
  beatsEnabled: boolean;
  playlists: UserPlaylist[];
  reducedMotion: boolean;
  soundEffectsEnabled: boolean;
  onBackToLibrary: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavourite: () => void;
  onChangeLyricStyle: (style: LyricTreatmentId) => void;
  onChangeSyncOffset: (delta: number) => void;
  onSaveLyricMoment: () => void;
  onSaveCalibratedTimings: (timings: number[]) => void;
  onResetCalibratedTimings: () => void;
  onSetAtmosphere: (time: TimeOfDay | 'auto', season: Season | 'auto', cosmicDrift?: boolean) => void;
  onToggleReducedMotion: () => void;
  onToggleSoundEffects: () => void;
  onToggleBeats: () => void;
  onCreatePlaylist: (name: string, initialSongId?: string) => void;
  onToggleSongInPlaylist: (playlistId: string, songId: string) => void;
}

/**
 * Full-bleed living audiovisual stage for REVERIE.
 * Removes heavy glassmorphism chrome and generic particles in favor of deep darkness,
 * subtle parallax cover illumination, audio-reactive light fields, and 7 directed lyric treatments.
 */
export const CinematicPlayer: React.FC<CinematicPlayerProps> = ({
  song,
  lyrics,
  syncState,
  audio,
  isPlaying,
  currentTime,
  duration,
  volume,
  muted,
  shuffle,
  repeatOne,
  isFavourite,
  hasCalibratedTimings,
  syncOffset,
  lyricStyle,
  timeOfDay,
  season,
  timeOverride,
  seasonOverride,
  cosmicDrift,
  beatsEnabled,
  playlists,
  reducedMotion,
  soundEffectsEnabled,
  onBackToLibrary,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavourite,
  onChangeLyricStyle,
  onChangeSyncOffset,
  onSaveLyricMoment,
  onSaveCalibratedTimings,
  onResetCalibratedTimings,
  onSetAtmosphere,
  onToggleReducedMotion,
  onToggleSoundEffects,
  onToggleBeats,
  onCreatePlaylist,
  onToggleSongInPlaylist,
}) => {
  const [showStylePicker, setShowStylePicker] = useState(false);
  const [showScenePicker, setShowScenePicker] = useState(false);
  const [showCalibrator, setShowCalibrator] = useState(false);
  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [backdropPreset, setBackdropPreset] = useState<BackdropPresetId>('auto');
  const [calibratingMarks, setCalibratingMarks] = useState<number[]>([]);
  const [momentSavedToast, setMomentSavedToast] = useState(false);

  const safeDur = duration > 0 ? duration : song.duration;
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDur) * 100));

  const activeTreatment = useMemo(
    () =>
      resolveTreatmentForLine(
        song,
        syncState.activeLine,
        syncState.activeLineIndex,
        lyrics.length,
        lyricStyle
      ),
    [song, syncState.activeLine, syncState.activeLineIndex, lyrics.length, lyricStyle]
  );

  const isDarkStage =
    lyrics.length > 0 &&
    (activeTreatment === 'LUMINOUS_RAIN' || activeTreatment === 'MINIMAL_SILENCE');

  const isExclusiveWorld =
    SONG_EXCLUSIVE_ID_SET.has(activeTreatment) || activeTreatment === 'MEMORY_HORIZON';
  const ownsFullScreenBackdrop = isExclusiveWorld && backdropPreset === 'auto';

  const isLockedToSingle = song.defaultLyricStyle === 'UNBROKEN_ASH';
  const songExclusivePreset = useMemo(() => getExclusivePresetForSong(song), [song]);

  const availableTreatments = useMemo(() => {
    if (isLockedToSingle) {
      return LYRIC_TREATMENT_REGISTRY.filter((st) => st.id === 'UNBROKEN_ASH');
    }
    const base = LYRIC_TREATMENT_REGISTRY.filter(
      (st) =>
        st.id === 'AUTO' ||
        (!EXCLUSIVE_TREATMENTS.has(st.id) && !SONG_EXCLUSIVE_ID_SET.has(st.id)) ||
        st.id === song.defaultLyricStyle
    );
    if (songExclusivePreset) {
      const exclusiveMeta = LYRIC_TREATMENT_REGISTRY.find((st) => st.id === songExclusivePreset.id);
      if (exclusiveMeta) {
        return [exclusiveMeta, ...base];
      }
    }
    return base;
  }, [isLockedToSingle, song.defaultLyricStyle, songExclusivePreset]);

  const resolvedStyleName = isLockedToSingle
    ? 'Unbroken Ash'
    : getTreatmentLabel(lyricStyle, activeTreatment);

  const handleSaveMoment = () => {
    onSaveLyricMoment();
    setMomentSavedToast(true);
    window.setTimeout(() => setMomentSavedToast(false), 1600);
  };

  const startCalibration = () => {
    setCalibratingMarks([]);
    setShowStylePicker(false);
    setShowCalibrator(true);
    onSeek(0);
    if (!isPlaying) onTogglePlay();
  };

  const markNextLine = () => {
    const nextIdx = calibratingMarks.length;
    if (nextIdx >= lyrics.length) return;
    const updated = [...calibratingMarks, Number(currentTime.toFixed(2))];
    setCalibratingMarks(updated);
    if (updated.length === lyrics.length) {
      onSaveCalibratedTimings(updated);
      setShowCalibrator(false);
    }
  };

  const activeDynamicScene: DynamicSceneId | null = useMemo(() => {
    if (isDarkStage || ownsFullScreenBackdrop) return null;
    if (DYNAMIC_SCENE_IDS.has(backdropPreset)) {
      return backdropPreset as DynamicSceneId;
    }
    if (backdropPreset !== 'auto') return null;
    if (cosmicDrift) return 'cosmic-drift';
    if (shouldAutoEnableCosmicDrift(song)) return 'cosmic-drift';
    return null;
  }, [isDarkStage, ownsFullScreenBackdrop, backdropPreset, cosmicDrift, song]);

  const isDynamicSceneActive = activeDynamicScene !== null;

  const activeBackdropUrl = useMemo(() => {
    if (isDynamicSceneActive || ownsFullScreenBackdrop) return null;
    if (backdropPreset === 'cover') return song.coverUrl;
    if (backdropPreset === 'auto') return resolveDefaultScenicSrc(song);
    const preset = SCENIC_BACKDROPS.find((b) => b.id === backdropPreset);
    return preset?.src ?? song.coverUrl;
  }, [isDynamicSceneActive, ownsFullScreenBackdrop, backdropPreset, song]);

  const lyricsAreActive = Boolean(syncState.activeLine) && isPlaying;
  // 4K scenic photograph stays razor-sharp during intro/pause, with a subtle optical 2.5px depth soften when lyrics play
  const artworkScale = reducedMotion
    ? 1.01
    : lyricsAreActive
    ? 1.04 + audio.ambientBreath * 0.03
    : 1.01;
  const artworkBlurPx = isDarkStage ? 18 : lyricsAreActive ? 2.5 : 0;
  const artworkOpacity = isDarkStage ? 0.04 : isExclusiveWorld ? 0.24 : lyricsAreActive ? 0.78 : 0.92;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-hidden"
    >
      {/* CINEMATIC SCENIC PHOTOGRAPHY OR LIVING COSMIC DRIFT BACKDROP */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-1000"
        style={{ backgroundColor: isDarkStage ? '#000000' : '#050608' }}
      >
        {!ownsFullScreenBackdrop && (
          activeDynamicScene === 'cosmic-drift' ? (
          <CosmicDriftCanvas
            audioIntensity={audio.intensity}
            audioBass={audio.bass}
            beatPulse={audio.beatPulse}
            active={isPlaying}
            reducedMotion={reducedMotion}
            dimForLyrics={lyricsAreActive}
            className="z-0"
          />
        ) : activeDynamicScene === 'glitter-warp' ? (
          <GlitterWarpCanvas
            audioIntensity={audio.intensity}
            audioBass={audio.bass}
            beatPulse={audio.beatPulse}
            active={isPlaying}
            reducedMotion={reducedMotion}
            dimForLyrics={lyricsAreActive}
            className="z-0"
          />
        ) : activeDynamicScene === 'aurora-blur' ? (
          <AuroraBlurCanvas
            audioIntensity={audio.intensity}
            audioBass={audio.bass}
            beatPulse={audio.beatPulse}
            active={isPlaying}
            reducedMotion={reducedMotion}
            dimForLyrics={lyricsAreActive}
            className="z-0"
          />
        ) : activeDynamicScene === 'grain-mass' ? (
          <GrainMassCanvas
            audioIntensity={audio.intensity}
            audioBass={audio.bass}
            beatPulse={audio.beatPulse}
            active={isPlaying}
            reducedMotion={reducedMotion}
            dimForLyrics={lyricsAreActive}
            className="z-0"
          />
        ) : (
          activeBackdropUrl && (
            <img
              key={activeBackdropUrl}
              src={activeBackdropUrl}
              alt=""
              className={`w-full h-full object-cover transition-all duration-[1100ms] ease-out ${
                !reducedMotion && isPlaying ? 'animate-slow-drift' : ''
              }`}
              style={{
                opacity: artworkOpacity,
                filter: `blur(${artworkBlurPx}px) saturate(1.04) brightness(${lyricsAreActive ? 0.72 : 0.88})`,
                transform: `scale(${artworkScale})`,
              }}
            />
          )
        ))}

        {/* Cinematic dark gradient vignette so lyrics always command contrast */}
        {!ownsFullScreenBackdrop && (
          <div
            className="absolute inset-0 transition-opacity duration-1000"
            style={{
              background: isDarkStage
                ? 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.96) 72%)'
                : isDynamicSceneActive
                ? 'linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.08) 40%, rgba(0,0,0,0.16) 70%, rgba(0,0,0,0.68) 100%)'
                : 'linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.18) 38%, rgba(0,0,0,0.28) 66%, rgba(0,0,0,0.82) 100%)',
            }}
          />
        )}
      </div>

      {/* MINIMAL FLOATING TOP BAR */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 pt-5 pb-3">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onBackToLibrary}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-white/15 bg-black/45 backdrop-blur-md text-[11px] font-mono-code tracking-[0.16em] uppercase text-white/80 hover:text-white hover:border-white/45 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Library</span>
          </button>

          <div className="flex items-center gap-3 min-w-0">
            {song.coverUrl && (
              <div className="w-9 h-9 rounded overflow-hidden shrink-0 border border-white/15 hidden sm:block">
                <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-medium text-white truncate leading-tight">
                {song.title}
              </h1>
              <p className="font-mono-code text-[10px] tracking-[0.14em] uppercase text-white/50 truncate">
                {song.artist}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleFavourite}
              aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              className="p-1.5 text-white/55 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Heart className="w-4 h-4" fill={isFavourite ? '#ffffff' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowStylePicker(false);
                setShowScenePicker(false);
                setShowCalibrator(false);
                setShowPlaylistPicker((v) => !v);
              }}
              title="Add to playlist"
              aria-label="Add to playlist"
              className={`p-1.5 transition-colors cursor-pointer shrink-0 ${
                showPlaylistPicker ? 'text-white' : 'text-white/55 hover:text-white'
              }`}
            >
              <ListPlus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Visual Treatment Selector */}
          <button
            type="button"
            onClick={() => {
              setShowCalibrator(false);
              setShowScenePicker(false);
              setShowStylePicker((v) => !v);
            }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border text-[11px] font-mono-code tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              showStylePicker
                ? 'bg-white text-black border-white font-medium'
                : 'border-white/18 bg-black/45 backdrop-blur-md text-white/85 hover:border-white/50 hover:text-white'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span className="max-w-[160px] sm:max-w-none truncate">{resolvedStyleName}</span>
          </button>

          {/* Scenic Backdrop Picker */}
          <button
            type="button"
            onClick={() => {
              setShowCalibrator(false);
              setShowStylePicker(false);
              setShowScenePicker((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border text-[11px] font-mono-code tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              showScenePicker
                ? 'bg-white text-black border-white font-medium'
                : 'border-white/15 bg-black/45 backdrop-blur-md text-white/80 hover:border-white/50 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3 h-3" />
            <span className="hidden md:inline">Scene</span>
          </button>

          {/* Beats ON/OFF Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={beatsEnabled}
            onClick={onToggleBeats}
            title={beatsEnabled ? 'Turn beat-reactive visuals OFF' : 'Turn beat-reactive visuals ON'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border text-[11px] font-mono-code tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              beatsEnabled
                ? 'bg-white text-black border-white font-medium'
                : 'border-white/15 bg-black/45 backdrop-blur-md text-white/45 hover:text-white/80 hover:border-white/40'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>Beats: {beatsEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {/* Compact Atmosphere Popover */}
          <AtmospherePopover
            timeOfDay={timeOfDay}
            season={season}
            timeOverride={timeOverride}
            seasonOverride={seasonOverride}
            cosmicDrift={cosmicDrift}
            reducedMotion={reducedMotion}
            soundEffectsEnabled={soundEffectsEnabled}
            onSetAtmosphere={onSetAtmosphere}
            onToggleReducedMotion={onToggleReducedMotion}
            onToggleSoundEffects={onToggleSoundEffects}
          />

          {/* Sync Calibrator */}
          <button
            type="button"
            onClick={() => {
              setShowStylePicker(false);
              setShowCalibrator((v) => !v);
            }}
            title="Calibrate lyric timings"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border text-[11px] font-mono-code tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              showCalibrator
                ? 'bg-white text-black border-white font-medium'
                : 'border-white/15 bg-black/45 backdrop-blur-md text-white/75 hover:text-white hover:border-white/45'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span className="hidden lg:inline">Sync</span>
          </button>

          {/* Save Lyric Moment */}
          <button
            type="button"
            onClick={handleSaveMoment}
            title="Save lyric moment (L)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-white/15 bg-black/45 backdrop-blur-md text-[11px] font-mono-code tracking-[0.14em] uppercase text-white/75 hover:text-white hover:border-white/45 transition-colors cursor-pointer"
          >
            {momentSavedToast ? <Check className="w-3 h-3 text-white" /> : <Bookmark className="w-3 h-3" />}
          </button>
        </div>
      </header>

      {/* FLOATING POPOVER: ADD SONG TO PLAYLIST */}
      {showPlaylistPicker && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-16 left-5 sm:left-8 z-40 w-[300px] rounded-xl border border-white/15 bg-[#0b0c10]/95 backdrop-blur-2xl p-3.5 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/10">
            <span className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/60">
              Add to Playlist
            </span>
            <button
              type="button"
              onClick={() => setShowPlaylistPicker(false)}
              className="text-white/50 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto mb-3">
            {playlists.length === 0 ? (
              <p className="text-[11px] text-white/45 py-2">No playlists yet. Create one below.</p>
            ) : (
              playlists.map((pl) => {
                const inPl = pl.songIds.includes(song.id);
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => onToggleSongInPlaylist(pl.id, song.id)}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                      inPl
                        ? 'bg-white text-black border-white font-medium'
                        : 'bg-white/[0.03] text-white/85 border-white/10 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="truncate">{pl.name}</span>
                    {inPl && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPlaylistName.trim()) return;
              onCreatePlaylist(newPlaylistName.trim(), song.id);
              setNewPlaylistName('');
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="New playlist name..."
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/40"
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-lg bg-white text-black text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
        </motion.div>
      )}

      {/* FLOATING POPOVER: 7 VISUAL TREATMENTS + DIRECTED AUTO */}
      {showStylePicker && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-16 right-5 sm:right-8 z-40 w-[calc(100%-2.5rem)] sm:w-[390px] rounded-xl border border-white/15 bg-[#0b0c10]/95 backdrop-blur-2xl p-4 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
            <span className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/55">
              Visual Treatment
            </span>
            <button
              type="button"
              onClick={() => setShowStylePicker(false)}
              className="text-white/50 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-1.5 max-h-[65vh] overflow-y-auto pr-0.5">
            {availableTreatments.map((st) => {
              const active = isLockedToSingle ? st.id === 'UNBROKEN_ASH' : lyricStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    onChangeLyricStyle(isLockedToSingle ? 'UNBROKEN_ASH' : st.id);
                    setShowStylePicker(false);
                  }}
                  className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-black border-white'
                      : st.isSongExclusive
                      ? 'bg-white/[0.06] text-white border-white/25 hover:bg-white/[0.12] hover:border-white/50'
                      : 'bg-white/[0.03] text-white/85 border-white/10 hover:bg-white/[0.08] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {st.previewGradient && (
                      <span
                        className="w-7 h-7 rounded-md shrink-0 border border-white/20 shadow-inner"
                        style={{ background: st.previewGradient }}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium truncate">{st.name}</span>
                        <span
                          className={`font-mono-code text-[9px] tracking-[0.14em] shrink-0 ${
                            active ? 'text-black/65' : 'text-white/45'
                          }`}
                        >
                          {st.isSongExclusive ? 'EXCLUSIVE' : st.code}
                        </span>
                      </div>
                      <p className={`text-[10px] mt-0.5 ${active ? 'text-black/70' : 'text-white/50'}`}>
                        {st.desc}
                      </p>
                      {st.songTitle && st.artist && (
                        <p
                          className={`font-mono-code text-[9px] uppercase tracking-[0.12em] mt-1 truncate ${
                            active ? 'text-black/55' : 'text-white/35'
                          }`}
                        >
                          {st.songTitle} · {st.artist}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* FLOATING POPOVER: SCI-FI COSMIC & 4K SCENIC BACKDROP PICKER */}
      {showScenePicker && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-16 right-5 sm:right-8 z-40 w-[290px] max-h-[68vh] overflow-y-auto rounded-xl border border-white/15 bg-[#0b0c10]/95 backdrop-blur-2xl p-3.5 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/10">
            <span className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/55">
              Sci-Fi &amp; 4K Scenes
            </span>
            <button
              type="button"
              onClick={() => setShowScenePicker(false)}
              className="text-white/50 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {SCENIC_BACKDROPS.map((scene) => {
              const active = backdropPreset === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    setBackdropPreset(scene.id);
                    setShowScenePicker(false);
                  }}
                  className={`flex items-center justify-between gap-2.5 text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-black border-white font-medium'
                      : 'bg-white/[0.03] text-white/85 border-white/10 hover:bg-white/[0.08] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {scene.src ? (
                      <img
                        src={scene.src}
                        alt=""
                        className="w-8 h-5 rounded-sm object-cover shrink-0 border border-white/15"
                      />
                    ) : scene.swatch ? (
                      <div
                        className={`w-8 h-5 rounded-sm bg-gradient-to-br ${scene.swatch} shrink-0 flex items-center justify-center`}
                      >
                        <Orbit className="w-3 h-3 text-white" />
                      </div>
                    ) : (
                      <div className="w-8 h-5 rounded-sm bg-white/10 shrink-0 flex items-center justify-center">
                        <ImageIcon className="w-3 h-3 opacity-70" />
                      </div>
                    )}
                    <span className="text-xs truncate">{scene.label}</span>
                  </div>
                  <span
                    className={`font-mono-code text-[9px] tracking-[0.12em] uppercase shrink-0 ${
                      active ? 'text-black/65' : 'text-white/40'
                    }`}
                  >
                    {scene.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* FLOATING POPOVER: LYRICS TIMING CALIBRATOR */}
      {showCalibrator && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-16 right-5 sm:right-8 z-40 w-[calc(100%-2.5rem)] sm:w-[360px] rounded-xl border border-white/15 bg-[#0b0c10]/95 backdrop-blur-2xl p-4 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/65">
              Lyrics Timing Sync
            </span>
            <button
              type="button"
              onClick={() => setShowCalibrator(false)}
              className="text-white/50 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white/[0.04] border border-white/10">
            <span className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-white/60">
              Offset: {syncOffset >= 0 ? `+${syncOffset.toFixed(2)}s` : `${syncOffset.toFixed(2)}s`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeSyncOffset(-0.25)}
                className="px-2 py-1 rounded border border-white/15 text-[10px] font-mono-code text-white/80 hover:bg-white/15 cursor-pointer"
              >
                -0.25s
              </button>
              <button
                type="button"
                onClick={() => onChangeSyncOffset(0)}
                className="px-2 py-1 rounded border border-white/15 text-[10px] font-mono-code text-white/60 hover:bg-white/15 cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => onChangeSyncOffset(0.25)}
                className="px-2 py-1 rounded border border-white/15 text-[10px] font-mono-code text-white/80 hover:bg-white/15 cursor-pointer"
              >
                +0.25s
              </button>
            </div>
          </div>

          <div className="mt-3 p-3 rounded-lg bg-white/[0.05] border border-white/10">
            <p className="font-mono-code text-[10px] text-white/45 uppercase">
              Line {Math.min(calibratingMarks.length + 1, lyrics.length)} / {lyrics.length}
            </p>
            <p className="text-sm text-white mt-1 font-medium">
              {lyrics[calibratingMarks.length]?.text ?? 'All lines calibrated!'}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {calibratingMarks.length === 0 && (
              <button
                type="button"
                onClick={startCalibration}
                className="px-3 py-2 rounded-lg bg-white text-black text-xs font-mono-code uppercase tracking-[0.12em] font-medium cursor-pointer"
              >
                Start 0:00
              </button>
            )}
            <button
              type="button"
              onClick={markNextLine}
              disabled={calibratingMarks.length >= lyrics.length}
              className="flex-1 px-3 py-2 rounded-lg bg-white/90 text-black text-xs font-mono-code uppercase tracking-[0.12em] font-semibold disabled:opacity-40 cursor-pointer"
            >
              Mark @ {formatDuration(currentTime)}
            </button>
            {hasCalibratedTimings && (
              <button
                type="button"
                onClick={() => {
                  onResetCalibratedTimings();
                  setCalibratingMarks([]);
                }}
                title="Reset calibration"
                className="p-2 rounded-lg border border-white/15 text-white/65 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* FULL-VIEWPORT LIVING LYRICS STAGE (unclipped so radial glows & 3D perspective planes breathe freely) */}
      <main className="relative z-10 flex-1 w-full flex items-center justify-center">
        <LyricsEngine
          song={song}
          lyrics={lyrics}
          syncState={syncState}
          activeTreatment={activeTreatment}
          audio={audio}
          isPlaying={isPlaying}
          reducedMotion={reducedMotion}
          onSeekToLine={onSeek}
        />
      </main>

      {/* MINIMAL FLOATING BOTTOM TRANSPORT BAR */}
      <footer className="relative z-30 w-full max-w-4xl mx-auto px-5 sm:px-8 pb-6 pt-2 flex flex-col gap-3">
        {/* Timeline Progress Scrubber */}
        <div className="flex items-center gap-3.5">
          <span className="font-mono-code text-[11px] text-white/60 w-10 text-right">
            {formatDuration(currentTime)}
          </span>

          <div className="relative flex-1 h-4 flex items-center group">
            <div className="w-full h-[3px] rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `${progressPct}%` }}
            />
            <input
              type="range"
              min={0}
              max={safeDur}
              step={0.05}
              value={Math.min(safeDur, currentTime)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Seek audio timeline"
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
            />
          </div>

          <span className="font-mono-code text-[11px] text-white/60 w-10">
            {formatDuration(safeDur)}
          </span>
        </div>

        {/* Transport Controls & Volume */}
        <div className="grid grid-cols-3 items-center gap-3">
          <div className="hidden sm:flex items-center text-[10px] font-mono-code tracking-[0.16em] uppercase text-white/35">
            <span>{activeTreatment.replace('_', ' ')}</span>
          </div>

          <div className="col-span-3 sm:col-span-1 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Toggle shuffle"
              className={`transition-colors cursor-pointer ${
                shuffle ? 'text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous song"
              className="text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-xl cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current translate-x-[1px]" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next song"
              className="text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={repeatOne}
              onClick={onToggleRepeat}
              aria-label={repeatOne ? 'Loop On' : 'Loop Off'}
              title={repeatOne ? 'Loop On — song repeats' : 'Loop Off'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono-code tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                repeatOne
                  ? 'bg-white text-black border-white font-medium'
                  : 'border-white/20 bg-black/40 text-white/60 hover:text-white hover:border-white/45'
              }`}
            >
              <Repeat className="w-3 h-3" />
              <span>{repeatOne ? 'Loop On' : 'Loop Off'}</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="text-white/55 hover:text-white transition-colors cursor-pointer"
            >
              {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="reverie-slider w-20"
            />
          </div>
        </div>
      </footer>
    </motion.section>
  );
};
