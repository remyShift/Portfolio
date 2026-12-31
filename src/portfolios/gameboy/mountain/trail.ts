import { EXPERIENCES, fromTheLatest } from '@/content/experiences';
import type { Direction } from '../buttons';

/** A step of the career, by its name in `experiences.json`. Written so, TypeScript still knows the other places. */
export type CareerStep = string & Record<never, never>;
export type Stop = 'summit' | 'camp' | CareerStep;
/** The tent and the radio stand on each side of the camp. */
export type Place = Stop | 'tent' | 'radio';

/** The latest first. */
export const CAREER_STEPS: readonly CareerStep[] = fromTheLatest(EXPERIENCES).map(({ id }) => id);

/** The mountain from top to bottom: what comes next, where the visitor starts, then the career. */
export const TRAIL: readonly Stop[] = ['summit', 'camp', ...CAREER_STEPS];

const BESIDE_THE_CAMP: Partial<Record<Place, Partial<Record<Direction, Place>>>> = {
  camp: { left: 'tent', right: 'radio' },
  tent: { right: 'camp' },
  radio: { left: 'camp' },
};

export function placeAfter(place: Place, direction: Direction): Place {
  if (direction === 'left' || direction === 'right') return BESIDE_THE_CAMP[place]?.[direction] ?? place;
  const next = TRAIL.indexOf(stopOf(place)) + (direction === 'down' ? 1 : -1);
  return TRAIL[next] ?? place;
}

/** The place itself, or the camp for what stands beside it. */
export function stopOf(place: Place): Stop {
  return place === 'tent' || place === 'radio' ? 'camp' : place;
}
