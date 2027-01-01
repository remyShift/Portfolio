import { MathUtils } from 'three';

/** Where he stands and what he wears, as `models/giant/body.py` made him. In units of the scene: he is 9.7 high. */
export const FLOOR = -7.35;
export const WAIST = -1.95;
export const HEM = -2.2;
export const COLLAR = 2.28;

const FIRST_ROW = 0.19;
const LAST_ROW = 0.685;
/** What the embroidery of the jeans leaves free between its flowers. */
const BETWEEN_ROWS = 0.165;

/** How high a row of patches is. Past four rows, they get closer to each other rather than under the shoes. */
export function rowAt(row: number, count: number): number {
  const step = Math.min(BETWEEN_ROWS, (LAST_ROW - FIRST_ROW) / Math.max(count - 1, 1));
  return WAIST - (FIRST_ROW + row * step) * (WAIST - FLOOR);
}

/** How far the chest comes forward along the zip. The shader of the panels says the same. */
export function chestAt(height: number): number {
  const neck = MathUtils.smoothstep(height, 0.92, 1.74);
  const hem = 1 - MathUtils.smoothstep(height, HEM, -1.8);
  return MathUtils.lerp(0.98, 0.64, neck) - 0.1 * hem;
}
