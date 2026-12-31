import { CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, TorusGeometry } from 'three';
import type { Scan } from '../scanner';

const LYING = Math.PI / 2;
const COLOUR = '#ff2f4d';
// In the units of the avatar: over its raised hands, and under its feet.
const TOP = 3.75;
const BOTTOM = -3.1;
const RADIUS = 1.75;

/** Where the line is, in the units of the avatar, from its hips. */
export function heightOfLine(scan: Scan): number {
  return scan.phase === 'scanning' ? TOP + (BOTTOM - TOP) * scan.progress : BOTTOM;
}

/** The ring of light that goes down the avatar, and the thin sheet of light inside it. */
export function createScanLine() {
  const line = new Group();
  const ring = new Mesh(
    new TorusGeometry(RADIUS, 0.016, 10, 96),
    new MeshBasicMaterial({ color: COLOUR, toneMapped: false }),
  );
  const sheet = new Mesh(
    new CircleGeometry(RADIUS, 72),
    new MeshBasicMaterial({
      color: COLOUR,
      transparent: true,
      opacity: 0.14,
      side: DoubleSide,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  line.rotation.x = LYING;
  line.add(ring, sheet);
  return {
    line,
    dispose: () =>
      [ring, sheet].forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      }),
  };
}
