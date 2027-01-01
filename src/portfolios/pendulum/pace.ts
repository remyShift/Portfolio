/** How the rope swings when nothing disturbs it. */
export interface Pace {
  /** In radians, on either side. */
  reach: number;
  /** Over the length of the rope: the lower, the longer a phrase stays uncovered. */
  gravity: number;
}

export interface Screen {
  width: number;
  height: number;
}

/** As far as the rope has to rise on any screen for its phrases to come out whole. */
const WIDEST_REACH = 1.25;
// On a phone held upright, where the phrases are narrow. The tile goes out by the side for an instant.
const NARROWEST_REACH = 0.85;
const GRAVITY = { upright: 6.2, wide: 4.2 };
// The length of the rope in parts of the screen, as `reach` in `pendulum.css`, and half of its tile, in pixels.
const ROPE = { ofHeight: 0.68, ofWidth: 0.88 };
const HALF_A_TILE = 52;
const HALF = 0.5;

/** The wider the screen, the more its phrases need the rope to rise, and the more room the tile has to do it. */
export function paceOn({ width, height }: Screen): Pace {
  // Why at least 1: a hidden window has no size, and an angle that is not a number would stop the rope for good.
  const rope = Math.max(Math.min(height * ROPE.ofHeight, width * ROPE.ofWidth), 1);
  const untilTheEdge = Math.asin(Math.min(Math.max(width * HALF - HALF_A_TILE, 0) / rope, 1));
  return {
    reach: Math.min(Math.max(untilTheEdge, NARROWEST_REACH), WIDEST_REACH),
    gravity: width > height ? GRAVITY.wide : GRAVITY.upright,
  };
}
