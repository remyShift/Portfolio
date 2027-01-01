import type { Moment } from '../tour';
import { driftAt } from './drift';

/** What pulls a garment, for the avatar. At 1, the cloth gives as the simulation of `models/avatar` measured it. */
export interface Pull {
  left: number;
  up: number;
  front: number;
}

/** That of each garment. */
export type Pulls = Record<'top' | 'trousers', Pull>;

const WAYS = ['left', 'up', 'front'] as const;
const NOTHING: Pull = { left: 0, up: 0, front: 0 };

/** The air of the room: two waves for each way, in radians by second. None is a multiple of another. */
const BREEZE: Record<keyof Pull, { reach: number; pace: number }[]> = {
  left: [
    { reach: 0.75, pace: 1.3 },
    { reach: 0.4, pace: 2.9 },
  ],
  up: [
    { reach: 0.35, pace: 1.7 },
    { reach: 0.25, pace: 3.7 },
  ],
  front: [
    { reach: 0.6, pace: 1.1 },
    { reach: 0.35, pace: 2.3 },
  ],
};
/** When the air reaches each garment, in seconds. */
const LATE: Record<keyof Pulls, number> = { top: 0, trousers: 0.9 };

/** What the visitor does to the clothes. `atSpeed` is where they give the most, by second. */
const FALL = { reach: 2, atSpeed: 1.2 };
const TURN = { reach: 1.2, atSpeed: 1 };
const WEIGHTLESS = 1.3;
const MOST = 2.2;
/** Further up, the trousers would leave the sneakers, and there is no skin under them. */
const HIGHEST = 1.5;

/** A cloth goes past where it is pulled, comes back, and settles in about a second. */
const SPRING = { stiffness: 34, damping: 4 };
// Why: a longer step would throw the cloth further at each image.
const LONGEST_STEP = 1 / 20;

/** How the clothes are pulled as the avatar floats, turns, and falls from one stop to the next. */
export function createSway() {
  const top = createCloth();
  const trousers = createCloth();
  let before: { moment: Moment; turn: number } | undefined;

  return {
    pullAt: (moment: Moment): Pulls => {
      const { floating, adrift, place } = moment;
      const { turn } = driftAt(moment);
      const elapsed = floating - (before?.moment.floating ?? floating);
      if (elapsed > 0 && before) {
        const fall = give(FALL, (place - before.moment.place) / elapsed);
        const lag = give(TURN, (before.turn - turn) / elapsed);
        const pulledTo = (late: number) =>
          atMost(MOST, {
            left: breezeAt('left', floating - late) + lag,
            up: breezeAt('up', floating - late) + fall + WEIGHTLESS * adrift,
            front: breezeAt('front', floating - late),
          });
        top.follow(pulledTo(LATE.top), elapsed);
        trousers.follow(pulledTo(LATE.trousers), elapsed);
      }
      before = { moment, turn };
      return { top: top.pull(), trousers: trousers.pull() };
    },
  };
}

const breezeAt = (way: keyof Pull, second: number) =>
  BREEZE[way].reduce((sum, { reach, pace }) => sum + reach * Math.sin(pace * second), 0);

const give = ({ reach, atSpeed }: { reach: number; atSpeed: number }, speed: number) =>
  reach * Math.tanh(speed / atSpeed);

function atMost(most: number, pull: Pull): Pull {
  const shorter = Math.min(1, most / Math.hypot(pull.left, pull.up, pull.front));
  return { left: pull.left * shorter, up: pull.up * shorter, front: pull.front * shorter };
}

function createCloth() {
  const position = { ...NOTHING };
  const speed = { ...NOTHING };
  return {
    pull: (): Pull => ({ ...position, up: Math.min(position.up, HIGHEST * Math.tanh(position.up / HIGHEST)) }),
    follow: (target: Pull, elapsed: number) => {
      const step = Math.min(elapsed, LONGEST_STEP);
      for (const way of WAYS) {
        speed[way] += step * (SPRING.stiffness * (target[way] - position[way]) - SPRING.damping * speed[way]);
        position[way] += step * speed[way];
      }
    },
  };
}
