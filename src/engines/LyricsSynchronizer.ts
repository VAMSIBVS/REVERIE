import type { LyricLine, LyricWord } from '../types/reverie';

export interface SyncedLyricState {
  activeLine: LyricLine | null;
  activeLineIndex: number;
  previousLine: LyricLine | null;
  nextLine: LyricLine | null;
  lineProgress: number; // 0..1
  activeWordIndex: number;
  wordProgress: number; // 0..1
  isInstrumentalGap: boolean;
  /** True only for genuinely long instrumental breaks (>= 9s), long intros, or outros */
  showInstrumentalLabel: boolean;
}

const LONG_INSTRUMENTAL_GAP_SEC = 9.0;

/**
 * Clean, exact timestamp synchronizer.
 * A lyric is active strictly during [line.startTime, line.endTime].
 * Smooth fade-in and fade-out are handled cleanly by Framer Motion AnimatePresence
 * with zero duplicate state, zero flicker, and zero reappearing glitches.
 */
export function synchronizeLyrics(
  lyrics: LyricLine[],
  currentTime: number,
  offsetSeconds = 0
): SyncedLyricState {
  if (!lyrics.length) {
    return {
      activeLine: null,
      activeLineIndex: -1,
      previousLine: null,
      nextLine: null,
      lineProgress: 0,
      activeWordIndex: -1,
      wordProgress: 0,
      isInstrumentalGap: true,
      showInstrumentalLabel: true,
    };
  }

  const t = currentTime + offsetSeconds;

  let activeLineIndex = -1;
  for (let i = 0; i < lyrics.length; i++) {
    const line = lyrics[i];
    if (t >= line.startTime && t <= line.endTime) {
      activeLineIndex = i;
      break;
    }
  }

  if (activeLineIndex === -1) {
    const nextIdx = lyrics.findIndex((l) => l.startTime > t);
    const prevIdx = nextIdx === -1 ? lyrics.length - 1 : nextIdx - 1;
    const prevLine = prevIdx >= 0 ? lyrics[prevIdx] : null;
    const nextLine = nextIdx >= 0 ? lyrics[nextIdx] : null;

    const isLongIntro =
      !prevLine && nextLine !== null && nextLine.startTime >= 4.5 && nextLine.startTime - t > 1.2;
    const isOutro = prevLine !== null && !nextLine && t - prevLine.endTime > 1.0;
    const isLongMidBreak =
      prevLine !== null &&
      nextLine !== null &&
      nextLine.startTime - prevLine.endTime >= LONG_INSTRUMENTAL_GAP_SEC &&
      t - prevLine.endTime > 1.0;

    return {
      activeLine: null,
      activeLineIndex: -1,
      previousLine: prevLine,
      nextLine,
      lineProgress: 0,
      activeWordIndex: -1,
      wordProgress: 0,
      isInstrumentalGap: true,
      showInstrumentalLabel: isLongIntro || isOutro || isLongMidBreak,
    };
  }

  const activeLine = lyrics[activeLineIndex];
  const lineSpan = Math.max(0.001, activeLine.endTime - activeLine.startTime);
  const lineProgress = Math.max(0, Math.min(1, (t - activeLine.startTime) / lineSpan));

  let activeWordIndex = 0;
  let wordProgress = 0;

  for (let w = 0; w < activeLine.words.length; w++) {
    const word: LyricWord = activeLine.words[w];
    if (t >= word.startTime && t <= word.endTime) {
      activeWordIndex = w;
      const wSpan = Math.max(0.001, word.endTime - word.startTime);
      wordProgress = Math.max(0, Math.min(1, (t - word.startTime) / wSpan));
      break;
    }
    if (t > word.endTime) {
      activeWordIndex = w;
      wordProgress = 1;
    }
  }

  return {
    activeLine,
    activeLineIndex,
    previousLine: activeLineIndex > 0 ? lyrics[activeLineIndex - 1] : null,
    nextLine: activeLineIndex < lyrics.length - 1 ? lyrics[activeLineIndex + 1] : null,
    lineProgress,
    activeWordIndex,
    wordProgress,
    isInstrumentalGap: false,
    showInstrumentalLabel: false,
  };
}
