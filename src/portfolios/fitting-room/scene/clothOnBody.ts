import {
  type BufferAttribute,
  Float32BufferAttribute,
  type InterleavedBufferAttribute,
  type Material,
  Matrix4,
  type Mesh,
  SkinnedMesh,
  Sphere,
  Uint16BufferAttribute,
  Vector3,
} from 'three';
import { type Cage, HOLDERS, weaveCage } from '../cloth/cage';
import { createCloth, type Push } from '../cloth/cloth';
import { type GarmentPart, heldAt } from '../cloth/held';
import { placeIn } from '../cloth/places';
import type { Wall } from '../cloth/walls';
import { createBones } from './bones';

/** How far the points that move a garment are from each other, in the units of the avatar. */
const SPACING = 0.13;
/** Around the avatar, with room for what its clothes do. */
const REACH = new Sphere(new Vector3(), 4);
/** What the model says of the body under each point of a garment: `export.py` writes it. */
const WALL = '_wall';

interface Garment {
  part: GarmentPart;
  stuff: Material;
}

export const isCloth = ({ geometry }: Mesh) => geometry.hasAttribute(WALL);

/** A garment of a model that moves as a cloth: a light cage is computed, and carries all of its points. */
export function createClothOnBody({ geometry: fallen }: Mesh, { part, stuff }: Garment) {
  const position = fallen.getAttribute('position');
  const cage = weaveCage({ points: position.array, triangles: fallen.index?.array ?? [] }, SPACING);
  const walls = wallsUnder(cage, fallen.getAttribute(WALL));
  const cloth = createCloth(cage, {
    hold: (point) => heldAt(part, { height: placeIn(cage.points, point)[1], away: walls[point]?.away ?? 0 }),
    wall: (point) => walls[point],
  });
  const { skeleton, follow } = createBones(cage);

  fallen.setAttribute('skinIndex', new Uint16BufferAttribute(cage.holders, HOLDERS));
  fallen.setAttribute('skinWeight', new Float32BufferAttribute(cage.shares, HOLDERS));
  const mesh = new SkinnedMesh(fallen, stuff);
  mesh.bindMode = 'detached';
  mesh.bind(skeleton, new Matrix4());
  mesh.boundingSphere = REACH;
  follow(cloth.points);

  return {
    mesh,
    follow: (push: Push, elapsed: number) => {
      cloth.follow(push, elapsed);
      follow(cloth.points);
    },
  };
}

export type ClothOnBody = ReturnType<typeof createClothOnBody>;

/** What is under each point of a cage. It stops as soon as the closest of the points that follow it would touch him. */
function wallsUnder({ isOn, holders }: Cage, walls: BufferAttribute | InterleavedBufferAttribute): Wall[] {
  const closest = Array.from(isOn, (point) => walls.getW(point));
  for (let point = 0; point < walls.count; point++) {
    const strongest = holders[HOLDERS * point] ?? 0;
    closest[strongest] = Math.min(closest[strongest] ?? 0, walls.getW(point));
  }
  return Array.from(isOn, (point, index) => ({
    out: [walls.getX(point), walls.getY(point), walls.getZ(point)],
    away: closest[index] ?? 0,
  }));
}
