/** Who flies around him, from the moment they may come. */
export interface Flying {
  /** How far they have come: 0 out of the screen, 1 beside him. */
  arrived: number;
  /** For how many seconds they have been flying. */
  flying: number;
}

const SECONDS_TO_ARRIVE = 3.6;
/** In seconds, of an image that the eye sees as a jerk. */
const LONG_IMAGE = 0.04;
/** In seconds. Why wait: the first images after something is added are long, and they would come in by jerks. */
const SMOOTH_FOR = 0.3;
/** In seconds: some phones never draw any faster. */
const PATIENCE = 2.5;

export function createTakeOff() {
  let [smoothFor, waited, flying] = [0, 0, 0];
  let isCalled = false;
  let isThere = false;

  return {
    call: () => {
      isCalled = true;
    },
    /** Without any flight, for who prefers less motion. */
    beThere: () => {
      isThere = true;
    },
    advance: (elapsed: number) => {
      if (!isCalled) return;
      if (smoothFor >= SMOOTH_FOR || waited >= PATIENCE) {
        flying += elapsed;
        return;
      }
      smoothFor = elapsed > LONG_IMAGE ? 0 : smoothFor + elapsed;
      waited += elapsed;
    },
    now: (): Flying => ({ arrived: isThere ? 1 : Math.min(flying / SECONDS_TO_ARRIVE, 1), flying }),
  };
}
