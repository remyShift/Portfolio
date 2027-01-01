/** How many dots are drawn for one of the page, on each side. */
const SHARP = 2;
/** Less than this, the prints of the clothes blur. */
const FLUID_FIRST = 1.5;
/** In seconds. Slower than this, the eye sees each image. */
const SLOW_IMAGE = 0.022;
/** In seconds. Longer than this, the page was away. */
const ABSENCE = 1;
/** How many images are looked at together. */
const IMAGES_AT_ONCE = 50;
/** How many of them must be slow: an outfit that comes in stops a few. */
const TOO_MANY = 25;

/** How sharp the scene is drawn: less on a phone that cannot follow, where a fluid movement is worth more than fine dots. `isMoving` says whether it is drawn without a stop: otherwise, the time between two images says nothing. */
export function createSharpness(screenRatio: number, isMoving: () => boolean) {
  let ratio = Math.min(screenRatio, SHARP);
  let images = 0;
  let slowImages = 0;

  return {
    ratio: () => ratio,
    /** Counts an image, `elapsed` seconds after the one before. */
    follow: (elapsed: number) => {
      if (!isMoving() || elapsed > ABSENCE) return;
      images += 1;
      if (elapsed > SLOW_IMAGE) slowImages += 1;
      if (images < IMAGES_AT_ONCE) return;
      if (slowImages > TOO_MANY) ratio = Math.min(ratio, FLUID_FIRST);
      images = 0;
      slowImages = 0;
    },
  };
}
