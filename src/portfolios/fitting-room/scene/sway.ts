import type { Moment } from '../tour';
import { driftAt } from './drift';

/** What pulls a garment, for the avatar. At 1, the cloth gives as much as it can without going through him: `models/avatar` measured it. */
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
    { reach: 0.32, pace: 1.1 },
    { reach: 0.14, pace: 2.3 },
  ],
  up: [
    { reach: 0.1, pace: 0.9 },
    { reach: 0.05, pace: 1.9 },
  ],
  front: [
    { reach: 0.34, pace: 0.8 },
    { reach: 0.14, pace: 1.7 },
  ],
};
/** When the air reaches each garment, in seconds. */
const LATE: Record<keyof Pulls, number> = { top: 0, trousers: 0.9 };

/** What the visitor does to the clothes. `atSpeed` is where they give the most, by second. */
const FALL = { reach: 1.1, atSpeed: 1.2 };
const TURN = { reach: 0.9, atSpeed: 1 };
const WEIGHTLESS = 0.7;

/** A heavy cloth follows a little late, and settles without coming back: rubber would bounce. */
const SPRING = { stiffness: 30, damping: 9.5 };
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
        const pulledTo = (late: number): Pull => ({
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

/** Slower and slower up to what the cloth can give. */
const withinReach = (pulled: number) => Math.tanh(pulled);

function createCloth() {
  const position = { ...NOTHING };
  const speed = { ...NOTHING };
  return {
    // Why never down: the cloth already lies on him, and would go through.
    pull: (): Pull => ({
      left: withinReach(position.left),
      up: Math.max(0, withinReach(position.up)),
      front: withinReach(position.front),
    }),
    follow: (target: Pull, elapsed: number) => {
      const step = Math.min(elapsed, LONGEST_STEP);
      for (const way of WAYS) {
        speed[way] += step * (SPRING.stiffness * (target[way] - position[way]) - SPRING.damping * speed[way]);
        position[way] += step * speed[way];
      }
    },
  };
}
