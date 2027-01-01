import { partOf } from '@/scene/opening';
import { ON_THE_WAY } from './visit';

/** How much of the words of a section is there, from 0 to 1: they leave the line in the clear before it changes. */
export function presenceOf(section: number, place: number): number {
  return 1 - partOf(place - section, { from: 0, to: ON_THE_WAY.from });
}
