import type { Point, Stroke } from './strokes';

export type Curve = readonly Point[];

export function lengthOf(curve: Curve): number {
  return curve.slice(1).reduce((length, point, index) => length + distanceBetween(curve[index]!, point), 0);
}

export function distanceBetween(one: Point, other: Point): number {
  return Math.hypot(other.x - one.x, other.y - one.y);
}

export function pointBetween(one: Point, other: Point, part: number): Point {
  return { x: one.x + (other.x - one.x) * part, y: one.y + (other.y - one.y) * part };
}

/** As many points as asked, at the same distance from one another along the curve. */
export function spreadAlong(curve: Curve, count: number): Curve {
  const gap = lengthOf(curve) / (count - 1);
  const lastLeg = curve.length - 1;
  let passed = 0;
  let leg = 0;
  return Array.from({ length: count }, (_, index) => {
    while (leg + 1 < lastLeg && passed + legLength(curve, leg) < gap * index) {
      passed += legLength(curve, leg);
      leg += 1;
    }
    return pointBetween(curve[leg]!, curve[leg + 1]!, (gap * index - passed) / legLength(curve, leg));
  });
}

function legLength(curve: Curve, leg: number): number {
  return distanceBetween(curve[leg]!, curve[leg + 1]!);
}

const HALFWAY = 0.5;
const AS_FAR_AGAIN = 2;
const STEPS_BETWEEN_TWO_POINTS = 16;
const TOUCHING = 1e-6;

/** Goes through every point of the stroke without a corner: a centripetal Catmull-Rom curve, which makes no loop. */
export function curveThrough(stroke: Stroke): Curve {
  const legs = stroke.slice(1).map((_, leg) => curveOfLeg(stroke, leg));
  return [...legs.flat(), stroke.at(-1)!];
}

function curveOfLeg(stroke: Stroke, leg: number): Curve {
  const from = stroke[leg]!;
  const next = leg + 1;
  const to = stroke[next]!;
  const before = stroke[leg - 1] ?? beforeTheStart(stroke) ?? pointBetween(to, from, AS_FAR_AGAIN);
  const after = stroke[next + 1] ?? afterTheEnd(stroke) ?? pointBetween(from, to, AS_FAR_AGAIN);
  const start = paceBetween(before, from);
  const end = start + paceBetween(from, to);
  const last = end + paceBetween(to, after);
  return Array.from({ length: STEPS_BETWEEN_TWO_POINTS }, (_, step) => {
    const now = start + ((end - start) * step) / STEPS_BETWEEN_TWO_POINTS;
    const come = pointBetween(before, from, now / start);
    const cross = pointBetween(from, to, (now - start) / (end - start));
    const leave = pointBetween(to, after, (now - end) / (last - end));
    const arriving = pointBetween(come, cross, now / end);
    const leaving = pointBetween(cross, leave, (now - start) / (last - start));
    return pointBetween(arriving, leaving, (now - start) / (end - start));
  });
}

/** In a ring, the last point is the first one again. */
function isRing(curve: Curve): boolean {
  return distanceBetween(curve[0]!, curve.at(-1)!) < TOUCHING;
}

function beforeTheStart(curve: Curve): Point | undefined {
  return isRing(curve) ? curve.slice(0, -1).at(-1) : undefined;
}

function afterTheEnd(curve: Curve): Point | undefined {
  return isRing(curve) ? curve[1] : undefined;
}

function paceBetween(one: Point, other: Point): number {
  return Math.sqrt(distanceBetween(one, other));
}

// How far a bump is felt, squared: as wide as the tube is thick.
const SOFTNESS = 0.0045;

/** Takes the bumps out of points spread along a curve. The two ends stay where they are, unless they meet. */
export function soften(curve: Curve): Curve {
  const gap = distanceBetween(curve[0]!, curve[1]!);
  const rounds = Math.max(1, Math.round(SOFTNESS / (gap * gap)));
  let softened = curve;
  for (let round = 0; round < rounds; round += 1) softened = softened.map(betweenNeighbours);
  return softened;
}

function betweenNeighbours(point: Point, index: number, curve: Curve): Point {
  const before = curve[index - 1] ?? beforeTheStart(curve);
  const after = curve[index + 1] ?? afterTheEnd(curve);
  return before && after ? pointBetween(point, pointBetween(before, after, HALFWAY), HALFWAY) : point;
}
