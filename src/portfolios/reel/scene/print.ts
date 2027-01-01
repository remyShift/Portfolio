import type { CanvasTexture } from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import { layLetters } from '../letterLayout';
import { FRAME_HEIGHT } from '../winding';
import { FILM_WIDTH } from './film';

type Picture = CanvasImageSource & { width: number; height: number };

/** What a frame of the film shows: a picture, or a few letters as large as the frame. */
export type Print =
  | { kind: 'picture'; image: Picture }
  | { kind: 'letters'; text: string; background: string; ink: string; families: string; sleeper: Picture | null };

export type LettersPrint = Extract<Print, { kind: 'letters' }>;

const WIDTH = 1024;
const HEIGHT = Math.round((WIDTH * FRAME_HEIGHT) / FILM_WIDTH);
const FILM = '#17120e';
// The black edge where the holes are, and the thin line between two pictures.
const EDGE = 68;
const GAP = 13;
const HOLES = 8;
const HOLE = { width: 30, height: 40, round: 8 };
export const WINDOW = { x: EDGE, y: GAP, width: WIDTH - EDGE * 2, height: HEIGHT - GAP * 2 };

/** One frame of the film, with its holes along both edges. */
export function printFrame(print: Print): CanvasTexture {
  return printTexture({ width: WIDTH, height: HEIGHT }, (canvas) => {
    const context = contextOf(canvas);
    paint(canvas, FILM);
    context.save();
    context.beginPath();
    context.roundRect(WINDOW.x, WINDOW.y, WINDOW.width, WINDOW.height, 14);
    context.clip();
    if (print.kind === 'picture') fillWithPicture(context, print.image);
    else fillWithLetters(canvas, print);
    context.restore();
    punchHoles(canvas);
  });
}

/** As large as it takes to cover the frame. A tall picture shows its top, where its title is. */
function fillWithPicture(context: CanvasRenderingContext2D, image: Picture) {
  const scale = Math.max(WINDOW.width / image.width, WINDOW.height / image.height);
  const [width, height] = [image.width * scale, image.height * scale];
  const x = WINDOW.x + (WINDOW.width - width) / 2;
  context.drawImage(image, x, WINDOW.y, width, height);
}

function fillWithLetters(canvas: HTMLCanvasElement, print: LettersPrint) {
  const context = contextOf(canvas);
  const { text, background, ink, families, sleeper } = print;
  paint(canvas, background);
  const measure = () => {
    context.font = `100px ${families}`;
    return { width: context.measureText(text).width, height: context.measureText('N').actualBoundingBoxAscent };
  };
  const place = layLetters({ text, hasSleeper: sleeper !== null, window: WINDOW, measure });
  context.translate(WINDOW.x, WINDOW.y);
  context.fillStyle = ink;
  context.font = `${place.size}px ${families}`;
  context.fillText(text, place.left, place.baseline);
  const { x, y, width, height } = place.sleeper;
  if (sleeper) context.drawImage(sleeper, x, y, width, height);
}

function punchHoles(canvas: HTMLCanvasElement) {
  const context = contextOf(canvas);
  context.globalCompositeOperation = 'destination-out';
  const [left, right] = [(EDGE - HOLE.width) / 2, WIDTH - (EDGE + HOLE.width) / 2];
  for (let hole = 0; hole < HOLES; hole++) {
    const y = ((hole + 0.5) * HEIGHT) / HOLES - HOLE.height / 2;
    for (const x of [left, right]) {
      context.beginPath();
      context.roundRect(x, y, HOLE.width, HOLE.height, HOLE.round);
      context.fill();
    }
  }
  context.globalCompositeOperation = 'source-over';
}
