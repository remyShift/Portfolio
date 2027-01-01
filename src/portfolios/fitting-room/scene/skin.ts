import { DoubleSide, type Material, MeshStandardMaterial } from 'three';
import type { Hanger } from './hangModel';

/** What the avatar is under its clothes: its skin, then its eyes, its brows and its hair. */
const PARTS = ['Skin', 'Features'];
// Under it, a point of a picture is a hole: each hair is cut out of one.
const HOLE = 0.45;
/** The stuff of the brows and the lashes: thin enough to be blended over the skin. */
const BROWS = 'brows';

/** The skin of the avatar, which bends with its joints. */
export function createSkin({ hang }: Hanger) {
  PARTS.forEach((part) => hang(part, cutOut));
}

function cutOut(stuff: Material): Material {
  if (stuff instanceof MeshStandardMaterial && stuff.transparent && stuff.name !== BROWS) {
    // Why not blended: hairs over hairs would be drawn in the wrong order.
    Object.assign(stuff, {
      transparent: false,
      alphaTest: HOLE,
      alphaToCoverage: true,
      side: DoubleSide,
      depthWrite: true,
    });
  }
  return stuff;
}
