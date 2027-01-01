import type { ProjectId } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createStopLine } from '@/scene/stopLine';

type Row = `row-${number}`;

/** Where the page stops a moment: one project in the jacket, one row of patches on the jeans. */
export type Stop = 'collar' | ProjectId | Row | 'shoes';

export type Garment = 'collar' | 'jacket' | 'jeans' | 'shoes';

const PATCHES_IN_A_ROW = 2;

export type Descent = ReturnType<typeof createDescent>;

/** The way down the giant, from his collar to his shoes, which gets longer with the steps of the career. */
export function createDescent(steps: readonly string[]) {
  const rows = new Map<Stop, readonly string[]>(rowsOf(steps).map((patches, row) => [`row-${row + 1}`, patches]));
  const stops: [Stop, ...Stop[]] = ['collar', ...PROJECTS_FROM_THE_LATEST, ...rows.keys(), 'shoes'];
  const line = createStopLine<Stop>(stops);
  const garmentOf = (stop: Stop): Garment => {
    if (stop === 'collar' || stop === 'shoes') return stop;
    return rows.has(stop) ? 'jeans' : 'jacket';
  };
  return {
    stops,
    line,
    /** At a place of the way, counted in stops. */
    garmentAt: (place: number) => garmentOf(line.closestTo(place)),
    /** The steps of the career in view at a stop. */
    patchesAt: (stop: Stop) => rows.get(stop) ?? [],
    /** Where a step of the career is in view. */
    stopOf: (step: string): Stop => [...rows].find(([, patches]) => patches.includes(step))?.[0] ?? 'collar',
  };
}

function rowsOf(steps: readonly string[]): string[][] {
  return Array.from({ length: Math.ceil(steps.length / PATCHES_IN_A_ROW) }, (_, row) =>
    steps.slice(row * PATCHES_IN_A_ROW, (row + 1) * PATCHES_IN_A_ROW),
  );
}
