'use client';

import { useEffect } from 'react';
import { getImageProps } from 'next/image';
import { useThree } from '@react-three/fiber';
import type { GiantWords } from '../giantWords';
import type { createGiant } from './giant';
import { type Lettering, printNote, printPatch, printTag } from './prints';

interface Printed {
  words: GiantWords;
  lettering: Lettering;
}

/** In pixels: as wide as a tag is printed. */
const PICTURE_WIDTH = 860;

/** Prints the tags, the patches and the note in the language of the visitor, and again when it changes. */
export function usePrints(giant: ReturnType<typeof createGiant>, { words, lettering }: Printed) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let isDiscarded = false;
    const { tags, patches, note } = giant;
    words.jacket.tags.forEach((tag, number) => {
      const card = tags.all[number];
      card?.print(printTag(tag, lettering));
      if (!tag.image) return;
      loadPicture(tag.image).then(
        (picture) => {
          if (isDiscarded) return;
          card?.print(printTag(tag, lettering, picture));
          invalidate();
        },
        // Why: a tag without its picture still says what the project is.
        () => undefined,
      );
    });
    words.jeans.patches.forEach((patch, number) => {
      // One row out of two, on the other leg each time.
      const border = [1, 2].includes(number % 4) ? 'gingham' : 'linen';
      patches.print(patch.id, printPatch(patch, lettering, border));
    });
    note.print(printNote(words.sneakers, lettering));
    invalidate();
    return () => {
      isDiscarded = true;
    };
  }, [giant, words, lettering, invalidate]);
}

async function loadPicture(file: string): Promise<HTMLImageElement> {
  // Its address is the one for a screen twice as sharp, hence the half.
  const { props } = getImageProps({ src: file, alt: '', width: PICTURE_WIDTH / 2, height: PICTURE_WIDTH / 2 });
  const picture = new Image();
  picture.src = props.src;
  await picture.decode();
  return picture;
}
