'use client';

import { useEffect } from 'react';
import { getImageProps } from 'next/image';
import { useThree } from '@react-three/fiber';
import type { GiantWords } from '../giantWords';
import { type Lettering, printNote, printPatch, printTag } from './prints';
import type { createRest } from './rest';
import { sendOncePrinted } from './sendTextures';

interface Printed {
  words: GiantWords;
  lettering: Lettering;
}

/** In pixels: as wide as a tag is printed. */
const PICTURE_WIDTH = 860;

/** Prints the tags, the patches and the note in the language of the visitor, and again when it changes. */
export function usePrints(rest: ReturnType<typeof createRest>, { words, lettering }: Printed) {
  const get = useThree((state) => state.get);

  useEffect(() => {
    const printing = new AbortController();
    const { signal } = printing;
    const { gl, invalidate } = get();
    const { tags, patches, note } = rest;
    const pictures = words.jacket.tags.map(async (tag, number) => {
      const card = tags.all[number];
      card?.print(printTag(tag, lettering));
      if (!tag.image) return;
      // Why not a failure: a tag without its picture still says what the project is.
      const picture = await loadPicture(tag.image).catch(() => null);
      if (!picture || signal.aborted) return;
      card?.print(printTag(tag, lettering, picture));
      invalidate();
    });
    words.jeans.patches.forEach((patch, number) => {
      // One row out of two, on the other leg each time.
      const border = [1, 2].includes(number % 4) ? 'gingham' : 'linen';
      patches.print(patch.id, printPatch(patch, lettering, border));
    });
    note.print(printNote(words.sneakers, lettering));
    invalidate();
    void sendOncePrinted(pictures, rest.root, { gl, signal });
    return () => printing.abort();
  }, [rest, words, lettering, get]);
}

async function loadPicture(file: string): Promise<HTMLImageElement> {
  // Its address is the one for a screen twice as sharp, hence the half.
  const { props } = getImageProps({ src: file, alt: '', width: PICTURE_WIDTH / 2, height: PICTURE_WIDTH / 2 });
  const picture = new Image();
  picture.src = props.src;
  await picture.decode();
  return picture;
}
