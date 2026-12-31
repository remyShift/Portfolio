/** From the middle of the top of the screen, down, in parts of its longest side. */
export interface Point {
  x: number;
  y: number;
}

/** The outline of each side of the rope. */
interface Cut {
  left: Point[];
  right: Point[];
}

// Farther than any corner of the screen.
const FAR = 2;

/** What each side of the rope covers when it hangs at this angle, clockwise from straight down. */
export function cutAt(angle: number): Cut {
  const top = { x: 0, y: 0 };
  const end = { x: -FAR * Math.sin(angle), y: FAR * Math.cos(angle) };
  const below = { x: end.x, y: FAR };
  return {
    left: [top, end, below, { x: -FAR, y: FAR }, { x: -FAR, y: 0 }],
    right: [top, end, below, { x: FAR, y: FAR }, { x: FAR, y: 0 }],
  };
}
