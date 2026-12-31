import type { Line } from './line';

/** A word crosses the screen. A drawing stands beside what is told of it. */
export type Kind = 'word' | 'drawing';

/** What the visitor sees at the distance of the line, in the units of the scene. */
export interface Screen {
  width: number;
  height: number;
}

/** The room that the line has, as parts of the screen, and the middle of that room from the middle of the screen. */
interface Room {
  width: number;
  height: number;
  x: number;
  y: number;
}

const ROOMS: Record<'upright' | 'lying', Record<Kind, Room>> = {
  upright: {
    word: { width: 0.88, height: 0.3, x: 0, y: 0.16 },
    drawing: { width: 0.62, height: 0.27, x: 0, y: 0.24 },
  },
  lying: {
    word: { width: 0.62, height: 0.46, x: 0, y: 0.12 },
    drawing: { width: 0.36, height: 0.5, x: -0.245, y: 0 },
  },
};
// Narrower than this, the screen is a phone held upright. The style sheet says the same.
const UPRIGHT = 0.85;

/** The line at its place on the screen, as large as its room allows. Its thickness is in its ink, which grows with it. */
export function settle(line: Line, kind: Kind, screen: Screen): Line {
  const room = ROOMS[screen.width / screen.height < UPRIGHT ? 'upright' : 'lying'][kind];
  const scale = Math.min(
    (screen.width * room.width) / sizeOf(line.map(({ x }) => x)),
    (screen.height * room.height) / sizeOf(line.map(({ y }) => y)),
  );
  return line.map(({ x, y, z, ink }) => ({
    x: x * scale + room.x * screen.width,
    y: y * scale + room.y * screen.height,
    z: z * scale,
    ink: ink * scale,
  }));
}

function sizeOf(places: number[]): number {
  return Math.max(...places) - Math.min(...places);
}
