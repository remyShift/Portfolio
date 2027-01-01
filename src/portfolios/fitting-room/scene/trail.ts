/** In pixels, from the top left of the screen. */
interface Point {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

/** What is kept of a square: its heat, then which way the pointer went, across and up. */
export const MARK = { size: 4, hottest: 255, still: 128, farthest: 127 };
/** How long a square stays lit, in seconds. */
const COOLING = 1.1;
/** How far from the pointer a square is lit, in squares. */
const REACH = 4;

/** The squares of the screen that the pointer has just crossed, from the bottom left, as a graphics card counts them. */
export function createTrail(cell: number) {
  let grid = { columns: 0, rows: 0, marks: new Uint8Array() };
  let bottom = 0;
  let last: Point | undefined;
  let secondsLit = 0;

  const light = ({ x, y }: Point, way: Way) => {
    const [column, row] = [x / cell, (bottom - y) / cell];
    for (let up = Math.floor(row - REACH); up <= row + REACH; up++)
      for (let across = Math.floor(column - REACH); across <= column + REACH; across++)
        warm(grid, { across, up }, { ...way, warmth: 1 - Math.hypot(across + HALF - column, up + HALF - row) / REACH });
  };

  return {
    grid: () => grid,
    /** Fits the screen. What was lit goes out when its size changes. */
    cover: ({ width, height }: Size) => {
      bottom = height;
      const [columns, rows] = [Math.ceil(width / cell), Math.ceil(height / cell)];
      if (columns !== grid.columns || rows !== grid.rows)
        grid = { columns, rows, marks: new Uint8Array(columns * rows * MARK.size) };
    },
    /** The pointer is there, and came straight from where it was. */
    touch: (point: Point) => {
      const way = wayFrom(last ?? point, point);
      for (const step of stepsBetween(last ?? point, point, cell)) light(step, way);
      last = point;
      secondsLit = COOLING;
    },
    /** The pointer has left the screen. */
    lift: () => {
      last = undefined;
    },
    cool: (elapsed: number) => {
      if (secondsLit <= 0) return;
      secondsLit -= elapsed;
      const lost = Math.ceil((elapsed / COOLING) * MARK.hottest);
      const { marks } = grid;
      for (let at = 0; at < marks.length; at += MARK.size) marks[at] = Math.max(0, (marks[at] ?? 0) - lost);
    },
    isLit: () => secondsLit > 0,
  };
}

const HALF = 0.5;

interface Grid {
  columns: number;
  rows: number;
  /** As many numbers for each square as `MARK` says, for the graphics card to read them as a picture. */
  marks: Uint8Array;
}

/** From -1 to 1 on each side, as a graphics card counts: up is over zero. */
interface Way {
  across: number;
  up: number;
}

function warm({ columns, rows, marks }: Grid, { across, up }: Way, mark: Way & { warmth: number }) {
  if (across < 0 || across >= columns || up < 0 || up >= rows) return;
  const at = (up * columns + across) * MARK.size;
  const heat = mark.warmth * MARK.hottest;
  if (heat <= (marks[at] ?? 0)) return;
  marks.set([heat, MARK.still + mark.across * MARK.farthest, MARK.still + mark.up * MARK.farthest], at);
}

function wayFrom(from: Point, to: Point): Way {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { across: (to.x - from.x) / length, up: (from.y - to.y) / length };
}

function stepsBetween(from: Point, to: Point, length: number): Point[] {
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / length));
  return Array.from({ length: steps }, (_, step) => {
    const way = (step + 1) / steps;
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way };
  });
}
