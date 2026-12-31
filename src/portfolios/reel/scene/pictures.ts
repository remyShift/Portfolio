import { getImageProps } from 'next/image';
import { PROJECTS } from '@/content/facts';
import { lookOf } from '../looks';
import type { FrameWords } from '../reelWords';
import { type Print, WINDOW } from './print';

/** What can be printed at once: the letters of a step, or the bare film of a project until its picture comes. */
export function printAtOnce({ id, kind, letters }: FrameWords, families: string): Print {
  const { film, letters: ink } = lookOf(id);
  return { kind: 'letters', text: kind === 'project' ? '' : letters, background: film, ink, families };
}

/** The picture of a project, no larger than the film shows it. */
export async function loadPicture(frame: FrameWords): Promise<Print | null> {
  const file = frame.kind === 'project' ? PROJECTS[frame.id].image : undefined;
  if (!file) return null;
  const { props } = getImageProps({ src: file, alt: '', width: WINDOW.width / 2, height: WINDOW.height / 2 });
  const image = new Image();
  // Why: the second size of the list is the one of a sharp screen.
  image.srcset = props.srcSet ?? '';
  image.src = props.src;
  await image.decode();
  return { kind: 'picture', image };
}
