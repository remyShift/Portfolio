import { AXES } from './places';

interface Sheet {
  wide: number;
  high: number;
  step: number;
  /** Where its left side is. */
  at?: number;
  inFront?: number;
}

/** For the tests: a flat piece of cloth that hangs from its top, seen from the front. */
export function createSheet({ wide, high, step, at = 0, inFront = 0 }: Sheet) {
  const columns = Math.round(wide / step) + 1;
  const rows = Math.round(high / step) + 1;
  const points = Float32Array.from({ length: AXES * columns * rows }, (_, index) => {
    const point = Math.floor(index / AXES);
    return [at + (point % columns) * step, -Math.floor(point / columns) * step, inFront][index % AXES] ?? 0;
  });
  const triangles = Array.from({ length: columns * rows }, (_, point) => point)
    .filter((point) => point % columns < columns - 1 && point < columns * (rows - 1))
    .flatMap((point) => [point, point + columns, point + 1, point + 1, point + columns, point + columns + 1]);
  return { points, triangles };
}
