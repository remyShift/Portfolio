import { getImageProps } from 'next/image';
import { lookOf } from '../looks';
import type { FrameWords } from '../reelWords';
import { poseOn } from '../volvic';
import { type Print, WINDOW } from './print';

/** What can be printed at once: the letters of a step, or the bare film until its picture comes. */
export function printAtOnce({ id, picture, letters }: FrameWords, families: string): Print {
  const { film, letters: ink } = lookOf(id);
  if (picture) return { kind: 'bare', background: film };
  return { kind: 'letters', text: letters, pose: poseOn(id), background: film, ink, families };
}

/** The picture of a frame, no larger than the film shows it. */
export async function loadPicture({ picture }: FrameWords): Promise<Print | null> {
  if (!picture) return null;
  const { props } = getImageProps({ src: picture, alt: '', width: WINDOW.width / 2, height: WINDOW.height / 2 });
  const image = new Image();
  // Why: the second size of the list is the one of a sharp screen.
  image.srcset = props.srcSet ?? '';
  image.src = props.src;
  await image.decode();
  return { kind: 'picture', image };
}
