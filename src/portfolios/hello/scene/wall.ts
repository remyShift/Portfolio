import type { RootState } from '@react-three/fiber';
import { Color } from 'three';

/** Where the wall of waves is, behind the line. */
export const WALL_DEPTH = -0.75;

// Rémy found the plain colour too bright behind the line.
const DIMMED = 0.6;

export function paintOf(colour: string): Color {
  return new Color(colour).multiplyScalar(DIMMED);
}

/** How far the waves have gone up with the page, in the units of the scene. */
export function scrolledOnWall({ size, viewport, camera }: RootState): number {
  const { height } = viewport.getCurrentViewport(camera, [0, 0, WALL_DEPTH]);
  return (window.scrollY / size.height) * height;
}
