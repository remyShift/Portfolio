import type { CanvasTexture } from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import type { GiantWords, Patch, Tag } from '../giantWords';
import { NOTE } from './note';
import { PATCH } from './patches';
import { TAG } from './tags';

/** The fonts of the page, as a canvas writes with them. */
export interface Lettering {
  display: string;
  text: string;
}

/** Part of something printed, from its top left, each side going from 0 to 1. */
export interface Part {
  x: number;
  y: number;
  width: number;
  height: number;
}

const [INK, RED, WINE, PAPER, LINEN] = ['#1a1230', '#c8162a', '#a3122b', '#fff4dc', '#f5e9cf'];
const WIDTH = 860;
const MARGIN = 56;
const LINE = WIDTH - MARGIN * 2;
const TAG_HEIGHT = Math.round((WIDTH * TAG.height) / TAG.width);
const NOTE_HEIGHT = Math.round((WIDTH * NOTE.height) / NOTE.width);
const BUTTON = { height: 116, bottom: 46 };

/** Where the link of a tag is printed. */
export const LINK_ON_TAG = partAtTheBottom(TAG_HEIGHT);
export const LINK_ON_NOTE = partAtTheBottom(NOTE_HEIGHT);

function partAtTheBottom(height: number): Part {
  return {
    x: MARGIN / WIDTH,
    y: 1 - (BUTTON.height + BUTTON.bottom) / height,
    width: LINE / WIDTH,
    height: BUTTON.height / height,
  };
}

type Picture = CanvasImageSource & { width: number; height: number };

export function printTag({ name, months, line, link }: Tag, lettering: Lettering, picture?: Picture): CanvasTexture {
  return printTexture({ width: WIDTH, height: TAG_HEIGHT }, (canvas) => {
    const context = onPaper(canvas);
    context.font = `104px ${lettering.display}`;
    context.fillText(name, MARGIN, 262, LINE);
    context.fillStyle = WINE;
    context.font = `700 42px ${lettering.text}`;
    context.fillText(months, MARGIN, 326, LINE);
    context.fillStyle = INK;
    context.font = `700 46px ${lettering.text}`;
    const under = write(context, line, { x: MARGIN, y: 396, width: LINE, step: 54 });
    const bottom = link ? TAG_HEIGHT - BUTTON.bottom - BUTTON.height - 34 : TAG_HEIGHT - MARGIN;
    const top = under - 22;
    if (picture) cover(context, picture, { x: MARGIN, y: top, width: LINE, height: bottom - top });
    if (link) printButton(context, { label: link.label, height: TAG_HEIGHT, lettering });
  });
}

export function printNote({ title, text, write: label }: GiantWords['sneakers'], lettering: Lettering): CanvasTexture {
  return printTexture({ width: WIDTH, height: NOTE_HEIGHT }, (canvas) => {
    const context = onPaper(canvas);
    context.font = `72px ${lettering.display}`;
    const under = write(context, title, { x: MARGIN, y: 230, width: LINE, step: 80 });
    context.font = `700 41px ${lettering.text}`;
    write(context, text, { x: MARGIN, y: under + 6, width: LINE, step: 52 });
    printButton(context, { label, height: NOTE_HEIGHT, lettering });
  });
}

/** A label woven in linen, sewn with a red thread, with a cross that says it opens. One row out of two has gingham around it. */
export function printPatch({ title, months }: Patch, lettering: Lettering, border: 'linen' | 'gingham'): CanvasTexture {
  const height = Math.round((WIDTH * PATCH.height) / PATCH.width);
  return printTexture({ width: WIDTH, height }, (canvas) => {
    const context = contextOf(canvas);
    paint(canvas, LINEN);
    if (border === 'gingham') {
      printGingham(canvas);
      paint(canvas, LINEN, { x: 44, y: 44, width: WIDTH - 88, height: height - 88 });
    }
    weave(canvas);
    context.strokeStyle = RED;
    context.lineWidth = 9;
    context.setLineDash([26, 13]);
    context.strokeRect(24, 24, WIDTH - 48, height - 48);
    context.fillStyle = INK;
    context.font = `84px ${lettering.display}`;
    write(context, title, { x: 80, y: 164, width: WIDTH - 150, step: 92 });
    context.fillStyle = WINE;
    context.font = `700 52px ${lettering.text}`;
    context.fillText(months, 82, height - 82, WIDTH - 270);
    printCross(context, WIDTH - 122, height - 104);
  });
}

function onPaper(canvas: HTMLCanvasElement) {
  const context = contextOf(canvas);
  paint(canvas, PAPER);
  // Fibres, too light to be seen one by one.
  for (let fibre = 0; fibre < 2600; fibre++) {
    context.fillStyle = `rgb(120 80 40 / ${chance(fibre) * 0.07})`;
    context.fillRect(
      chance(fibre + 0.3) * canvas.width,
      chance(fibre + 0.6) * canvas.height,
      1 + chance(fibre + 0.8) * 9,
      1.4,
    );
  }
  context.fillStyle = INK;
  return context;
}

/** The same at each print, between 0 and 1. */
function chance(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

interface Column {
  x: number;
  y: number;
  width: number;
  /** From a line to the next. */
  step: number;
}

/** Writes a text on as many lines as it takes, and says where the next line would be. */
function write(context: CanvasRenderingContext2D, text: string, { x, y, width, step }: Column): number {
  let [line, height] = ['', y];
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && context.measureText(longer).width > width) {
      context.fillText(line, x, height, width);
      height += step;
      line = word;
    } else {
      line = longer;
    }
  }
  context.fillText(line, x, height, width);
  return height + step;
}

interface PrintedButton {
  label: string;
  /** Of the whole print. */
  height: number;
  lettering: Lettering;
}

function printButton(context: CanvasRenderingContext2D, { label, height, lettering }: PrintedButton) {
  const y = height - BUTTON.bottom - BUTTON.height;
  Object.assign(context, { fillStyle: WINE, font: `700 44px ${lettering.text}`, textAlign: 'center' });
  context.beginPath();
  context.roundRect(MARGIN, y, LINE, BUTTON.height, BUTTON.height / 2);
  context.fill();
  Object.assign(context, { fillStyle: PAPER });
  context.fillText(label, WIDTH / 2, y + BUTTON.height / 2 + 15, LINE - 60);
  Object.assign(context, { textAlign: 'start' });
}

/** As large as it takes to cover the frame, from its top, where the title of a page is. */
function cover(context: CanvasRenderingContext2D, picture: Picture, { x, y, width, height }: Part) {
  const scale = Math.max(width / picture.width, height / picture.height);
  const [shownWidth, shownHeight] = [width / scale, height / scale];
  const left = (picture.width - shownWidth) / 2;
  context.drawImage(picture, left, 0, shownWidth, shownHeight, x, y, width, height);
}

function printGingham(canvas: HTMLCanvasElement) {
  const context = contextOf(canvas);
  paint(canvas, '#f6ece4');
  context.fillStyle = 'rgb(163 18 43 / 0.55)';
  const check = 18;
  for (let x = 0; x < canvas.width; x += check * 2) context.fillRect(x, 0, check, canvas.height);
  for (let y = 0; y < canvas.height; y += check * 2) context.fillRect(0, y, canvas.width, check);
}

function weave(canvas: HTMLCanvasElement) {
  const context = contextOf(canvas);
  context.fillStyle = 'rgb(80 50 40 / 0.1)';
  for (let y = 0; y < canvas.height; y += 5) context.fillRect(0, y, canvas.width, 2);
  for (let x = 0; x < canvas.width; x += 7) context.fillRect(x, 0, 2, canvas.height);
}

function printCross(context: CanvasRenderingContext2D, x: number, y: number) {
  Object.assign(context, { fillStyle: RED });
  context.beginPath();
  context.arc(x, y, 46, 0, Math.PI * 2);
  context.fill();
  Object.assign(context, { fillStyle: PAPER });
  context.fillRect(x - 25, y - 6, 50, 12);
  context.fillRect(x - 6, y - 25, 12, 50);
}
