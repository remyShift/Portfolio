import { DoubleSide, type Group, type Material, type Mesh, type Object3D, Plane, Vector3 } from 'three';
import { type Scan, scanWith } from '../scanner';
import type { Stop } from '../stops';
import { COMES_WITH_THE_AVATAR, type StopWithOutfit } from '../wardrobe';
import { hangFrom } from './hangModel';
import type { Pull, Pulls } from './sway';

/** What covers the rest is drawn a little closer than it is: a leg or a heel that touches the cloth would come through. */
const CLOSER = { Top: -18000, Trousers: -6000 };

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);
// Beyond the reach of the avatar.
const FAR_AWAY = 100;

/** The outfits that are there, on the body of the avatar, which comes dressed in its first one. */
export function createWardrobeOnBody(body: Group, avatar: Object3D) {
  const outfits = new Map<Stop, OutfitOnBody>([[COMES_WITH_THE_AVATAR, createOutfitOnBody(body, avatar)]]);
  let dressedFor: Stop = COMES_WITH_THE_AVATAR;

  return {
    /** Makes an outfit ready to be worn. Returns what takes it back. */
    hangUp: (stop: StopWithOutfit, model: Object3D) => {
      const outfit = createOutfitOnBody(body, model);
      outfits.set(stop, outfit);
      return () => {
        outfits.delete(stop);
        outfit.takeOff();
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
    /** Pulls on the clothes that are seen. */
    pull: (pulls: Pulls) => {
      for (const outfit of outfits.values()) outfit.give(pulls);
    },
    isWorn: (stop: Stop) => stop === dressedFor,
  };
}

/** The model holds a shape for each way that the cloth can be pulled, in this order: `export.py` writes them. */
function giveTo({ morphTargetInfluences: shapes }: Mesh, { left, up, front }: Pull) {
  shapes?.splice(0, shapes.length, left, up, front);
}

/** What can be seen of an outfit: the side of a plane. */
type Side = Pick<Plane, 'normal' | 'constant'>;

const ALL: Side = { normal: UP, constant: FAR_AWAY };

type OutfitOnBody = ReturnType<typeof createOutfitOnBody>;

function createOutfitOnBody(body: Group, model: Object3D) {
  const hang = hangFrom(model, body);
  // Why always one: a material that gains or loses a plane is compiled again, and the scroll would stop there.
  const plane = new Plane(UP.clone(), FAR_AWAY);
  const cutByLine = (stuff: Material) =>
    Object.assign(stuff, { side: DoubleSide, clippingPlanes: [plane], clipShadows: true });
  const ofCloth = (part: keyof typeof CLOSER) =>
    hang(part, (stuff) => Object.assign(cutByLine(stuff), { polygonOffset: true, polygonOffsetUnits: CLOSER[part] }));
  const [top, trousers] = [ofCloth('Top'), ofCloth('Trousers')];
  const meshes: Mesh[] = [...['Cap', 'Sneakers'].flatMap((part) => hang(part, cutByLine)), ...top, ...trousers];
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
    give: (pulls: Pulls) => {
      for (const mesh of top) giveTo(mesh, pulls.top);
      for (const mesh of trousers) giveTo(mesh, pulls.trousers);
    },
    takeOff: () => {
      for (const mesh of meshes) mesh.removeFromParent();
    },
  };
}
