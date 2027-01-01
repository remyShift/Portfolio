import { distanceBetween } from './curve';
import type { Bead, Line } from './line';

/** Of the tube that the line becomes once inflated, from side to side, in the units of a drawing. */
export const THICKNESS = 0.27;

/** Two beads that would be inside one another, and by how much the second has to stand in front of the first. */
interface Crossing {
  under: number;
  over: number;
  gap: number;
}

// An inflated tube gives way a little where another one rests on it.
const FIRMNESS = 0.9;
const ROUNDS = 60;
// In a round, the part of the way that each of the two does. More, and the line shakes instead of settling.
const EAGERNESS = 0.12;

// Closer than this along the line, two beads are the same piece of tube, however much it bends.
const SAME_BEND = 0.81;
const HALF = 0.5;
const TOUCHING = 1e-6;

/** The line passes in front of what it drew before, instead of going through it. */
export function raiseCrossings(line: Line): Line {
  const crossings = crossingsOf(line);
  let heights = line.map(({ z }) => z);
  for (let round = 0; round < ROUNDS; round += 1) {
    heights = relax(line, relax(line, pushApart(heights, crossings)));
  }
  return line.map((bead, index) => ({ ...bead, z: heights[index]! }));
}

function crossingsOf(line: Line): Crossing[] {
  const places = placesAlong(line);
  return line.flatMap((bead, under) =>
    line.slice(under + 1).flatMap((other, index) => {
      const over = under + 1 + index;
      const distance = distanceBetween(bead, other);
      const touching = THICKNESS * (bead.ink + other.ink) * HALF;
      if (distance >= touching || bead.ink === 0 || other.ink === 0) return [];
      if (wayBetween(places[under]!, places[over]!) < SAME_BEND) return [];
      return { under, over, gap: gapAt(distance, touching) };
    }),
  );
}

/** Between the middles of two tubes, one in front of the other, seen this far apart from the front. Side by side, they touch at `touching`. */
function gapAt(distance: number, touching: number): number {
  return Math.sqrt(touching * touching - distance * distance) * FIRMNESS;
}

interface Place {
  /** How far the bead is from the start, along the line. */
  way: number;
  /** When the stroke of the bead is one: where it starts, and how long it is. */
  ring: { start: number; length: number } | undefined;
}

function placesAlong(line: Line): Place[] {
  let way = 0;
  const ways = line.map((bead, index) => {
    way += distanceBetween(line[index - 1] ?? bead, bead);
    return way;
  });
  return line.map((_, index) => {
    const first = line.findLastIndex(({ ink }, at) => at < index && ink === 0) + 1;
    const next = line.findIndex(({ ink }, at) => at > index && ink === 0);
    const last = (next < 0 ? line.length : next) - 1;
    const isRing = distanceBetween(line[first]!, line[last]!) < TOUCHING;
    return { way: ways[index]!, ring: isRing ? { start: first, length: ways[last]! - ways[first]! } : undefined };
  });
}

/** The short way round, between two beads of the same ring. */
function wayBetween(one: Place, other: Place): number {
  const way = other.way - one.way;
  const { ring } = one;
  return ring && ring.start === other.ring?.start ? Math.min(way, Math.abs(ring.length - way)) : way;
}

function pushApart(heights: readonly number[], crossings: readonly Crossing[]): number[] {
  const pushed = [...heights];
  for (const { under, over, gap } of crossings) {
    const push = Math.max(gap - (pushed[over]! - pushed[under]!), 0) * EAGERNESS;
    pushed[under]! -= push;
    pushed[over]! += push;
  }
  return pushed;
}

/** A tube does not bend sharply: each bead goes towards its neighbours. */
function relax(line: Line, heights: readonly number[]): number[] {
  const isHeld = ({ ink }: Bead) => ink > 0;
  return heights.map((height, index) => {
    const neighbours = [line[index - 1], line[index], line[index + 1]];
    if (!neighbours.every((bead) => bead && isHeld(bead))) return height;
    const between = (heights[index - 1]! + heights[index + 1]!) * HALF;
    return (height + between) * HALF;
  });
}
