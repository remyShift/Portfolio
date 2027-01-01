/** Whether Volvic sleeps, and how far he is from one to the other. */
export interface Nap {
  wake: (isAwake: boolean) => void;
  /** At once, without the time it takes. */
  settle: () => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** From 0, asleep, to 1. */
  awake: () => number;
  isMoving: () => boolean;
}

// Seconds.
const WAKING = 0.7;

export function createNap(): Nap {
  let goal = 0;
  let awake = 0;
  return {
    wake: (isAwake) => {
      goal = Number(isAwake);
    },
    settle: () => {
      awake = goal;
    },
    advance: (elapsed) => {
      const step = elapsed / WAKING;
      awake = goal > awake ? Math.min(awake + step, goal) : Math.max(awake - step, goal);
    },
    awake: () => awake,
    isMoving: () => awake !== goal,
  };
}
