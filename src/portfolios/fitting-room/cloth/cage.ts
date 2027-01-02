import { type Mesh, sewMesh } from './sewnMesh';

/** Two points of the cage that hold each other through the cloth. */
export interface Link {
  from: number;
  to: number;
  length: number;
  /** Whether they are next to each other. The others keep the cloth from folding like paper. */
  isNear: boolean;
}

export interface Cage {
  /** Three numbers for each. */
  points: Float32Array;
  /** The point of the garment that each of them is on. */
  isOn: Uint32Array;
  links: Link[];
  /** For each point of the garment, the points of the cage that carry it, and the share of each. */
  holders: Uint16Array;
  shares: Float32Array;
}

export const HOLDERS = 4;
/** How far a point of the cage reaches, in spacings: each point of the cloth has some around it. */
const REACH = 2;
const NEAR = 1.5;
/** A closer point carries the cloth much more than a further one. */
const CLOSER_IS_STRONGER = 2;

/** What a point of the cage finds as it follows the cloth: another point, and how far it is along the way. */
interface Reached {
  seed: number;
  along: number;
}

/**
 * A few points spread over a garment, as far from each other as asked, that move for it. A phone has time for hundreds
 * of them, not for thousands.
 */
export function weaveCage(garment: Mesh, spacing: number): Cage {
  const sewn = sewMesh(garment);
  const { seeds, reached } = spreadSeeds(sewn, spacing);
  const points = Float32Array.from(seeds.flatMap((seed) => sewn.at(seed)));
  const links = seeds.flatMap((seed, to) =>
    (reached[seed] ?? [])
      .filter(({ seed: from }) => from < to)
      .map(({ seed: from, along }) => ({
        from,
        to,
        length: sewn.distance(seeds[from] ?? 0, seed),
        isNear: along <= NEAR * spacing,
      })),
  );
  const isOn = Uint32Array.from(seeds, (seed) => sewn.sewnFrom.indexOf(seed));
  return { points, isOn, links, ...carryEach(sewn.sewnFrom, reached, REACH * spacing) };
}

function spreadSeeds(sewn: ReturnType<typeof sewMesh>, spacing: number) {
  const seeds: number[] = [];
  const reached: Reached[][] = sewn.inOrder.map(() => []);
  const isCovered = (point: number) => reached[point]?.some(({ along }) => along <= spacing);
  for (const point of sewn.inOrder) {
    if (isCovered(point)) continue;
    const seed = seeds.push(point) - 1;
    for (const [other, along] of sewn.walkFrom(point, REACH * spacing)) reached[other]?.push({ seed, along });
  }
  return { seeds, reached };
}

function carryEach(sewnFrom: Uint32Array, reached: Reached[][], reach: number) {
  const holders = new Uint16Array(HOLDERS * sewnFrom.length);
  const shares = new Float32Array(HOLDERS * sewnFrom.length);
  sewnFrom.forEach((sewn, point) => {
    const closest = (reached[sewn] ?? []).toSorted((one, other) => one.along - other.along).slice(0, HOLDERS);
    const pulls = closest.map(({ along }) => (1 - along / reach) ** CLOSER_IS_STRONGER);
    const all = pulls.reduce((sum, pull) => sum + pull, 0);
    closest.forEach(({ seed }, rank) => {
      holders[HOLDERS * point + rank] = seed;
      shares[HOLDERS * point + rank] = (pulls[rank] ?? 0) / all;
    });
  });
  return { holders, shares };
}
