import { type Material, Mesh, MeshStandardMaterial, type Object3D, SkinnedMesh, Vector3 } from 'three';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { type Scan, scanAt } from '../scanner';
import { type Stop, STOPS } from '../stops';
import { type Garment, outfitAt } from '../wardrobe';
import { readAvatarModel } from './avatarModel';
import { createHanger } from './hangModel';
import { createSkeleton } from './skeleton';
import { createWardrobeOnBody } from './wardrobeOnBody';

const HIPS = 0;
const AS_IN_ITS_PICTURE = '#ffffff';

let model: Object3D;

/** The colours that can be seen over and under a height, once the avatar is dressed. */
function dress(...scans: Scan[]) {
  const skeleton = createSkeleton();
  const wardrobe = createWardrobeOnBody(skeleton, createHanger(skeleton, model));
  scans.forEach((scan) => wardrobe.wear(scan, HIPS));
  const worn: Mesh[] = [];
  skeleton.root.traverseVisible((node) => {
    if (node instanceof Mesh) worn.push(node);
  });
  const coloursAt = (height: number) =>
    worn.filter(({ material }) => isSeenAt(material as Material, height)).map(({ material }) => colourOf(material));
  return { worn, over: coloursAt(HIPS + 1), under: coloursAt(HIPS - 1) };
}

/** How far the tee reaches from the middle of the body, around a height of the model. */
function halfWidthOfTee(height: number) {
  let widest = 0;
  model.updateMatrixWorld(true);
  model.traverse((node) => {
    if (!(node instanceof SkinnedMesh) || node.name !== 'Tee') return;
    const { count } = node.geometry.getAttribute('position');
    for (let index = 0; index < count; index += 1) {
      const point = node.getVertexPosition(index, new Vector3()).applyMatrix4(node.matrixWorld);
      if (Math.abs(point.y - height) < 0.05) widest = Math.max(widest, point.x);
    }
  });
  return widest;
}

const isSeenAt = ({ clippingPlanes }: Material, height: number) =>
  (clippingPlanes ?? []).every((plane) => plane.distanceToPoint(new Vector3(0, height, 0)) > 0);

const colourOf = (material: unknown) =>
  material instanceof MeshStandardMaterial ? `#${material.color.getHexString()}` : '';

const at = (stop: Stop) => scanAt(STOPS.indexOf(stop));

describe('the clothes of the avatar', () => {
  beforeAll(async () => {
    model = await readAvatarModel();
  });

  afterEach(() => vi.restoreAllMocks());

  it('are sewn in a browser that cannot group a list by itself yet', () => {
    vi.spyOn(Map, 'groupBy').mockImplementation(() => {
      throw new TypeError('Map.groupBy is not a function');
    });

    expect(dress(at('name')).over).toContain(AS_IN_ITS_PICTURE);
  });

  it('fall from the chest, without a belly that pushes the tee out', () => {
    const waist = halfWidthOfTee(0.2);
    const hem = halfWidthOfTee(-0.25);

    expect(waist).toBeGreaterThan(0);
    expect(hem - waist).toBeGreaterThan(0.1);
  });

  it.each(STOPS)('are those of the stop, from head to toe: %s', (stop) => {
    const { over, under } = dress(at(stop));

    const garments: Garment[] = Object.values(outfitAt(stop));

    for (const { color, isPrinted } of garments) {
      const drawn = isPrinted ? AS_IN_ITS_PICTURE : color;
      expect(over).toContain(drawn);
      expect(under).toContain(drawn);
    }
  });

  it('carry their own prints at his name, and a plain colour where the same cut is worn again', () => {
    const printsAt = (stop: Stop) =>
      dress(at(stop)).worn.filter(({ material }) => material instanceof MeshStandardMaterial && material.map).length;

    expect(printsAt('name')).toBe(Object.keys(outfitAt('name')).length);
    expect(printsAt('kasten')).toBe(0);
  });

  it('are the next ones over the line of the scanner, and still the ones before under it', () => {
    const { over, under } = dress(scanAt(STOPS.indexOf('kasten') + 0.5));

    expect(over).toContain(outfitAt('e-commerce').top.color);
    expect(over).not.toContain(outfitAt('kasten').top.color);
    expect(under).toContain(outfitAt('kasten').trousers.color);
    expect(under).not.toContain(outfitAt('e-commerce').trousers.color);
  });

  it('leave nothing of the outfit before once the line has gone', () => {
    const { over, under } = dress(scanAt(STOPS.indexOf('kasten') + 0.5), at('e-commerce'));

    expect([...over, ...under]).not.toContain(outfitAt('kasten').top.color);
    expect(under).toContain(outfitAt('e-commerce').trousers.color);
  });
});
