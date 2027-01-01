import { DoubleSide, type Material, MeshStandardMaterial, type Object3D, Plane, Vector3 } from 'three';
import { type Scan, scanWith } from '../scanner';
import type { Stop } from '../stops';
import { COMES_WITH_THE_AVATAR, outfitAt, type StopWithOutfit } from '../wardrobe';
import { createFabrics, type Fabrics } from './fabrics';
import { createHanger } from './hangModel';
import { createLooseCloth, type LooseCloth } from './looseCloth';
import type { Skeleton } from './skeleton';

/** The parts of an outfit that keep their shape, by their names in `models/avatar`. */
const STIFF_PARTS = ['Cap', 'Sneakers'];
/** A top is drawn a little closer than it is: when a leg or an elbow bends, what is under it would come through. */
const OVER_THE_REST = { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -12000 };
/** Those made of cloth, and what their pictures cover of them, in the units of the avatar. */
const PARTS_OF_CLOTH = [
  { part: 'Top', garment: 'top', width: 2.6, height: 1.74 },
  { part: 'Trousers', garment: 'trousers', width: 3.29, height: 3.3 },
] as const;

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);
// Beyond the reach of the avatar.
const FAR_AWAY = 100;

/** The outfits that are there, on the joints of the avatar, which comes dressed in its first one. */
export function createWardrobeOnBody(skeleton: Skeleton, avatar: Object3D) {
  const fabrics = createFabrics();
  const cloth = createLooseCloth(skeleton);
  const dress = (stop: Stop, model: Object3D) => createOutfitOnBody({ skeleton, fabrics, cloth, stop }, model);
  const outfits = new Map<Stop, OutfitOnBody>([[COMES_WITH_THE_AVATAR, dress(COMES_WITH_THE_AVATAR, avatar)]]);
  let dressedFor: Stop = COMES_WITH_THE_AVATAR;

  return {
    /** Makes an outfit ready to be worn. Returns what takes it back. */
    hangUp: (stop: StopWithOutfit, model: Object3D) => {
      const outfit = dress(stop, model);
      outfits.set(stop, outfit);
      return () => {
        outfits.delete(stop);
        outfit.dispose();
        if (dressedFor === stop) dressedFor = COMES_WITH_THE_AVATAR;
      };
    },
    /** Dresses the avatar as the scanner says, with its line at a height of the scene. Returns what it could do. */
    wear: (wanted: Scan, height: number): Scan => {
      const scan = scanWith(wanted, { isHere: (stop) => outfits.has(stop), dressedFor });
      dressedFor = scan.worn;
      for (const [stop, outfit] of outfits) {
        if (stop === scan.worn) outfit.show(scan.phase === 'off' ? ALL : { normal: DOWN, constant: height });
        else if (scan.phase === 'scanning' && stop === scan.next) outfit.show({ normal: UP, constant: -height });
        else outfit.hide();
      }
      return scan;
    },
    isWorn: (stop: Stop) => stop === dressedFor,
    /** Lets the cloth follow the avatar. */
    flutter: cloth.follow,
    dispose: () => {
      outfits.forEach((outfit) => outfit.dispose());
      fabrics.dispose();
    },
  };
}

/** What can be seen of an outfit: the side of a plane. */
type Side = Pick<Plane, 'normal' | 'constant'>;

const ALL: Side = { normal: UP, constant: FAR_AWAY };

type OutfitOnBody = ReturnType<typeof createOutfitOnBody>;

interface Tailor {
  skeleton: Skeleton;
  fabrics: Fabrics;
  cloth: LooseCloth;
  stop: Stop;
}

function createOutfitOnBody({ skeleton, fabrics, cloth, stop }: Tailor, model: Object3D) {
  const hanger = createHanger(skeleton, model);
  // Why always one: a material that gains or loses a plane is compiled again, and the scroll would stop there.
  const plane = new Plane(UP.clone(), FAR_AWAY);
  const cutByLine = (stuff: Material) =>
    Object.assign(stuff, { side: DoubleSide, clippingPlanes: [plane], clipShadows: true });
  const meshes = [
    ...STIFF_PARTS.flatMap((part) => hanger.hang(part, cutByLine)),
    ...PARTS_OF_CLOTH.flatMap(({ part, garment, ...picture }) => {
      const { matter } = outfitAt(stop)[garment];
      const sewn = hanger.hang(part, (stuff) => {
        if (stuff instanceof MeshStandardMaterial) fabrics.weave(stuff, { matter, ...picture });
        return Object.assign(cutByLine(stuff), garment === 'top' && OVER_THE_REST);
      });
      for (const mesh of sewn) cloth.loosen(mesh, part);
      return sewn;
    }),
  ];
  const hide = () => {
    for (const mesh of meshes) mesh.visible = false;
  };
  hide();

  return {
    show: ({ normal, constant }: Side) => {
      plane.set(normal, constant);
      for (const mesh of meshes) mesh.visible = true;
    },
    hide,
    dispose: () => {
      for (const mesh of meshes) mesh.removeFromParent();
      hanger.dispose();
    },
  };
}
