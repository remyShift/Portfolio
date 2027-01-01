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
/** The ink of a detail: a line this much thinner than the one that draws the rest. */
export const FINE = 0.5;
const HALFWAY = 0.5;

/** A thing to draw, as its strokes. */
export interface Drawing {
  strokes: readonly Stroke[];
  /** Drawn after the rest, with a finer line. */
  details: readonly Stroke[];
}

/** One line for all the strokes, then for the details, which are finer. */
export function traceLine(strokes: readonly Stroke[], details: readonly Stroke[] = []): Line {
  return traceAs({ strokes, details }, { strokes, details });
}

/** `model` has as many strokes, and each one has as many beads here as there: one turns into the other in its place. */
export function traceAs(model: Drawing, { strokes, details }: Drawing): Line {
  const beadsOf = shareBeads([...model.strokes, ...model.details].map(curveThrough));
  const line = [...strokes, ...details]
    .map(curveThrough)
    .map((curve, index) =>
      inkIn(soften(spreadAlong(curve, beadsOf[index]!)), { ink: index < strokes.length ? 1 : FINE }),
    )
    .reduce(joinInTheAir, []);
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

function inkIn(stroke: Curve, { ink }: Pick<Bead, 'ink'>): Line {
  return stroke.map((point) => ({ ...point, z: 0, ink }));
}

function joinInTheAir(line: Line, stroke: Line): Line {
  const from = line.at(-1);
  const to = stroke[0];
  if (!from || !to) return stroke;
  const air = Array.from({ length: BEADS_IN_THE_AIR }, (_, index) => ({
    ...pointBetween(from, to, index / (BEADS_IN_THE_AIR - 1)),
    z: 0,
    ink: 0,
  }));
  return [...line, ...air, ...stroke];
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
