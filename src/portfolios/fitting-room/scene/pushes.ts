import type { Push } from '../cloth/cloth';
import type { Place } from '../cloth/places';
import type { Moment } from '../tour';
import { type Drift, driftAt } from './drift';

/** In the units of the avatar, by second twice. Less than on earth: without it, a real top would end up over his face. */
const GRAVITY = 14;
/** The air of the room, in the units of the avatar by second: two waves for each way. None is a multiple of another. */
const BREEZE: Record<'left' | 'up' | 'front', { reach: number; pace: number }[]> = {
  left: [
    { reach: 0.5, pace: 1.1 },
    { reach: 0.25, pace: 2.3 },
  ],
  up: [
    { reach: 0.15, pace: 0.9 },
    { reach: 0.1, pace: 1.9 },
  ],
  front: [
    { reach: 0.55, pace: 0.8 },
    { reach: 0.25, pace: 1.7 },
  ],
};
/** The air that the avatar meets as it falls from a stop to the next. `atSpeed` is where it stops to grow, in stops by second. */
const FALL = { reach: 2, atSpeed: 1.5 };
/** It turns to the pointer at once, which no body does. */
const FASTEST_TURN = 2.5;

interface Before {
  moment: Moment;
  drift: Drift;
}

/** What pushes the clothes, and for how long, as the avatar floats, turns, and falls from one stop to the next. */
export function createPushes() {
  let before: Before | undefined;

  return {
    pushAt: (moment: Moment) => {
      const drift = driftAt(moment);
      const from = before ?? { moment, drift };
      const elapsed = moment.floating - from.moment.floating;
      const speedOf = (moved: number) => (elapsed > 0 ? moved / elapsed : 0);
      const turnOf = (way: keyof Drift) => within(FASTEST_TURN, speedOf(drift[way] - from.drift[way]));
      const fall = FALL.reach * Math.tanh(speedOf(moment.place - from.moment.place) / FALL.atSpeed);
      before = { moment, drift };
      const push: Push = {
        weight: weightGone(drift, moment.adrift),
        wind: [
          breezeAt('left', moment.floating),
          breezeAt('up', moment.floating) + fall,
          breezeAt('front', moment.floating),
        ],
        spin: [turnOf('tip'), turnOf('turn'), turnOf('lean')],
      };
      return { push, elapsed };
    },
  };
}

/** What changed in the weight of the clothes since they fell: the avatar leans, and gravity goes. */
function weightGone({ lean, tip }: Drift, adrift: number): Place {
  const kept = GRAVITY * (1 - adrift);
  return [
    -kept * Math.sin(lean) * Math.cos(tip),
    GRAVITY - kept * Math.cos(lean) * Math.cos(tip),
    kept * Math.sin(tip),
  ];
}

const breezeAt = (way: keyof typeof BREEZE, second: number) =>
  BREEZE[way].reduce((sum, { reach, pace }) => sum + reach * Math.sin(pace * second), 0);

/** Slower and slower up to a limit, either way. */
const within = (most: number, speed: number) => most * Math.tanh(speed / most);
