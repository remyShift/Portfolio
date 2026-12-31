'use client';

import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { createObservable, type Observed } from './observable';
import { startDrawing } from './startDrawing';

const isDrawn = createObservable(false);

/** Whether the scene of the page can be seen. What hides it while it loads can go. */
export const isSceneDrawn: Observed<boolean> = isDrawn;

/** For the main part of a scene, once it holds all that has to be seen first: nothing is drawn before. */
export function useFirstImage() {
  const get = useThree((state) => state.get);
  useEffect(() => startDrawing(get()), [get]);
}

/** For the main part of the scene of a page: draws it, and tells everybody once it has been. */
export function useSceneArrival() {
  useFirstImage();
  useFrame(() => {
    // Why later: the scene is drawn after this, and seen with the next image of the screen.
    if (!isDrawn.get()) requestAnimationFrame(() => isDrawn.set(true));
  });
}
