const SECONDS_FOR_A_TURN = 24;
/** How fast what is left of a turn goes by between two stops. */
const CATCHING_UP = 10;

/**
 * How many turns the projects have made around the avatar by themselves. They never stop, and the way to another stop
 * brings them back to a whole turn: its project is then the one beside the avatar.
 */
export function turnedAfter(turned: number, place: number, elapsed: number): number {
  const awayFromStops = Math.abs(place - Math.round(place));
  const caughtUp = 1 - Math.exp(-CATCHING_UP * awayFromStops * elapsed);
  return turned + (Math.round(turned) - turned) * caughtUp + elapsed / SECONDS_FOR_A_TURN;
}
