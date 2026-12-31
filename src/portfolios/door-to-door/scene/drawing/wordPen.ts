import { type Lettering, PAPER } from './marks';
import { openView, type View } from './pen';
import { sizeThatFits } from './plateText';

// Of the width of a sheet: a word never touches its edges.
const WRITTEN_SHARE = 0.92;

/** Writes on a canvas with the font of the page. A word is around its middle. */
export function createWordPen(canvas: HTMLCanvasElement, view: View, fontFamily: string) {
  const context = openView(canvas, view);

  const write = ({ text, size, x, y, ink }: Lettering) => {
    context.font = `900 ${size}px ${fontFamily}`;
    context.fillStyle = ink;
    context.fillText(text, x, y);
  };

  return {
    /** On a sheet that is white from edge to edge, in letters small enough to hold on it. */
    writeOnPaper: (word: Lettering) => {
      context.fillStyle = PAPER;
      context.fillRect(view.left, view.top, canvas.width, canvas.height);
      context.font = `900 ${word.size}px ${fontFamily}`;
      const length = context.measureText(word.text).width;
      write({ ...word, size: sizeThatFits({ size: word.size, length }, (canvas.width / view.scale) * WRITTEN_SHARE) });
    },
    /** Cut out of paper, with this much white around the letters. */
    writeCutOut: (word: Lettering, margin: number) => {
      context.font = `900 ${word.size}px ${fontFamily}`;
      context.lineWidth = 2 * margin;
      context.strokeStyle = PAPER;
      context.strokeText(word.text, word.x, word.y);
      write(word);
    },
  };
}
