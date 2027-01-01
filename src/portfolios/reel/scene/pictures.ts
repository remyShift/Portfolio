import { getImageProps } from 'next/image';
import { lookOf } from '../looks';
import type { FrameWords } from '../reelWords';
import { type LettersPrint, type Print, WINDOW } from './print';

/** What can be printed at once: the letters of a step, or the bare film until its picture comes. */
export function printAtOnce({ id, picture, letters }: FrameWords, families: string): LettersPrint {
  const { film, letters: ink } = lookOf(id);
  return { kind: 'letters', text: picture ? '' : letters, background: film, ink, families, sleeper: null };
}

/** What has to be loaded to finish a frame: its picture, or who sleeps on its letters. None when it is complete. */
export async function printOnceLoaded(frame: FrameWords, families: string): Promise<Print | null> {
  if (frame.picture) return { kind: 'picture', image: await loadPicture(frame.picture) };
  if (!frame.sleeper) return null;
  const sleeper = new Image();
  sleeper.src = frame.sleeper;
  await sleeper.decode();
  return { ...printAtOnce(frame, families), sleeper };
}

/** No larger than the film shows it. */
async function loadPicture(src: string): Promise<HTMLImageElement> {
  const { props } = getImageProps({ src, alt: '', width: WINDOW.width / 2, height: WINDOW.height / 2 });
  const image = new Image();
  // Why: the second size of the list is the one of a sharp screen.
  image.srcset = props.srcSet ?? '';
  image.src = props.src;
  await image.decode();
  return image;
}
