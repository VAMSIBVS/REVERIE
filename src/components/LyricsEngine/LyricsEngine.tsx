import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SyncedLyricState } from '../../engines/LyricsSynchronizer';
import { SONG_EXCLUSIVE_ID_SET } from '../../engines/ExclusiveTreatmentRegistry';
import type {
  AudioReactiveState,
  ConcreteLyricTreatment,
  LyricLine,
  Song,
} from '../../types/reverie';
import {
  FloatingType,
  HandwrittenMemories,
  KineticEditorial,
  LuminousRain,
  MemoryHorizon,
  MinimalSilence,
  PerspectiveFlow,
  UnbrokenAsh,
} from '../LyricTreatments';
import { ExclusiveTreatmentStage } from '../LyricTreatments/exclusive/ExclusiveTreatmentStage';

interface LyricsEngineProps {
  song: Song;
  lyrics: LyricLine[];
  syncState: SyncedLyricState;
  activeTreatment: ConcreteLyricTreatment;
  audio: AudioReactiveState;
  isPlaying: boolean;
  reducedMotion: boolean;
  onSeekToLine: (startTime: number) => void;
}

/**
 * LyricsEngine — Single-source-of-truth lyric renderer.
 * - Instrumental tracks (lyrics.length === 0, e.g. Solace) display a quiet, unobtrusive
 *   ambient state so the music and living visuals breathe without "No lyrics found".
 * - Perspective Flow & Luminous Rain stay persistently mounted for zero-lag sync.
 * - Full-screen treatments use pure, glitch-free opacity fade-in and gradual fade-out.
 */
export const LyricsEngine: React.FC<LyricsEngineProps> = ({
  song,
  lyrics,
  syncState,
  activeTreatment,
  audio,
  isPlaying,
  reducedMotion,
  onSeekToLine,
}) => {
  const isSongExclusiveActive = SONG_EXCLUSIVE_ID_SET.has(activeTreatment);

  // Pure instrumental track (e.g. Solace) — if user selected its exclusive visual world, render it live
  if (lyrics.length === 0) {
    if (isSongExclusiveActive) {
      return (
        <div className="relative w-full h-full flex items-center justify-center">
          <ExclusiveTreatmentStage
            treatmentId={activeTreatment}
            line={null}
            previousLine={null}
            lineIndex={-1}
            activeWordIndex={-1}
            lineProgress={0}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
            song={song}
          />
        </div>
      );
    }
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center select-none pointer-events-none">
        <div className="flex flex-col items-center gap-2.5 text-white/30">
          <div className="w-10 h-[1px] bg-white/20" />
          <span className="font-mono-code text-[10px] tracking-[0.32em] uppercase">
            Instrumental
          </span>
        </div>
      </div>
    );
  }

  const activeLine = syncState.activeLine;
  const activeIdx = syncState.activeLineIndex;
  const prev1 = activeIdx >= 1 ? lyrics[activeIdx - 1] : syncState.previousLine;
  const next1 = activeIdx >= 0 ? lyrics[activeIdx + 1] ?? null : syncState.nextLine;

  const perspectiveLineIndex =
    activeIdx >= 0
      ? activeIdx
      : syncState.previousLine
      ? lyrics.findIndex((l) => l.id === syncState.previousLine?.id)
      : 0;

  const isPerspectiveContinuous =
    activeTreatment === 'PERSPECTIVE_FLOW' && !syncState.showInstrumentalLabel;

  const isLuminousContinuous =
    activeTreatment === 'LUMINOUS_RAIN' && !syncState.showInstrumentalLabel;

  const isUnbrokenContinuous =
    activeTreatment === 'UNBROKEN_ASH' && !syncState.showInstrumentalLabel && Boolean(activeLine);

  const isMemoryHorizonContinuous = activeTreatment === 'MEMORY_HORIZON';

  const renderTreatment = () => {
    if (!activeLine) return null;

    switch (activeTreatment) {
      case 'PERSPECTIVE_FLOW':
        return (
          <PerspectiveFlow
            lyrics={lyrics}
            activeLineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            audio={audio}
            reducedMotion={reducedMotion}
            onSeekToLine={onSeekToLine}
          />
        );
      case 'LUMINOUS_RAIN':
        return (
          <LuminousRain
            line={activeLine}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        );
      case 'KINETIC_EDITORIAL':
        return (
          <KineticEditorial
            line={activeLine}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            audio={audio}
            reducedMotion={reducedMotion}
          />
        );
      case 'HANDWRITTEN_MEMORIES':
        return (
          <HandwrittenMemories
            line={activeLine}
            song={song}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            reducedMotion={reducedMotion}
          />
        );
      case 'FLOATING_TYPE':
        return (
          <FloatingType
            line={activeLine}
            activeWordIndex={syncState.activeWordIndex}
            audio={audio}
            reducedMotion={reducedMotion}
          />
        );
      case 'MINIMAL_SILENCE':
        return (
          <MinimalSilence
            line={activeLine}
            audio={audio}
            reducedMotion={reducedMotion}
          />
        );
      case 'UNBROKEN_ASH':
        return (
          <UnbrokenAsh
            line={activeLine}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        );
      case 'MEMORY_HORIZON':
        return (
          <MemoryHorizon
            line={activeLine}
            previousLine={prev1}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        );
      default:
        return (
          <FloatingType
            line={activeLine}
            activeWordIndex={syncState.activeWordIndex}
            audio={audio}
            reducedMotion={reducedMotion}
          />
        );
    }
  };

  const showContextLines =
    activeTreatment !== 'LUMINOUS_RAIN' &&
    activeTreatment !== 'MINIMAL_SILENCE' &&
    activeTreatment !== 'PERSPECTIVE_FLOW' &&
    activeTreatment !== 'MEMORY_HORIZON' &&
    !isSongExclusiveActive;

  const stageKey = `${activeTreatment}-${activeLine?.id ?? 'none'}`;

  const isFullViewportStage =
    isSongExclusiveActive || isMemoryHorizonContinuous || isUnbrokenContinuous;

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-between ${
        isFullViewportStage ? 'overflow-visible' : 'py-2 sm:py-4'
      }`}
    >
      {/* Subtle Previous Line Cue */}
      <div className="relative z-20 min-h-[1.75rem] flex items-center justify-center px-6">
        {showContextLines && prev1 && (
          <button
            type="button"
            onClick={() => onSeekToLine(prev1.startTime)}
            className="text-xs sm:text-sm font-serif-poetic text-white/30 hover:text-white/70 transition-colors cursor-pointer line-clamp-1 max-w-xl"
          >
            {prev1.text}
          </button>
        )}
      </div>

      {/* Main Living Typography Stage */}
      <div className="relative flex-1 w-full flex items-center justify-center">
        {isPerspectiveContinuous ? (
          <PerspectiveFlow
            lyrics={lyrics}
            activeLineIndex={perspectiveLineIndex}
            activeWordIndex={
              activeIdx >= 0
                ? syncState.activeWordIndex
                : Math.max(0, (lyrics[perspectiveLineIndex]?.words.length ?? 1) - 1)
            }
            audio={audio}
            reducedMotion={reducedMotion}
            onSeekToLine={onSeekToLine}
          />
        ) : isLuminousContinuous ? (
          <LuminousRain
            line={activeLine}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        ) : isUnbrokenContinuous && activeLine ? (
          <UnbrokenAsh
            line={activeLine}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        ) : isSongExclusiveActive ? (
          <ExclusiveTreatmentStage
            treatmentId={activeTreatment}
            line={activeLine}
            previousLine={prev1}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
            song={song}
          />
        ) : isMemoryHorizonContinuous ? (
          <MemoryHorizon
            line={activeLine}
            previousLine={prev1}
            lineIndex={activeIdx}
            activeWordIndex={syncState.activeWordIndex}
            lineProgress={syncState.lineProgress}
            audio={audio}
            isPlaying={isPlaying}
            reducedMotion={reducedMotion}
          />
        ) : (
          <AnimatePresence mode="wait">
            {activeLine ? (
              <motion.div
                key={stageKey}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: reducedMotion ? 0 : -4,
                  transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] },
                }}
                className="w-full h-full flex items-center justify-center"
              >
                {renderTreatment()}
              </motion.div>
            ) : syncState.showInstrumentalLabel ? (
              <motion.div
                key="instrumental-cue"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.45, transition: { duration: 0.7 } }}
                exit={{ opacity: 0, transition: { duration: 0.35 } }}
                className="flex flex-col items-center justify-center gap-3 text-white/45 select-none"
              >
                <div className="w-12 h-[1px] bg-white/25" />
                <span className="font-mono-code text-[10px] tracking-[0.28em] uppercase">
                  {next1 ? 'Instrumental' : 'Fin'}
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        )}
      </div>

      {/* Subtle Upcoming Line Cue */}
      <div className="relative z-20 min-h-[1.75rem] flex items-center justify-center px-6">
        {showContextLines && next1 && (
          <button
            type="button"
            onClick={() => onSeekToLine(next1.startTime)}
            className="text-xs sm:text-sm font-serif-poetic text-white/32 hover:text-white/70 transition-colors cursor-pointer line-clamp-1 max-w-xl"
          >
            {next1.text}
          </button>
        )}
      </div>
    </div>
  );
};
