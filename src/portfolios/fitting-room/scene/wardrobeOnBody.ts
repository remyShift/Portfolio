import { type BufferGeometry, DoubleSide, Mesh, MeshStandardMaterial, Plane, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Scan } from '../scanner';
import { type Stop, STOPS } from '../stops';
import { type Outfit, outfitAt } from '../wardrobe';
import { beanie, cap } from './garments/headwear';
import { hoodie } from './garments/hoodie';
import type { Piece } from './garments/piece';
import { sneakers } from './garments/shoes';
import { puffer } from './garments/puffer';
import { tee } from './garments/tee';
import { baggy } from './garments/trousers';
import type { JointName, Skeleton } from './skeleton';

type Cut = Outfit[keyof Outfit]['cut'];

const PATTERNS: Record<Cut, { cut: () => Piece[]; roughness: number }> = {
  beanie: { cut: beanie, roughness: 0.95 },
  cap: { cut: cap, roughness: 0.8 },
  puffer: { cut: puffer, roughness: 0.38 },
  hoodie: { cut: hoodie, roughness: 0.95 },
  tee: { cut: tee, roughness: 0.92 },
  baggy: { cut: baggy, roughness: 0.9 },
  sneakers: { cut: sneakers, roughness: 0.5 },
};
const TRIM_COLOUR = '#f4f4f2';

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);
// Beyond the reach of the avatar.
const FAR_AWAY = 100;

/** Every outfit of the visit, on the joints of one avatar. */
export function createWardrobeOnBody({ joints }: Skeleton) {
  const patterns = createPatterns();
  const outfits = STOPS.map((stop) => createOutfitOnBody(stop, patterns.partsOf));
  outfits.forEach(({ meshes }) => meshes.forEach(({ joint, mesh }) => joints[joint].add(mesh)));

  return {
    /** Dresses the avatar as the scanner says, with its line at a height of the scene. */
    wear: (scan: Scan, height: number) => {
      for (const outfit of outfits) {
        if (outfit.stop === scan.worn) outfit.show(scan.phase === 'off' ? ALL : { normal: DOWN, constant: height });
        else if (scan.phase === 'scanning' && outfit.stop === scan.next) outfit.show({ normal: UP, constant: -height });
        else outfit.hide();
      }
    },
    dispose: () => {
      patterns.dispose();
      outfits.forEach((outfit) => outfit.dispose());
    },
  };
}

/** What can be seen of an outfit: the side of a plane. */
type Side = Pick<Plane, 'normal' | 'constant'>;

const ALL: Side = { normal: UP, constant: FAR_AWAY };

interface Part {
  joint: JointName;
  stuff: Piece['stuff'];
  shape: BufferGeometry;
}

/** The clothes that share a cut share its shapes: only their colour changes. */
function createPatterns() {
  const cutOut = new Map<Cut, Part[]>();
  return {
    partsOf: (cut: Cut) => {
      const parts = cutOut.get(cut) ?? sew(PATTERNS[cut].cut());
      cutOut.set(cut, parts);
      return parts;
    },
    dispose: () => [...cutOut.values()].flat().forEach(({ shape }) => shape.dispose()),
  };
}

/** One shape for all that moves together in the same stuff: the fewer there are, the faster a phone draws them. */
function sew(pieces: Piece[]): Part[] {
  // Why not Map.groupBy: Safari has it since 17.4 only.
  const seams = new Map<string, Piece[]>();
  for (const piece of pieces) {
    const seam = `${piece.joint} ${piece.stuff}`;
    seams.set(seam, [...(seams.get(seam) ?? []), piece]);
  }
  return [...seams.values()].flatMap((together) => {
    const [first] = together;
    const shapes = together.map(({ shape }) => shape);
    const merged = mergeGeometries(shapes);
    shapes.forEach((shape) => shape.dispose());
    return first ? [{ joint: first.joint, stuff: first.stuff, shape: merged }] : [];
  });
}

function createOutfitOnBody(stop: Stop, partsOf: (cut: Cut) => Part[]) {
  // Why always one: a material that gains or loses a plane is compiled again, and the scroll would stop there.
  const plane = new Plane(UP.clone(), FAR_AWAY);
  const stuffOf = (color: string, roughness: number) =>
    new MeshStandardMaterial({ color, roughness, side: DoubleSide, clippingPlanes: [plane], clipShadows: true });
  const trim = stuffOf(TRIM_COLOUR, 0.6);

  const { headwear, top, trousers, shoes } = outfitAt(stop);
  const meshes = [headwear, top, trousers, shoes].flatMap(({ cut, color }) => {
    const fabric = stuffOf(color, PATTERNS[cut].roughness);
    return partsOf(cut).map(({ joint, stuff, shape }) => {
      const mesh = new Mesh(shape, stuff === 'trim' ? trim : fabric);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return { joint, mesh };
    });
  });

  return {
    stop,
    meshes,
    show: ({ normal, constant }: Side) => {
      plane.set(normal, constant);
      for (const { mesh } of meshes) mesh.visible = true;
    },
    hide: () => {
      for (const { mesh } of meshes) mesh.visible = false;
    },
    dispose: () => new Set(meshes.map(({ mesh }) => mesh.material)).forEach((material) => material.dispose()),
  };
}
