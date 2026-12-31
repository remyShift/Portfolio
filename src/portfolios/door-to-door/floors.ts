import { EXPERIENCES, type Experience, fromTheLatest } from '@/content/experiences';

/** The floors that have something of their own: a look, a room, or a way to answer. */
type KnownFloor =
  | 'maximo'
  | 'school-42'
  | 'ada'
  | 'le-wagon'
  | 'spash'
  | 'kicksfolio'
  | 'e-commerce'
  | 'talk'
  | 'kasten'
  | 'your-place';

/** Named after its step of the career. Why any name: a step can be written in the file before anything is drawn for it. */
export type Floor = KnownFloor | (string & Record<never, never>);

/** The door that has nothing of the career behind it: the place of the visitor. */
const LAST_DOOR: Floor = 'your-place';

// Rémy rang twice at the same door.
const DOORS_OF_SEVERAL_STEPS: Partial<Record<string, Floor>> = {
  'first-piscine': 'school-42',
  'second-piscine': 'school-42',
};

const doorOf = ({ id }: Experience): Floor => DOORS_OF_SEVERAL_STEPS[id] ?? id;

/** From the door where it all starts to that of the visitor. */
export function floorsOf(written: readonly Experience[]): [Floor, ...Floor[]] {
  const doors = new Set(fromTheLatest(written).toReversed().map(doorOf));
  const [first = LAST_DOOR, ...above] = [...doors, LAST_DOOR];
  return [first, ...above];
}

export const FLOORS = floorsOf(EXPERIENCES);

/** What each floor has of something, by its name. `ofFloor` reads it. */
export function recordOfFloors<Value>(valueOf: (floor: Floor, number: number) => Value): Record<Floor, Value> {
  const entries = FLOORS.map((floor, number) => [floor, valueOf(floor, number)]);
  // Why: Object.fromEntries() forgets which keys it was given, and every floor is there.
  return Object.fromEntries(entries) as Record<Floor, Value>;
}

export function ofFloor<Value>(values: Record<Floor, Value>, floor: Floor): Value {
  const value = values[floor];
  if (value === undefined) throw new Error(`Nothing is written for the floor ${floor}`);
  return value;
}

/** The first one first. */
export function stepsBehind(floor: Floor, written = EXPERIENCES): Experience[] {
  return fromTheLatest(written)
    .toReversed()
    .filter((step) => doorOf(step) === floor);
}
