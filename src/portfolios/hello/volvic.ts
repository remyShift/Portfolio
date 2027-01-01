import type { Drawing } from './line';
import { LIFT, readStrokes } from './strokes';

// His right side is at 0, and the ground too.
const BODY = [
  // His back, from the neck to the paws.
  '-2.5,1.01 -2.15,1.26 -1.56,1.31 -.94,1.09 -.61,.66 -.66,.23 -1.01,.1 -1.72,.1 -2.3,.1',
  // His tail, around him.
  '-.66,.23 -.35,.12 -.11,.31 -.12,.66 -.33,.8',
  // His head, with its two ears.
  '-2.38,.48 -2.57,.23 -2.93,.16 -3.28,.23 -3.45,.51 -3.43,.86 -3.4,1.22 -3.12,1.01 -2.73,1.01 -2.45,1.22 -2.39,.86 -2.38,.48',
].join(LIFT);

// As many strokes in both, for each to become the other.
const ASLEEP = [
  '-3.26,.64 -3.16,.56 -3.06,.64',
  '-2.76,.64 -2.66,.56 -2.56,.64',
  '-2.93,.45 -2.89,.45',
  // What a sleeper says.
  '-2.57,1.79 -2.3,1.79 -2.57,1.52 -2.3,1.52',
  '-2.07,2.22 -1.72,2.22 -2.07,1.86 -1.72,1.86',
].join(LIFT);
const AWAKE = [
  '-3.16,.56 -3.16,.62 -3.16,.7',
  '-2.66,.56 -2.66,.62 -2.66,.7',
  '-2.93,.45 -2.89,.45',
  '-2.43,1.52 -2.61,1.72 -2.53,1.84 -2.43,1.75 -2.34,1.84 -2.26,1.72 -2.43,1.52',
  '-1.89,1.86 -2.12,2.11 -2.01,2.28 -1.89,2.15 -1.76,2.28 -1.65,2.11 -1.89,1.86',
].join(LIFT);

/** Volvic, the cat of Rémy: curled up, or with his eyes open. */
export function drawVolvic({ isAwake }: { isAwake: boolean }): Drawing {
  return { strokes: readStrokes(BODY), details: readStrokes(isAwake ? AWAKE : ASLEEP) };
}
