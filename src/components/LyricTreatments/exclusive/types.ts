import type { AudioReactiveState, LyricLine, Song } from '../../../types/reverie';

export interface ExclusiveTreatmentProps {
  line: LyricLine | null;
  previousLine?: LyricLine | null;
  lineIndex: number;
  activeWordIndex: number;
  lineProgress: number;
  audio: AudioReactiveState;
  isPlaying: boolean;
  reducedMotion: boolean;
  song: Song;
}
