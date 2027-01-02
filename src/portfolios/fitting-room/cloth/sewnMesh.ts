import { AXES, distanceBetween, type Place, placeIn } from './places';

/** As a model gives it: three numbers for each point, three points for each triangle. */
export interface Mesh {
  points: ArrayLike<number>;
  triangles: ArrayLike<number>;
}

// Finer than what a model keeps of a place.
const SAME_PLACE = 1e4;
const CORNERS = 3;
/** Closer than this, a piece lies on the garment. */
const LIES_ON = 0.09;

const NEXT = [-1, 0, 1];
const BOXES_AROUND = NEXT.flatMap((left) => NEXT.flatMap((up) => NEXT.map((front) => [left, up, front] as const)));

/** For each point, those that the cloth links to it, and how far each is. */
type Around = Map<number, number>[];

/**
 * The cloth of a garment, which can be walked along. A model cuts it where its picture is cut: here it is sewn back. What
 * lies on it, such as a pocket, is sewn to it too.
 */
export function sewMesh({ points, triangles }: Mesh) {
  const { sewnFrom, places } = weld(points);
  const at = (point: number) => places[point] ?? ([0, 0, 0] as const);
  const distance = (one: number, other: number) => distanceBetween(at(one), at(other));
  const around: Around = places.map(() => new Map());
  const join = (one: number, other: number) => {
    around[one]?.set(other, distance(one, other));
    around[other]?.set(one, distance(one, other));
  };
  for (let corner = 0; corner < triangles.length; corner++) {
    const next = corner - (corner % CORNERS) + ((corner + 1) % CORNERS);
    join(sewnFrom[triangles[corner] ?? 0] ?? 0, sewnFrom[triangles[next] ?? 0] ?? 0);
  }

  const [garment = [], ...others] = piecesOf(around).toSorted((one, other) => other.length - one.length);
  const closestTo = nextTo(garment, at);
  for (const piece of others) {
    const under = piece.map((point) => closestTo(at(point)));
    if (under.every((found) => found !== undefined)) piece.forEach((point, rank) => join(point, under[rank] ?? 0));
  }

  return {
    /** For each point of the model, that of the sewn cloth. */
    sewnFrom,
    at,
    distance,
    /** The garment first, then what lies on it. */
    inOrder: [...garment, ...others.flat()],
    walkFrom: (start: number, farthest: number) => walk(around, start, farthest),
  };
}

/** What can be reached along the cloth without going too far, and how far each is. */
function walk(around: Around, start: number, farthest: number) {
  const along = new Map([[start, 0]]);
  const reach = (point: number, far: number) => {
    if (far > farthest || far >= (along.get(point) ?? Infinity)) return;
    // Why deleted first: it is walked from again, now that there is a shorter way to it.
    along.delete(point);
    along.set(point, far);
  };
  for (const [point, far] of along) around[point]?.forEach((length, next) => reach(next, far + length));
  return along;
}

function weld(points: ArrayLike<number>) {
  const known = new Map<string, number>();
  const places: Place[] = [];
  const sewnFrom = Uint32Array.from({ length: points.length / AXES }, (_, point) => {
    const place = placeIn(points, point);
    const name = place.map((each) => Math.round(each * SAME_PLACE)).join();
    const sewn = known.get(name) ?? places.push(place) - 1;
    known.set(name, sewn);
    return sewn;
  });
  return { sewnFrom, places };
}

function piecesOf(around: Around) {
  const seen = new Set<number>();
  const pieces: number[][] = [];
  around.forEach((_, start) => {
    if (seen.has(start)) return;
    const piece = new Set([start]);
    for (const point of piece) around[point]?.forEach((_length, next) => piece.add(next));
    for (const point of piece) seen.add(point);
    pieces.push([...piece]);
  });
  return pieces;
}

/** Finds which of some points is the closest to a place, when it is near enough to lie on it. */
function nextTo(points: number[], at: (point: number) => Place) {
  const boxOf = (place: Place) => place.map((each) => Math.floor(each / LIES_ON));
  const boxes = Map.groupBy(points, (point) => boxOf(at(point)).join());
  return (place: Place) => {
    const [left = 0, up = 0, front = 0] = boxOf(place);
    let [closest, away]: [number | undefined, number] = [undefined, LIES_ON];
    const around = BOXES_AROUND.flatMap(
      ([aside, over, ahead]) => boxes.get([left + aside, up + over, front + ahead].join()) ?? [],
    );
    for (const point of around) {
      const far = distanceBetween(place, at(point));
      if (far < away) [closest, away] = [point, far];
    }
    return closest;
  };
}
