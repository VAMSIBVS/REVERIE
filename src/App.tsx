import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AtmosphereLayer } from './components/Atmosphere/AtmosphereLayer';
import { CinematicPlayer, MiniPlayerBar } from './components/CinematicPlayer';
import { MusicLibrary } from './components/MusicLibrary';
import { SmoothCursor } from './components/reactbits/SmoothCursor';
import SlicedWaves, {
  DEFAULT_SLICED_WAVES_SETTINGS,
  type SlicedWavesSettings,
} from './components/reactbits/SlicedWaves';
import { buildSyncedLyricsForSong, LOCAL_SONGS } from './data/localLibrary';
import {
  detectLocalSeason,
  detectLocalTimeOfDay,
  shouldAutoEnableCosmicDrift,
} from './engines/AtmosphereEngine';
import { audioEngine } from './engines/AudioEngine';
import { installGlobalClickSounds, soundEffects } from './engines/SoundEffectsEngine';
import { useAudioReactive } from './engines/AudioReactiveEngine';
import { EXCLUSIVE_TREATMENTS, resolveTreatmentForLine } from './engines/LyricsAnimationController';
import { getExclusivePresetForSong, SONG_EXCLUSIVE_ID_SET } from './engines/ExclusiveTreatmentRegistry';
import { synchronizeLyrics } from './engines/LyricsSynchronizer';
import {
  clearCalibratedTimings,
  createPlaylist,
  deletePlaylist,
  loadPersonalization,
  recordSongPlay,
  removeLyricMoment,
  saveCalibratedTimings,
  saveLyricMoment,
  savePersonalization,
  setAtmosphereOverrides,
  toggleFavouriteSong,
  toggleSongInPlaylist,
} from './engines/PersonalizationEngine';
import type {
  LyricTreatmentId,
  Season,
  Song,
  TimeOfDay,
  UserPersonalization,
} from './types/reverie';

export function App() {
  const [view, setView] = useState<'library' | 'player'>('library');
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatOne, setRepeatOne] = useState(false);
  const [lyricStyle, setLyricStyle] = useState<LyricTreatmentId>('AUTO');
  const [syncOffsets, setSyncOffsets] = useState<Record<string, number>>({});
  const [activeCollection, setActiveCollection] = useState<string>('ALL');
  const [slicedWavesSettings, setSlicedWavesSettings] = useState<SlicedWavesSettings>(() => {
    try {
      const raw = localStorage.getItem('reverie_sliced_waves_v1');
      if (raw) {
        return { ...DEFAULT_SLICED_WAVES_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage errors
    }
    return { ...DEFAULT_SLICED_WAVES_SETTINGS };
  });

  useEffect(() => {
    try {
      localStorage.setItem('reverie_sliced_waves_v1', JSON.stringify(slicedWavesSettings));
    } catch {
      // Ignore storage errors
    }
  }, [slicedWavesSettings]);

  const [now, setNow] = useState(() => new Date());
  const [personalization, setPersonalization] = useState<UserPersonalization>(() =>
    loadPersonalization()
  );

  // Persist user preferences and sync Beats & Click Sounds directly to engines
  useEffect(() => {
    savePersonalization(personalization);
    audioEngine.setBeatsEnabled(personalization.beatsEnabled);
    soundEffects.setEnabled(personalization.soundEffectsEnabled);
  }, [personalization]);

  // Global tactile click sounds across buttons, toggles, song cards & sliders
  useEffect(() => installGlobalClickSounds(), []);

  // Live clock for Automatic time-of-day updates
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const timeOfDay: TimeOfDay =
    personalization.timeOverride === 'auto'
      ? detectLocalTimeOfDay(now)
      : personalization.timeOverride;
  const season: Season =
    personalization.seasonOverride === 'auto'
      ? detectLocalSeason(now)
      : personalization.seasonOverride;

  const isAutoAtmosphere =
    personalization.timeOverride === 'auto' &&
    personalization.seasonOverride === 'auto' &&
    !personalization.cosmicDrift;

  const libraryCosmicActive =
    personalization.cosmicDrift ||
    (isAutoAtmosphere && shouldAutoEnableCosmicDrift(null, activeCollection));

  // Audio-reactive musical envelope (pauses automatically when not playing, beats OFF, or reducedMotion is on)
  const audioReactive = useAudioReactive(
    isPlaying && personalization.beatsEnabled,
    personalization.reducedMotion
  );

  // High-precision rAF clock synced directly to HTMLAudioElement currentTime, duration & play state
  useEffect(() => {
    if (!currentSong) return;
    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const el = audioEngine.getElement();
      const t = Number.isFinite(el.currentTime) ? el.currentTime : 0;
      const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : currentSong.duration;
      const playingNow = !el.paused && !el.ended;
      setCurrentTime(t);
      if (d > 0) setDuration(d);
      setIsPlaying((prev) => (prev !== playingNow ? playingNow : prev));
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [currentSong]);

  const playSong = useCallback(
    async (song: Song, startTime = 0, openPlayer = true) => {
      const isSameSong = currentSong?.id === song.id;
      setCurrentSong(song);
      const songExcl = getExclusivePresetForSong(song);
      setLyricStyle((prev) => {
        if (prev === 'AUTO') return prev;
        if (SONG_EXCLUSIVE_ID_SET.has(prev) && songExcl?.id !== prev) return 'AUTO';
        if (EXCLUSIVE_TREATMENTS.has(prev) && song.defaultLyricStyle !== prev) return 'AUTO';
        return prev;
      });
      setPersonalization((prev) => recordSongPlay(prev, song.id));
      if (openPlayer) setView('player');

      if (isSameSong && startTime === 0) {
        if (!audioEngine.isPlaying()) {
          const ok = await audioEngine.play();
          setIsPlaying(ok);
        }
        return;
      }

      // Immediately reset progress UI to the new track's start so the bar never shows stale position
      setCurrentTime(startTime);
      setDuration(song.duration);
      const ok = await audioEngine.loadAndPlay(song.audioSrc, startTime, song.id);
      setIsPlaying(ok);
    },
    [currentSong?.id]
  );

  const handleTogglePlay = useCallback(async () => {
    if (!currentSong) return;
    if (audioEngine.isPlaying()) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      const ok = await audioEngine.play();
      setIsPlaying(ok);
    }
  }, [currentSong]);

  const activeQueue = useMemo(() => {
    if (activeCollection.startsWith('playlist:')) {
      const plId = activeCollection.slice('playlist:'.length);
      const pl = (personalization.playlists ?? []).find((p) => p.id === plId);
      if (pl && pl.songIds.length > 0) {
        const list = pl.songIds
          .map((id) => LOCAL_SONGS.find((s) => s.id === id))
          .filter((s): s is Song => Boolean(s));
        if (list.length > 0) return list;
      }
    }
    return LOCAL_SONGS;
  }, [activeCollection, personalization.playlists]);

  const handleNext = useCallback(() => {
    if (!currentSong || activeQueue.length === 0) return;
    if (repeatOne) {
      audioEngine.seek(0);
      audioEngine.play().catch(() => {});
      return;
    }
    const idx = activeQueue.findIndex((s) => s.id === currentSong.id);
    const safeIdx = idx >= 0 ? idx : 0;
    const nextIdx =
      shuffle && activeQueue.length > 1
        ? (safeIdx + 1 + Math.floor(Math.random() * (activeQueue.length - 1))) % activeQueue.length
        : (safeIdx + 1) % activeQueue.length;
    playSong(activeQueue[nextIdx], 0, view === 'player');
  }, [activeQueue, currentSong, playSong, repeatOne, shuffle, view]);

  const handlePrev = useCallback(() => {
    if (!currentSong || activeQueue.length === 0) return;
    if (audioEngine.getCurrentTime() > 3.5) {
      audioEngine.seek(0);
      return;
    }
    const idx = activeQueue.findIndex((s) => s.id === currentSong.id);
    const safeIdx = idx >= 0 ? idx : 0;
    const prevIdx = (safeIdx - 1 + activeQueue.length) % activeQueue.length;
    playSong(activeQueue[prevIdx], 0, view === 'player');
  }, [activeQueue, currentSong, playSong, view]);

  // Native audio events
  useEffect(() => {
    const el = audioEngine.getElement();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      handleNext();
    };
    const onMeta = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('durationchange', onMeta);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('durationchange', onMeta);
    };
  }, [handleNext]);

  // Synchronized lyrics for active song
  const activeLyrics = useMemo(() => {
    if (!currentSong) return [];
    return buildSyncedLyricsForSong(
      currentSong,
      duration,
      personalization.calibratedTimings[currentSong.id]
    );
  }, [currentSong, duration, personalization.calibratedTimings]);

  const currentSyncOffset = currentSong ? syncOffsets[currentSong.id] ?? 0 : 0;

  const syncState = useMemo(
    () => synchronizeLyrics(activeLyrics, currentTime, currentSyncOffset),
    [activeLyrics, currentTime, currentSyncOffset]
  );

  // Determine whether the active player treatment wants a subdued pure-black environment
  const isPlayerDarkStage = useMemo(() => {
    if (view !== 'player' || !currentSong) return false;
    const tr = resolveTreatmentForLine(
      currentSong,
      syncState.activeLine,
      syncState.activeLineIndex,
      activeLyrics.length,
      lyricStyle
    );
    return tr === 'LUMINOUS_RAIN' || tr === 'MINIMAL_SILENCE';
  }, [view, currentSong, syncState.activeLine, syncState.activeLineIndex, activeLyrics.length, lyricStyle]);

  const handleSaveLyricMoment = useCallback(() => {
    if (!currentSong) return;
    const line = syncState.activeLine ?? syncState.nextLine ?? activeLyrics[0];
    if (!line) return;
    setPersonalization((prev) =>
      saveLyricMoment(prev, {
        songId: currentSong.id,
        lineId: line.id,
        text: line.text,
        timestamp: line.startTime,
      })
    );
  }, [activeLyrics, currentSong, syncState.activeLine, syncState.nextLine]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space' && currentSong) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight' && currentSong) {
        e.preventDefault();
        audioEngine.seek(audioEngine.getCurrentTime() + 5);
      } else if (e.code === 'ArrowLeft' && currentSong) {
        e.preventDefault();
        audioEngine.seek(audioEngine.getCurrentTime() - 5);
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((m) => {
          audioEngine.setMuted(!m);
          return !m;
        });
      } else if (e.key.toLowerCase() === 'l' && view === 'player') {
        handleSaveLyricMoment();
      } else if (e.code === 'Escape' && view === 'player') {
        setView('library');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSong, handleSaveLyricMoment, handleTogglePlay, view]);

  const showSlicedWavesHome = view === 'library' && personalization.slicedWavesEnabled;

  return (
    <div className="relative min-h-screen w-full text-white">
      {/* HOME PAGE BACKGROUND: SLICED WAVES OR EXISTING ATMOSPHERE ENGINE */}
      {showSlicedWavesHome ? (
        <div
          className="fixed inset-0 z-0 overflow-hidden transition-colors duration-500"
          style={{ backgroundColor: slicedWavesSettings.lightMode ? '#f4f4f6' : '#050508' }}
          aria-hidden="true"
        >
          <SlicedWaves
            color1={slicedWavesSettings.color1}
            color2={slicedWavesSettings.color2}
            color3={slicedWavesSettings.color3}
            ribbons={slicedWavesSettings.ribbons}
            spacing={slicedWavesSettings.spacing}
            barWidth={slicedWavesSettings.barWidth}
            ribbonHeight={slicedWavesSettings.ribbonHeight}
            spread={slicedWavesSettings.spread}
            amplitude={slicedWavesSettings.amplitude}
            frequency={slicedWavesSettings.frequency}
            speed={slicedWavesSettings.speed}
            perspective={slicedWavesSettings.perspective}
            curve={slicedWavesSettings.curve}
            blur={slicedWavesSettings.blur}
            glow={slicedWavesSettings.glow}
            brightness={slicedWavesSettings.brightness}
            position={slicedWavesSettings.position}
            rotation={slicedWavesSettings.rotation}
            slices={slicedWavesSettings.slices}
            grain={slicedWavesSettings.grain}
            fade={slicedWavesSettings.fade}
            opacity={slicedWavesSettings.opacity}
            mouseInteraction={slicedWavesSettings.mouseInteraction}
            intro={slicedWavesSettings.intro}
            lightMode={slicedWavesSettings.lightMode}
            paused={personalization.reducedMotion}
          />
        </div>
      ) : (
        <AtmosphereLayer
          timeOfDay={timeOfDay}
          season={season}
          cosmicDrift={view === 'library' ? libraryCosmicActive : false}
          reducedMotion={personalization.reducedMotion}
          audioIntensity={audioReactive.intensity}
          subdued={isPlayerDarkStage}
          active={view === 'library' || isPlaying}
        />
      )}

      {/* BLACK EDITORIAL MASONRY MUSIC LIBRARY */}
      {view === 'library' && (
        <MusicLibrary
          songs={LOCAL_SONGS}
          timeOfDay={timeOfDay}
          season={season}
          personalization={personalization}
          slicedWavesEnabled={personalization.slicedWavesEnabled}
          slicedWavesSettings={slicedWavesSettings}
          currentSongId={currentSong?.id ?? null}
          isPlaying={isPlaying}
          onSelectSong={(song, startTime) => playSong(song, startTime ?? 0, true)}
          onToggleFavouriteSong={(id) => setPersonalization((prev) => toggleFavouriteSong(prev, id))}
          onRemoveLyricMoment={(id) => setPersonalization((prev) => removeLyricMoment(prev, id))}
          onSetAtmosphere={(t, s, c) =>
            setPersonalization((prev) => setAtmosphereOverrides(prev, t, s, c ?? false))
          }
          onToggleReducedMotion={() =>
            setPersonalization((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }))
          }
          onToggleSoundEffects={() =>
            setPersonalization((prev) => ({
              ...prev,
              soundEffectsEnabled: !prev.soundEffectsEnabled,
            }))
          }
          onToggleSlicedWaves={() =>
            setPersonalization((prev) => ({
              ...prev,
              slicedWavesEnabled: !prev.slicedWavesEnabled,
            }))
          }
          onChangeSlicedWavesSettings={setSlicedWavesSettings}
          onCreatePlaylist={(name, songId) =>
            setPersonalization((prev) => createPlaylist(prev, name, songId))
          }
          onDeletePlaylist={(id) =>
            setPersonalization((prev) => deletePlaylist(prev, id))
          }
          onToggleSongInPlaylist={(plId, songId) =>
            setPersonalization((prev) => toggleSongInPlaylist(prev, plId, songId))
          }
          onCollectionChange={setActiveCollection}
        />
      )}

      {/* FULL-SCREEN LIVING CINEMATIC PLAYER */}
      <AnimatePresence>
        {view === 'player' && currentSong && (
          <CinematicPlayer
            key={`player-${currentSong.id}`}
            song={currentSong}
            lyrics={activeLyrics}
            syncState={syncState}
            audio={audioReactive}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            volume={volume}
            muted={muted}
            shuffle={shuffle}
            repeatOne={repeatOne}
            isFavourite={personalization.favouriteSongIds.includes(currentSong.id)}
            hasCalibratedTimings={Boolean(personalization.calibratedTimings[currentSong.id])}
            syncOffset={currentSyncOffset}
            lyricStyle={lyricStyle}
            timeOfDay={timeOfDay}
            season={season}
            timeOverride={personalization.timeOverride}
            seasonOverride={personalization.seasonOverride}
            cosmicDrift={personalization.cosmicDrift}
            beatsEnabled={personalization.beatsEnabled}
            playlists={personalization.playlists ?? []}
            reducedMotion={personalization.reducedMotion}
            soundEffectsEnabled={personalization.soundEffectsEnabled}
            onBackToLibrary={() => setView('library')}
            onTogglePlay={handleTogglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onSeek={(sec) => audioEngine.seek(sec)}
            onVolumeChange={(v) => {
              setVolume(v);
              setMuted(v === 0);
              audioEngine.setMuted(v === 0);
              audioEngine.setVolume(v);
            }}
            onToggleMute={() => {
              const next = !muted;
              setMuted(next);
              audioEngine.setMuted(next);
            }}
            onToggleShuffle={() => setShuffle((s) => !s)}
            onToggleRepeat={() => setRepeatOne((r) => !r)}
            onToggleFavourite={() =>
              setPersonalization((prev) => toggleFavouriteSong(prev, currentSong.id))
            }
            onChangeLyricStyle={setLyricStyle}
            onChangeSyncOffset={(delta) =>
              setSyncOffsets((prev) => ({
                ...prev,
                [currentSong.id]:
                  delta === 0 ? 0 : Number(((prev[currentSong.id] ?? 0) + delta).toFixed(2)),
              }))
            }
            onSaveLyricMoment={handleSaveLyricMoment}
            onSaveCalibratedTimings={(timings) =>
              setPersonalization((prev) => saveCalibratedTimings(prev, currentSong.id, timings))
            }
            onResetCalibratedTimings={() =>
              setPersonalization((prev) => clearCalibratedTimings(prev, currentSong.id))
            }
            onSetAtmosphere={(t, s, c) =>
              setPersonalization((prev) => setAtmosphereOverrides(prev, t, s, c ?? false))
            }
            onToggleReducedMotion={() =>
              setPersonalization((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }))
            }
            onToggleSoundEffects={() =>
              setPersonalization((prev) => ({
                ...prev,
                soundEffectsEnabled: !prev.soundEffectsEnabled,
              }))
            }
            onToggleBeats={() =>
              setPersonalization((prev) => ({ ...prev, beatsEnabled: !prev.beatsEnabled }))
            }
            onCreatePlaylist={(name, songId) =>
              setPersonalization((prev) => createPlaylist(prev, name, songId))
            }
            onToggleSongInPlaylist={(plId, songId) =>
              setPersonalization((prev) => toggleSongInPlaylist(prev, plId, songId))
            }
          />
        )}
      </AnimatePresence>

      {/* FLOATING PERSISTENT MUSIC PLAYER BAR */}
      {view === 'library' && currentSong && (
        <MiniPlayerBar
          song={currentSong}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          muted={muted}
          shuffle={shuffle}
          repeatOne={repeatOne}
          isFavourite={personalization.favouriteSongIds.includes(currentSong.id)}
          onTogglePlay={handleTogglePlay}
          onPrev={handlePrev}
          onNext={handleNext}
          onSeek={(sec) => audioEngine.seek(sec)}
          onVolumeChange={(v) => {
            setVolume(v);
            setMuted(v === 0);
            audioEngine.setMuted(v === 0);
            audioEngine.setVolume(v);
          }}
          onToggleMute={() => {
            const next = !muted;
            setMuted(next);
            audioEngine.setMuted(next);
          }}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onToggleRepeat={() => setRepeatOne((r) => !r)}
          onToggleFavourite={() =>
            setPersonalization((prev) => toggleFavouriteSong(prev, currentSong.id))
          }
          onExpand={() => setView('player')}
        />
      )}
      {/* SMOOTH CURSOR TRAIL + BOTTOM-RIGHT CUSTOMIZATION TAB */}
      <SmoothCursor reducedMotion={personalization.reducedMotion} />
    </div>
  );
}

export default App;
