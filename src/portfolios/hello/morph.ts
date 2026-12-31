import { partOf } from '@/scene/opening';
import type { Bead, Line } from './line';

const HALF = 0.5;
// A smoothstep: slow, fast, then slow again.
const EASE = 3;

/** The line on its way from a drawing to another, `progress` going from 0 to 1. */
export function lineBetween(from: Line, to: Line, progress: number): Line {
  return from.map((bead, index) => beadBetween(bead, to[index]!, partDone(progress, index / (from.length - 1))));
}

/** The beginning takes the first half of the way to arrive, the end takes the second. */
function partDone(progress: number, place: number): number {
  return ease(partOf(progress / HALF, { from: place, to: place + 1 }));
}

function ease(part: number): number {
  return part * part * (EASE - (EASE - 1) * part);
}

function beadBetween(from: Bead, to: Bead, part: number): Bead {
  const between = (one: number, other: number) => one * (1 - part) + other * part;
  return {
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    z: between(from.z, to.z),
    ink: between(from.ink, to.ink),
  };
}
