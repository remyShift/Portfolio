import type { Entry, MountainCopy } from './copy';
import type { ReadablePlace } from './mountainScreen';
import type { Stop } from './trail';

/** What a place has to say. Every step of the career has its words, since both come from `experiences.json`. */
export function entryAt(place: ReadablePlace, { entries }: Pick<MountainCopy, 'entries'>): Entry {
  return known(entries[place], place);
}

/** What the sign of a stop says. */
export function yearAt(stop: Stop, { years }: Pick<MountainCopy, 'years'>): string {
  return known(years[stop], stop);
}

function known<Value>(value: Value | undefined, place: string): Value {
  if (value === undefined) throw new Error(`The mountain has no words for ${place}`);
  return value;
}
