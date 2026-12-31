export interface Point {
  x: number;
  y: number;
}

/** What the pen draws without leaving the page. */
export type Stroke = readonly Point[];

export const LIFT = ' / ';

/** A drawing is written as its points, `x,y` with y going up. The pen leaves the page at each slash. */
export function readStrokes(drawing: string): Stroke[] {
  return drawing.split(LIFT).map((stroke) => stroke.split(' ').map(readPoint));
}

function readPoint(written: string): Point {
  const [x = 0, y = 0] = written.split(',').map(Number);
  return { x, y };
}
