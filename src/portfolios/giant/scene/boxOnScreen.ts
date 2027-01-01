import { type Camera, type Object3D, Vector3 } from 'three';
import type { Box } from '../controls/spots';

/** A flat part of an object, in its own units: its left, its top, and its size. */
export interface Flat {
  left: number;
  top: number;
  width: number;
  height: number;
  /** How far forward it is. */
  depth: number;
}

interface Seen {
  camera: Camera;
  /** In pixels. */
  screen: { width: number; height: number };
}

const corner = new Vector3();

/** What a part of an object covers of the screen, or null when its middle is out of it. */
export function boxOnScreen(object: Object3D, flat: Flat, { camera, screen }: Seen): Box | null {
  object.updateWorldMatrix(true, false);
  const corners = [0, 1, 2, 3].map((number) => {
    const across = flat.left + (number % 2) * flat.width;
    const down = flat.top - Math.floor(number / 2) * flat.height;
    const { x, y } = object.localToWorld(corner.set(across, down, flat.depth)).project(camera);
    return { x: ((x + 1) / 2) * screen.width, y: ((1 - y) / 2) * screen.height };
  });
  const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)];
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const box = { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
  const isIn = (start: number, size: number, whole: number) => start + size / 2 > 0 && start + size / 2 < whole;
  return isIn(left, box.width, screen.width) && isIn(top, box.height, screen.height) ? box : null;
}
