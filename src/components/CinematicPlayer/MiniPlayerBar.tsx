import React from 'react';
import {
  Heart,
  Maximize2,
  Pause,
  Play,
  Quote,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '../../engines/AtmosphereEngine';
import type { Song } from '../../types/reverie';

interface MiniPlayerBarProps {
  song: Song;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle?: boolean;
  repeatOne?: boolean;
  isFavourite: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onToggleShuffle?: () => void;
  onToggleRepeat?: () => void;
  onToggleFavourite: () => void;
  onExpand: () => void;
}

/**
 * Floating nocturnal glass bottom player bar matching the REVERIE archive design.
 */
export const MiniPlayerBar: React.FC<MiniPlayerBarProps> = ({
  song,
  isPlaying,
  currentTime,
  duration,
  volume,
  muted,
  shuffle = false,
  repeatOne = false,
  isFavourite,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavourite,
  onExpand,
}) => {
  const safeDur = duration > 0 ? duration : song.duration;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-[1160px] rounded-2xl border border-white/[0.14] bg-[#0b0d13]/88 backdrop-blur-2xl shadow-[0_24px_70px_rgba(0,0,0,0.85)] px-4 sm:px-5 py-2.5"
      role="region"
      aria-label="Persistent Music Player"
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left: Artwork + Song Info + Heart */}
        <div className="flex items-center gap-3 min-w-0 w-[190px] sm:w-[230px] shrink-0">
          <button
            type="button"
            onClick={onExpand}
            className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/15 group cursor-pointer"
            title="Open Cinematic Player"
          >
            {song.coverUrl && (
              <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
            )}
            <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Maximize2 className="w-3.5 h-3.5 text-white" />
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onExpand}
              className="block text-left text-sm font-medium text-white truncate hover:underline cursor-pointer w-full"
            >
              {song.title}
            </button>
            <p className="text-xs text-white/50 truncate">{song.artist}</p>
          </div>

          <button
            type="button"
            onClick={onToggleFavourite}
            aria-label="Toggle favourite"
            className="p-1.5 text-white/55 hover:text-white cursor-pointer shrink-0"
          >
            <Heart className="w-4 h-4" fill={isFavourite ? '#ffffff' : 'none'} />
          </button>
        </div>

        {/* Center: Transport Controls + Timeline Scrubber */}
        <div className="flex items-center gap-4 sm:gap-5 flex-1 justify-center">
          <div className="flex items-center gap-3.5">
            {onToggleShuffle && (
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Shuffle"
                className={`hidden sm:inline-flex cursor-pointer transition-colors ${
                  shuffle ? 'text-white' : 'text-white/45 hover:text-white'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous"
              className="text-white/75 hover:text-white cursor-pointer transition-colors"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 rounded-full bg-white text-[#090b10] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-lg cursor-pointer"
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
              aria-label="Next"
              className="text-white/75 hover:text-white cursor-pointer transition-colors"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>

            {onToggleRepeat && (
              <button
                type="button"
                onClick={onToggleRepeat}
                aria-label="Repeat"
                className={`hidden sm:inline-flex cursor-pointer transition-colors ${
                  repeatOne ? 'text-white' : 'text-white/45 hover:text-white'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2.5 flex-1 max-w-sm">
            <span className="font-mono-code text-[11px] text-white/50 w-9 text-right">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={safeDur}
              step={0.1}
              value={Math.min(safeDur, currentTime)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Seek timeline"
              className="reverie-slider flex-1"
            />
            <span className="font-mono-code text-[11px] text-white/50 w-9">
              {formatDuration(safeDur)}
            </span>
          </div>
        </div>

        {/* Right: Volume + Lyrics Pill Button */}
        <div className="flex items-center justify-end gap-3.5 shrink-0">
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label="Mute"
              className="text-white/60 hover:text-white cursor-pointer"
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

          <button
            type="button"
            onClick={onExpand}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/18 bg-white/[0.06] hover:bg-white hover:text-black text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <Quote className="w-3 h-3" />
            <span>Lyrics</span>
          </button>
        </div>
      </div>
    </div>
  );
};
