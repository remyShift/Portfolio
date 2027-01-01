/** In pixels, from the top left of the screen. */
interface Point {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

const HOTTEST = 255;
/** How long a square stays lit, in seconds. */
const COOLING = 0.9;
/** How far from the pointer a square is lit, in squares. */
const REACH = 2.4;

/** The squares of the screen that the pointer has just crossed, from the bottom left, as a graphics card counts them. */
export function createTrail(cell: number) {
  let grid = { columns: 0, rows: 0, heat: new Uint8Array() };
  let bottom = 0;
  let last: Point | undefined;

  const light = ({ x, y }: Point) => {
    const [column, row] = [x / cell, (bottom - y) / cell];
    for (let up = Math.floor(row - REACH); up <= row + REACH; up++)
      for (let across = Math.floor(column - REACH); across <= column + REACH; across++)
        warm(grid, { across, up }, 1 - Math.hypot(across + HALF - column, up + HALF - row) / REACH);
  };

  return {
    grid: () => grid,
    /** Fits the screen. What was lit goes out when its size changes. */
    cover: ({ width, height }: Size) => {
      bottom = height;
      const [columns, rows] = [Math.ceil(width / cell), Math.ceil(height / cell)];
      if (columns !== grid.columns || rows !== grid.rows)
        grid = { columns, rows, heat: new Uint8Array(columns * rows) };
    },
    /** The pointer is there, and came straight from where it was. */
    touch: (point: Point) => {
      for (const step of stepsBetween(last ?? point, point, cell)) light(step);
      last = point;
    },
    /** The pointer has left the screen. */
    lift: () => {
      last = undefined;
    },
    cool: (elapsed: number) => {
      const lost = Math.ceil((elapsed / COOLING) * HOTTEST);
      for (const [index, heat] of grid.heat.entries()) grid.heat[index] = Math.max(0, heat - lost);
    },
  };
}

const HALF = 0.5;

interface Grid {
  columns: number;
  rows: number;
  heat: Uint8Array;
}

function warm({ columns, rows, heat }: Grid, { across, up }: { across: number; up: number }, warmth: number) {
  if (across < 0 || across >= columns || up < 0 || up >= rows) return;
  const index = up * columns + across;
  heat.set([Math.max(heat[index] ?? 0, warmth * HOTTEST)], index);
}

function stepsBetween(from: Point, to: Point, length: number): Point[] {
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / length));
  return Array.from({ length: steps }, (_, step) => {
    const way = (step + 1) / steps;
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way };
  });
}
