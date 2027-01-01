import type { Point, Stroke } from './strokes';

export interface Stairs {
  stroke: Stroke;
  /** The middle of each tread, from the lowest. */
  treads: Point[];
  /** Where nothing is drawn: at the top on the left, and at the bottom on the right. */
  corners: { over: Point; under: Point };
}

const TREAD = 0.82;
const RISER = 0.54;
// How far from a corner the line starts to turn.
const TURN = 0.13;
const HALF = 0.5;

/** One tread for each step of the career, around the middle of the drawing: the line is centred too. */
export function buildStairs(steps: number): Stairs {
  const left = -(TREAD * steps) * HALF;
  const bottom = -(RISER * (steps - 1)) * HALF;
  const treads = Array.from({ length: steps }, (_, step) => ({
    x: left + TREAD * (step + HALF),
    y: bottom + RISER * step,
  }));
  return {
    stroke: treads.flatMap((tread, step) => [...alongTread(tread), ...(step < steps - 1 ? upFrom(tread) : [])]),
    treads,
    corners: { over: { x: left, y: -bottom }, under: { x: -left, y: bottom } },
  };
}

function alongTread({ x, y }: Point): Point[] {
  const toTheTurn = TREAD * HALF - TURN;
  return [
    { x: x - toTheTurn, y },
    { x, y },
    { x: x + toTheTurn, y },
  ];
}

function upFrom({ x, y }: Point): Point[] {
  const edge = x + TREAD * HALF;
  return [TURN, RISER * HALF, RISER - TURN].map((up) => ({ x: edge, y: y + up }));
}
