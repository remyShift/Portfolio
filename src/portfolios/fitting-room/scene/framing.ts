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

/** Narrower than this, the screen is a phone held upright. The style sheet says the same. */
const UPRIGHT = 0.85;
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
    const left = stop === 'career' ? screen.width * BESIDE_THE_CAREER : 0;
    const frame = fit({ left, right: screen.width, top: MARGIN, bottom: screen.height - MARGIN });
    return stop === 'name' ? leftOfTheWords(frame, screen.width) : rightOfTheWords(frame, screen.width);
  }
  return fit({ left: 0, right: screen.width, top: NAVIGATION, bottom: topOfWords(stop) ?? screen.height / 2 });
}

function rightOfTheWords(frame: Frame, width: number): Frame {
  return { ...frame, x: Math.max(frame.x, roomFromTheEdge(frame, width)) };
}

function leftOfTheWords(frame: Frame, width: number): Frame {
  return { ...frame, x: Math.min(frame.x, width - roomFromTheEdge(frame, width)) };
}

/** How far from the edge the middle of the avatar is, when its hand is against the words. */
function roomFromTheEdge({ height }: Frame, width: number) {
  const words = WORDS.fromTheEdge + Math.min(WORDS.ofTheScreen * width, WORDS.atMost);
  return words + (height * WIDTH_OF_THE_AVATAR) / 2;
}

function fit({ left, right, top, bottom }: { left: number; right: number; top: number; bottom: number }): Frame {
  const height = Math.min(bottom - top, (right - left) / WIDTH_OF_THE_AVATAR);
  return { x: (left + right) / 2, y: (top + bottom) / 2, height: Math.max(height, 0) };
}
