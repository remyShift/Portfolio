import { DoubleSide, type Material, MeshStandardMaterial } from 'three';
import type { Hang } from './hangModel';
import { letLightIn } from './underTheSkin';

/** What the avatar is under its clothes: its skin, then its eyes, its brows and its hair. */
const PARTS = ['Skin', 'Hands', 'Features'];
const OF_SKIN = new Set(['skin', 'arms', 'hands']);
// Under it, a point of a picture is a hole: each hair is cut out of one.
const HOLE = 0.45;
/** The stuff of the brows and the lashes: thin enough to be blended over the skin. */
const BROWS = 'brows';

/** Puts the skin of the avatar on its body. */
export function createSkin(hang: Hang) {
  PARTS.flatMap((part) => hang(part, stuffOf)).forEach((mesh) => {
    // Why: fingers so close to the palm would draw hard bars on it. Their shadow is in the picture of the hands.
    if (mesh.name === 'Hands') Object.assign(mesh, { receiveShadow: false });
  });
}

const stuffOf = (stuff: Material) => (OF_SKIN.has(stuff.name) ? letLightIn(stuff) : cutOut(stuff));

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
