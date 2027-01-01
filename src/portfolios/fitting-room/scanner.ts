import { partOf } from '@/scene/opening';
import { type Stop, STOPS } from './stops';

/** The line of the scanner goes down the avatar: over it the next outfit, under it the one still worn. */
export type Scan =
  | { phase: 'off'; worn: Stop }
  /** `progress` goes from 0, over the head, to 1, under the feet. */
  | { phase: 'scanning'; worn: Stop; next: Stop; progress: number };

/** The part of the way from a stop to the next where the outfit changes. Around it, the outfit can be looked at. */
const SCANNING = { from: 0.25, to: 0.75 };

const [FIRST_STOP] = STOPS;

/** What the scanner does at a place of the visit, counted in stops. */
export function scanAt(place: number): Scan {
  const reached = Math.max(place, 0);
  const passed = Math.floor(reached);
  const [worn = STOPS.at(-1) ?? FIRST_STOP, next] = STOPS.slice(passed);
  const progress = partOf(reached - passed, SCANNING);
  if (!next || progress <= 0) return { phase: 'off', worn };
  if (progress >= 1) return { phase: 'off', worn: next };
  return { phase: 'scanning', worn, next, progress };
}

interface Rack {
  /** Whether the outfit of a stop can be worn: each comes in a file of its own. */
  isHere: (stop: Stop) => boolean;
  /** The stop whose outfit the avatar had last. */
  dressedFor: Stop;
}

/** What the scanner can do with the outfits that are there: the avatar keeps the one it has until the next comes. */
export function scanWith(scan: Scan, { isHere, dressedFor }: Rack): Scan {
  const worn = isHere(scan.worn) ? scan.worn : dressedFor;
  if (scan.phase === 'off' || !isHere(scan.next) || worn === scan.next) return { phase: 'off', worn };
  return { ...scan, worn };
}
