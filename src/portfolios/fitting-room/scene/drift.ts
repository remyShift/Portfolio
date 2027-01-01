import type { Moment } from '../tour';

/** How the whole avatar is turned, in radians. */
export interface Drift {
  /** To its left. */
  lean: number;
  /** Around itself. */
  turn: number;
  /** Forwards. */
  tip: number;
}

interface Sway {
  /** Around what it sways. */
  from: number;
  reach: number;
  /** In radians by second. None is a multiple of another, so that the avatar never repeats itself. */
  pace: number;
  /** How much further it goes without gravity. */
  astray: number;
}

const SWAYS: Record<keyof Drift, Sway> = {
  lean: { from: 0.04, reach: 0.04, pace: 0.41, astray: 0.85 },
  turn: { from: -0.1, reach: 0.2, pace: 0.35, astray: 0.6 },
  tip: { from: 0, reach: 0.03, pace: 0.37, astray: 0.7 },
};
// In seconds. The avatar has already lost its balance when it starts, so that it shows on a still image too.
const ALREADY_ADRIFT = 5;
/** How far it turns to what the visitor points at. */
const ATTENTION = { turn: 0.38, tip: -0.14 };

/** How the avatar floats. Its arms and its legs never move: its clothes fell once, in its only pose. */
export function driftAt({ floating, adrift, gaze }: Moment): Drift {
  const swayed = ({ from, reach, pace, astray }: Sway) =>
    from + reach * Math.sin(pace * floating) + adrift * astray * Math.sin(pace * (floating + ALREADY_ADRIFT));
  return {
    lean: swayed(SWAYS.lean),
    turn: swayed(SWAYS.turn) + ATTENTION.turn * gaze.x,
    tip: swayed(SWAYS.tip) + ATTENTION.tip * gaze.y,
  };
}
