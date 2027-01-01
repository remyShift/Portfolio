'use client';

import { useEffect } from 'react';
import type { Tour } from '../tour';
import { followPointer } from './followPointer';
import type { Room } from './room';

/** The avatar answers the mouse while the scene is there. */
export function usePointer(tour: Tour, { trail }: Pick<Room, 'trail'>) {
  useEffect(() => {
    const listening = new AbortController();
    followPointer({ tour, trail, signal: listening.signal });
    return () => listening.abort();
  }, [tour, trail]);
}
