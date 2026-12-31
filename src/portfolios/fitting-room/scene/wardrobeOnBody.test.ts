import { type Material, Mesh, MeshStandardMaterial, type Object3D, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type Scan, scanAt } from '../scanner';
import { type Stop, STOPS } from '../stops';
import { outfitAt } from '../wardrobe';
import { createSkeleton } from './skeleton';
import { createWardrobeOnBody } from './wardrobeOnBody';

const HIPS = 0;

/** The colours that can be seen over and under a height, once the avatar is dressed. */
function dress(...scans: Scan[]) {
  const skeleton = createSkeleton();
  const wardrobe = createWardrobeOnBody(skeleton);
  scans.forEach((scan) => wardrobe.wear(scan, HIPS));
  const worn: Mesh[] = [];
  skeleton.root.traverseVisible((node) => {
    if (node instanceof Mesh) worn.push(node);
  });
  const coloursAt = (height: number) =>
    worn.filter(({ material }) => isSeenAt(material as Material, height)).map(({ material }) => colourOf(material));
  return { over: coloursAt(HIPS + 1), under: coloursAt(HIPS - 1) };
}

const isSeenAt = ({ clippingPlanes }: Material, height: number) =>
  (clippingPlanes ?? []).every((plane) => plane.distanceToPoint(new Vector3(0, height, 0)) > 0);

const colourOf = (material: unknown) =>
  material instanceof MeshStandardMaterial ? `#${material.color.getHexString()}` : '';

const at = (stop: Stop) => scanAt(STOPS.indexOf(stop));

describe('the clothes of the avatar', () => {
  afterEach(() => vi.restoreAllMocks());

  it('are sewn in a browser that cannot group a list by itself yet', () => {
    vi.spyOn(Map, 'groupBy').mockImplementation(() => {
      throw new TypeError('Map.groupBy is not a function');
    });

    expect(dress(at('name')).over).toContain(outfitAt('name').top.color);
  });

  it.each(STOPS)('are those of the stop, from head to toe: %s', (stop) => {
    const { over, under } = dress(at(stop));

    for (const { color } of Object.values(outfitAt(stop))) {
      expect(over).toContain(color);
      expect(under).toContain(color);
    }
  });

  it('leave the arms bare under a t-shirt', () => {
    const skeleton = createSkeleton();
    createWardrobeOnBody(skeleton).wear(at('name'), HIPS);

    const { leftUpperArm, leftForearm } = skeleton.joints;
    const isDressed = (joint: Object3D) => joint.children.some((part) => part instanceof Mesh && part.visible);

    expect(isDressed(leftUpperArm)).toBe(true);
    expect(isDressed(leftForearm)).toBe(false);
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
