import type { Floor } from '../floors';

const FLOORS_ON_A_PART = 2;

/** Two floors hold between two creases of the menu: side by side on a phone that lies down. */
export function pairsFromTheTop(floors: readonly Floor[]): Floor[][] {
  return Array.from({ length: Math.ceil(floors.length / FLOORS_ON_A_PART) }, (_, part) =>
    floors.toReversed().slice(part * FLOORS_ON_A_PART, (part + 1) * FLOORS_ON_A_PART),
  );
}
