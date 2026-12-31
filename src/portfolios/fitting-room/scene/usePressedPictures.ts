'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Tour } from '../tour';
import { followPresses } from './followPresses';
import type { Room } from './room';

/** The pictures answer the pointer while the scene is there. */
export function usePressedPictures(tour: Tour, { pictures, avatar }: Pick<Room, 'pictures' | 'avatar'>) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    const listening = new AbortController();
    followPresses({ canvas, camera, pictures, avatar, tour, signal: listening.signal });
    return () => listening.abort();
  }, [tour, pictures, avatar, canvas, camera]);
}
