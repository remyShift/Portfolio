'use client';

import { useEffect, useState } from 'react';
import { fontReady } from '@/scene/fontReady';
import type { Lettering } from './prints';

/** Once the fonts of the giant can be drawn on a canvas, or the browser gave up on them. */
export function useLettering(): Lettering | null {
  const [lettering, setLettering] = useState<Lettering | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    const style = getComputedStyle(document.documentElement);
    const display = style.getPropertyValue('--font-dela-gothic-one');
    const text = style.getPropertyValue('--font-figtree');
    const fonts = [fontReady({ families: display, weight: 400 }), fontReady({ families: text, weight: 700 })];
    void Promise.all(fonts).then(() => {
      if (!isDiscarded) setLettering({ display, text });
    });
    return () => {
      isDiscarded = true;
    };
  }, []);

  return lettering;
}
