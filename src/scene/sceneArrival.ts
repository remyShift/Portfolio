'use client';

import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { tellPageDrawn } from './pageArrival';
import { startDrawing } from './startDrawing';

/** For the main part of a scene, once it holds all that has to be seen first: nothing is drawn before. */
export function useFirstImage() {
  const get = useThree((state) => state.get);
  useEffect(() => startDrawing(get()), [get]);
}

/** For the main part of the scene of a page: draws it, and tells everybody once it has been. */
export function useSceneArrival() {
  useFirstImage();
  // Why here: the scene is drawn just after this.
  useFrame(tellPageDrawn);
}
