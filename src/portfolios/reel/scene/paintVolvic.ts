import { contextOf } from '@/scene/canvases';
import type { layLetters } from '../letterLayout';
import type { Pose } from '../volvic';
import {
  armDownTo,
  CURLED_UP,
  FROM_BEHIND,
  HEAD,
  LYING,
  ON_THE_MOVE,
  OPEN_EYES,
  PEEKING,
  type Shape,
  SHUT_EYES,
} from './volvicShapes';

interface Part {
  shapes: readonly Shape[];
  x?: number;
  y?: number;
  /** In radians, around the chin. */
  tilt?: number;
}

const WIDE_AWAKE = [...HEAD, ...OPEN_EYES];
const WALKING: readonly Part[] = [{ shapes: ON_THE_MOVE }, { shapes: WIDE_AWAKE, x: 36, y: -116 }];
const LEANING: Part = { shapes: WIDE_AWAKE, x: -128, y: -18, tilt: 0.14 };

const FIGURES: Record<Pose, (arm: number) => readonly Part[]> = {
  asleep: () => [{ shapes: [...CURLED_UP, ...HEAD, ...SHUT_EYES] }],
  walking: () => WALKING,
  leaving: () => WALKING,
  fromBehind: () => [{ shapes: FROM_BEHIND }],
  peeking: () => [{ shapes: PEEKING }],
  touching: (arm) => [{ shapes: [...LYING, ...armDownTo(arm)] }, LEANING],
  dropping: (arm) => [{ shapes: [...LYING, ...armDownTo(arm)] }, LEANING],
};

type Place = ReturnType<typeof layLetters>['volvic'];

/** Volvic in flat colours, like the letters he plays with. */
export function paintVolvic(canvas: HTMLCanvasElement, pose: Pose, { x, y, scale, arm }: Place) {
  const context = contextOf(canvas);
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  for (const part of FIGURES[pose](arm)) paintPart(canvas, part);
  context.restore();
}

function paintPart(canvas: HTMLCanvasElement, { shapes, x = 0, y = 0, tilt = 0 }: Part) {
  const context = contextOf(canvas);
  context.save();
  context.translate(x, y);
  context.rotate(tilt);
  for (const { path, colour, width, isCut } of shapes) {
    if (width === undefined) {
      context.fillStyle = colour;
      context.fill(new Path2D(path));
      continue;
    }
    context.strokeStyle = colour;
    context.lineWidth = width;
    context.lineCap = isCut ? 'butt' : 'round';
    context.stroke(new Path2D(path));
  }
  context.restore();
}
