import { raiseCrossings } from './crossings';
import { type Curve, curveThrough, lengthOf, pointBetween, soften, spreadAlong } from './curve';
import type { Point, Stroke } from './strokes';

/** One of the points that carry the line. */
export interface Bead extends Point {
  /** Towards the visitor. */
  z: number;
  /** From 0, where the pen is in the air, to 1. */
  ink: number;
}
export type Line = readonly Bead[];

export const BEADS = 420;
// The first and the last stand on the ends of the strokes, or the line would thin out towards the air.
const BEADS_IN_THE_AIR = 4;
const BEADS_OF_A_DOT = 5;
const HALFWAY = 0.5;

export function traceLine(strokes: readonly Stroke[]): Line {
  const curves = strokes.map(curveThrough);
  const beadsOf = shareBeads(curves);
  const line = curves.map((curve, index) => soften(spreadAlong(curve, beadsOf[index]!))).reduce(joinInTheAir, []);
  return raiseCrossings(centre(line));
}

/** To each stroke the beads that its length asks for. The longest one takes what is left. */
function shareBeads(curves: readonly Curve[]): number[] {
  const lengths = curves.map(lengthOf);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const onThePage = BEADS - BEADS_IN_THE_AIR * (curves.length - 1);
  const shares = lengths.map((length) => Math.max(BEADS_OF_A_DOT, Math.round((onThePage * length) / total)));
  const left = onThePage - shares.reduce((sum, share) => sum + share, 0);
  const longest = lengths.indexOf(Math.max(...lengths));
  return shares.map((share, index) => (index === longest ? share + left : share));
}

function joinInTheAir(line: Line, stroke: Curve): Line {
  const drawn = stroke.map((point) => ({ ...point, z: 0, ink: 1 }));
  const from = line.at(-1);
  const to = stroke[0];
  if (!from || !to) return drawn;
  const air = Array.from({ length: BEADS_IN_THE_AIR }, (_, index) => ({
    ...pointBetween(from, to, index / (BEADS_IN_THE_AIR - 1)),
    z: 0,
    ink: 0,
  }));
  return [...line, ...air, ...drawn];
}

function centre(line: Line): Line {
  const x = middleOf(line.map((bead) => bead.x));
  const y = middleOf(line.map((bead) => bead.y));
  return line.map((bead) => ({ ...bead, x: bead.x - x, y: bead.y - y }));
}

function middleOf(values: number[]): number {
  const smallest = Math.min(...values);
  return smallest + (Math.max(...values) - smallest) * HALFWAY;
}
