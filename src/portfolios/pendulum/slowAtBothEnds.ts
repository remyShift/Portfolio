const HALF = 0.5;

/** How far a move is, from 0 to 1, when it starts and stops gently. */
export function slowAtBothEnds(part: number): number {
  return HALF * (1 - Math.cos(Math.PI * part));
}
