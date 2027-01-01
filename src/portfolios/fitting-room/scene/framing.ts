import { MathUtils } from 'three';
import { type Stop, STOPS } from '../stops';

/** What the avatar shares the screen with. In pixels, like everything here. */
export interface RoomOnScreen {
  screen: { width: number; height: number };
  /** Of what is written at a stop, which is under the avatar on a phone. None until it has been laid out. */
  topOfWords: (stop: Stop) => number | undefined;
}

/** The middle of the avatar, from the top left of the screen, and how high it is. */
export interface Frame {
  x: number;
  y: number;
  height: number;
}

/** Narrower than this, the screen has no room for words beside the avatar: they go under it. The style sheet says the same. */
const UPRIGHT = 1.25;
/** The links at the top of the page. */
const NAVIGATION = 76;
const MARGIN = 24;
/** Of its height, with its arms open. */
const WIDTH_OF_THE_AVATAR = 0.66;
/** On a wide screen, the career takes the left, up to there. */
const BESIDE_THE_CAREER = 0.6;

/** The words of the other stops take as much of their side, and never more than that. `Look.tsx` says the same. */
const WORDS = { ofTheScreen: 0.34, atMost: 400, fromTheEdge: 32 };

/** Where the avatar is, at a stop or on its way to the next one. */
export function frameAt(place: number, room: RoomOnScreen): Frame {
  const reached = MathUtils.clamp(place, 0, STOPS.length - 1);
  const passed = Math.floor(reached);
  const [from, to] = [frameNumber(passed, room), frameNumber(passed + 1, room)];
  const way = MathUtils.smoothstep(reached - passed, 0, 1);
  return {
    x: MathUtils.lerp(from.x, to.x, way),
    y: MathUtils.lerp(from.y, to.y, way),
    height: MathUtils.lerp(from.height, to.height, way),
  };
}

function frameNumber(number: number, { screen, topOfWords }: RoomOnScreen): Frame {
  const stop = STOPS[number] ?? 'contact';
  if (screen.width / screen.height >= UPRIGHT) {
    return fit({ ...besideTheWords(stop, screen.width), top: MARGIN, bottom: screen.height - MARGIN });
  }
  return fit({ left: 0, right: screen.width, top: NAVIGATION, bottom: topOfWords(stop) ?? screen.height / 2 });
}

/** What the words of a stop leave of a wide screen, and where the avatar would rather be in it. */
function besideTheWords(stop: Stop, width: number) {
  if (stop === 'career') return { left: width * BESIDE_THE_CAREER, right: width };
  const words = WORDS.fromTheEdge + Math.min(WORDS.ofTheScreen * width, WORDS.atMost);
  const middle = width / 2;
  return stop === 'name' ? { left: 0, right: width - words, middle } : { left: words, right: width, middle };
}

interface Space {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Where the avatar is when there is room for it. In the middle of the space when nothing is said. */
  middle?: number;
}

/** As high as the space allows, with both hands in it. */
function fit({ left, right, top, bottom, middle = (left + right) / 2 }: Space): Frame {
  const height = Math.max(Math.min(bottom - top, (right - left) / WIDTH_OF_THE_AVATAR), 0);
  const halfWidth = (height * WIDTH_OF_THE_AVATAR) / 2;
  return { x: MathUtils.clamp(middle, left + halfWidth, right - halfWidth), y: (top + bottom) / 2, height };
}
