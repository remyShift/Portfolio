import { partOf } from '@/scene/opening';
import type { Line } from './line';

export interface Writing {
  /** Which word, in the order they are written. */
  word: number;
  /** How far the pen has gone, from 0 to 1. */
  written: number;
  /** How far the word is erased, from 0 to 1. */
  erased: number;
}

// Seconds.
export const WRITING = 2.1;
const READING = 1.3;
const ERASING = 1.1;
const EMPTY_PAGE = 0.25;
const ONE_WORD = WRITING + READING + ERASING + EMPTY_PAGE;

const WHOLE: Writing = { word: 0, written: 1, erased: 0 };

/** Where the writing is after `seconds`, in a round of as many words. */
export function writingAfter(
  seconds: number,
  words: number,
  { prefersLessMotion }: { prefersLessMotion: boolean },
): Writing {
  if (prefersLessMotion) return WHOLE;
  const elapsed = seconds % ONE_WORD;
  return {
    word: Math.floor(seconds / ONE_WORD) % words,
    written: partOf(elapsed, { from: 0, to: WRITING }),
    erased: partOf(elapsed, { from: WRITING + READING, to: WRITING + READING + ERASING }),
  };
}

// The part of the line behind the pen that is still filling with air.
const SWELLING = 0.16;

/** The line as the pen leaves it: the air comes in behind the pen. */
export function inflate(line: Line, { written, erased }: Writing): Line {
  const pen = written * (1 + SWELLING);
  const eraser = erased * (1 + SWELLING);
  return line.map((bead, index) => {
    const place = index / (line.length - 1);
    const behindThePen = roundOff(partOf(pen - place, { from: 0, to: SWELLING }));
    const aheadOfTheEraser = roundOff(partOf(place + SWELLING - eraser, { from: 0, to: SWELLING }));
    return { ...bead, ink: bead.ink * behindThePen * aheadOfTheEraser };
  });
}

/** A round end, from nothing to the full thickness. */
function roundOff(part: number): number {
  return Math.sin(Math.acos(1 - part));
}
