/** Which step of a list is read, from 0, once this part of the list has passed. A longer step is read for longer. */
export function stepRead(passed: number, heights: readonly number[]): number {
  let left = passed * heights.reduce((sum, height) => sum + height, 0);
  const step = heights.findIndex((height) => (left -= height) < 0);
  return step < 0 ? heights.length - 1 : step;
}
