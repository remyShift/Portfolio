/** In the units of the scene, which every length of the reel shares. */
export const FRAME_HEIGHT = 3.3;
/** Far more than real film, so that a career makes a roll. */
export const FILM_THICKNESS = 0.13;

/** Seen from the side: the strip goes up and down along y, and z comes towards the visitor. */
interface Point {
  y: number;
  z: number;
}

/** The film around one of the two reels. */
export interface Roll extends Point {
  radius: number;
  /** How far the reel has turned, as a rotation around x. */
  turn: number;
}

export interface Winding {
  lower: Roll;
  upper: Roll;
  /** Where a place of the strip is, counted in frames from the middle of the first one. */
  pointAt: (along: number) => Point;
}

/** Of a reel without any film. */
export const CORE_RADIUS = 0.42;
/** How far the strip stays flat above the middle of the screen, and below it. */
export const FLAT_REACH = 2.4;
const HALF_A_FRAME = 0.5;

const FULL_TURN = Math.PI + Math.PI;

/** The strip while a place of it is in view, between the reel below, which empties, and the reel above, which fills. */
export function windStrip(frameCount: number, place: number): Winding {
  const lengthAbove = (place + HALF_A_FRAME) * FRAME_HEIGHT;
  const lengthBelow = frameCount * FRAME_HEIGHT - lengthAbove;
  const lower = rollOf(lengthBelow - FLAT_REACH, -FLAT_REACH);
  const upper = rollOf(lengthAbove - FLAT_REACH, FLAT_REACH);
  return {
    lower,
    upper,
    pointAt: (along) => {
      const y = (place - along) * FRAME_HEIGHT;
      if (Math.abs(y) <= FLAT_REACH) return { y, z: 0 };
      return pointAround(y < 0 ? lower : upper, Math.abs(y) - FLAT_REACH);
    },
  };
}

/** The film touches its reel at the front, where it stops being flat. */
function rollOf(length: number, y: number): Roll {
  const radius = Math.sqrt(square(CORE_RADIUS) + spread(Math.max(length, 0)));
  return { radius, turn: -Math.sign(y) * angleDownTo(CORE_RADIUS, radius), y, z: -radius };
}

/** Seen from the side, the film covers its length times its thickness: what it adds to the square of a radius. */
function spread(length: number): number {
  return (length * FILM_THICKNESS) / Math.PI;
}

/** How far the film goes around its reel from its edge down to a radius: each turn is one thickness closer to the core. */
function angleDownTo(reached: number, radius: number): number {
  return ((radius - reached) / FILM_THICKNESS) * FULL_TURN;
}

/** Where the film is once wound this far from the edge of its reel. */
function pointAround({ radius, y, z }: Roll, length: number): Point {
  const reached = Math.sqrt(square(radius) - spread(length));
  const angle = angleDownTo(reached, radius);
  // Away from the middle of the screen, on both reels.
  return { y: y + Math.sign(y) * reached * Math.sin(angle), z: z + reached * Math.cos(angle) };
}

function square(length: number): number {
  return length * length;
}
