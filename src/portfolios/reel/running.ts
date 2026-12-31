import { approach } from '@/scene/approach';

/** The film on its way: where it is, in frames, and how fast it goes, from -1 to 1. */
export interface Running {
  place: number;
  speed: number;
}

interface Page {
  /** Where the page is, in frames. */
  target: number;
  prefersLessMotion: boolean;
}

// In frames a second, for the film to bend as much as it can.
const FASTEST = 9;

/** Where the film is `elapsed` seconds later: it follows the page, and bends all the more as it goes fast. */
export function runningAfter({ place, speed }: Running, elapsed: number, { target, prefersLessMotion }: Page): Running {
  if (prefersLessMotion) return { place: target, speed: 0 };
  const next = approach(place, target, elapsed);
  const pace = elapsed > 0 ? (next - place) / elapsed / FASTEST : 0;
  return { place: next, speed: approach(speed, Math.min(Math.max(pace, -1), 1), elapsed) };
}
