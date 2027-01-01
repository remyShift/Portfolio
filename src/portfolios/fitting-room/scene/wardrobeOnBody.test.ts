import { Group, type Material, Mesh, type MeshStandardMaterial, type Object3D, SkinnedMesh, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { scanAt } from '../scanner';
import { type Stop, STOPS } from '../stops';
import { modelOfOutfit, STOPS_WITH_OUTFIT, type StopWithOutfit } from '../wardrobe';
import { readAvatarModel, readModel } from './avatarModel';
import { poseAt } from './poses';
import { createSkeleton } from './skeleton';
import { createWardrobeOnBody } from './wardrobeOnBody';

const HIPS = 0;
const FROM_HEAD_TO_TOE = ['Cap', 'Sneakers', 'Top', 'Trousers'];

let avatar: Object3D;
let outfits: Map<StopWithOutfit, Object3D>;

/** An avatar, what it can be dressed in, and which parts of whose outfit are seen over and under its hips. */
function setUp() {
  const skeleton = createSkeleton();
  const hatOfVolvic = new Group();
  const wardrobe = createWardrobeOnBody(skeleton, avatar, hatOfVolvic);
  const putAway = new Map<StopWithOutfit, () => void>();
  const ownerOf = new Map<unknown, Stop>();
  [['name', avatar] as const, ...outfits].forEach(([stop, model]) =>
    model.traverse((node) => node instanceof Mesh && ownerOf.set(node.geometry, stop)),
  );
  const seenAt = (height: number) => {
    const seen: { stop: Stop | undefined; part: string }[] = [];
    skeleton.root.traverseVisible((node) => {
      if (node instanceof Mesh && isSeenAt(node.material as Material, height))
        seen.push({ stop: ownerOf.get(node.geometry), part: partOf(node) });
    });
    return seen;
  };
  const stuffOf = (part: string) => {
    let found: MeshStandardMaterial | undefined;
    skeleton.root.traverseVisible((node) => {
      if (node instanceof Mesh && partOf(node) === part) found = node.material as MeshStandardMaterial;
    });
    return found;
  };
  const wornAt = (height: number) => [...new Set(seenAt(height).map(({ stop }) => stop))];
  return {
    bring: (...stops: StopWithOutfit[]) =>
      stops.forEach((stop) => putAway.set(stop, wardrobe.hangUp(stop, outfits.get(stop) as Object3D))),
    putAway: (stop: StopWithOutfit) => putAway.get(stop)?.(),
    wearAt: (stop: Stop, way = 0) => wardrobe.wear(scanAt(STOPS.indexOf(stop) + way), HIPS),
    parts: () => [...new Set(seenAt(HIPS + 1).map(({ part }) => part))].toSorted(),
    stuffOf,
    /** Whose caps Volvic has on his head, at a height of the scene. */
    hatsAt: (height: number) =>
      hatOfVolvic.children
        .filter((cap) => cap instanceof Mesh && cap.visible && isSeenAt(cap.material as Material, height))
        .map((cap) => ownerOf.get((cap as Mesh).geometry)),
    relief: (part: string) => stuffOf(part)?.normalMap?.source,
    over: () => wornAt(HIPS + 1),
    under: () => wornAt(HIPS - 1),
  };
}

const partOf = ({ name }: Mesh) => name.split('_')[0] ?? '';

const isSeenAt = ({ clippingPlanes }: Material, height: number) =>
  (clippingPlanes ?? []).every((plane) => plane.distanceToPoint(new Vector3(0, height, 0)) > 0);

/** How far forwards the top reaches around a height of the avatar, in the pose of its stop. */
function reachOfTop(stop: StopWithOutfit, height: number) {
  const skeleton = createSkeleton();
  const hatOfVolvic = new Group();
  const wardrobe = createWardrobeOnBody(skeleton, avatar, hatOfVolvic);
  wardrobe.hangUp(stop, outfits.get(stop) as Object3D);
  wardrobe.wear(scanAt(STOPS.indexOf(stop)), HIPS);
  skeleton.take(poseAt({ place: STOPS.indexOf(stop), floating: 0, adrift: 0 }));
  skeleton.root.rotation.set(0, 0, 0);
  skeleton.root.updateMatrixWorld(true);
  let reach = -Infinity;
  skeleton.root.traverseVisible((node) => {
    if (!(node instanceof SkinnedMesh) || partOf(node) !== 'Top') return;
    const { count } = node.geometry.getAttribute('position');
    for (let index = 0; index < count; index += 1) {
      const point = node.getVertexPosition(index, new Vector3()).applyMatrix4(node.matrixWorld);
      if (Math.abs(point.y - height) < 0.05 && Math.abs(point.x) < 0.3) reach = Math.max(reach, point.z);
    }
  });
  return reach;
}

describe('the clothes of the avatar', () => {
  beforeAll(async () => {
    avatar = await readAvatarModel();
    outfits = new Map(
      await Promise.all(STOPS_WITH_OUTFIT.map(async (stop) => [stop, await readModel(modelOfOutfit(stop))] as const)),
    );
  });

  it.each(['career', 'contact'] as const)(
    'fall from the chest, without a belly that pushes the top out: %s',
    (stop) => {
      const [chest, waist] = [0.95, 0.2].map((height) => reachOfTop(stop, height));

      expect(chest).toBeGreaterThan(0);
      expect((waist ?? Infinity) - (chest ?? 0)).toBeLessThan(0.15);
    },
  );

  it.each(STOPS)('are those of the stop, from head to toe: %s', (stop) => {
    const { bring, wearAt, parts, over, under } = setUp();

    bring(...STOPS_WITH_OUTFIT);
    wearAt(stop);

    expect(over()).toEqual([stop]);
    expect(under()).toEqual([stop]);
    expect(parts()).toEqual(FROM_HEAD_TO_TOE);
  });

  it('are the next ones over the line of the scanner, and still the ones before under it', () => {
    const { bring, wearAt, over, under } = setUp();

    bring('kasten', 'e-commerce');
    wearAt('kasten', 0.5);

    expect(over()).toEqual(['e-commerce']);
    expect(under()).toEqual(['kasten']);
  });

  it('put the same cap on Volvic, which the line of the scanner changes as it goes over him', () => {
    const { bring, wearAt, hatsAt } = setUp();
    bring('kasten', 'e-commerce');

    wearAt('kasten');
    expect(hatsAt(HIPS)).toEqual(['kasten']);
    wearAt('kasten', 0.5);

    expect(hatsAt(HIPS + 1)).toEqual(['e-commerce']);
    expect(hatsAt(HIPS - 1)).toEqual(['kasten']);
  });

  it('leave nothing of the outfit before once the line has gone', () => {
    const { bring, wearAt, over, under } = setUp();

    bring('kasten', 'e-commerce');
    wearAt('kasten', 0.5);
    wearAt('e-commerce');

    expect([...over(), ...under()]).toEqual(['e-commerce', 'e-commerce']);
  });

  it('stay on until the next ones have come', () => {
    const { bring, wearAt, over, under } = setUp();

    bring('kasten');
    wearAt('kasten');
    wearAt('e-commerce');

    expect([...over(), ...under()]).toEqual(['kasten', 'kasten']);
  });

  it('are those that the avatar came in when what it wore is put away', () => {
    const { bring, putAway, wearAt, over } = setUp();

    bring('kasten');
    wearAt('kasten');
    putAway('kasten');
    wearAt('enigma');

    expect(over()).toEqual(['name']);
  });

  it.each(STOPS)('have the folds they fell in, at the stop %s', (stop) => {
    const { bring, wearAt, relief } = setUp();

    bring(...STOPS_WITH_OUTFIT);
    wearAt(stop);

    expect(relief('Top')).toBeTruthy();
    expect(relief('Trousers')).toBeTruthy();
    expect(relief('Top')).not.toBe(relief('Trousers'));
  });

  it('let nothing through as he bends: a leg under the top, a heel under the trousers', () => {
    const { bring, wearAt, stuffOf } = setUp();

    bring(...STOPS_WITH_OUTFIT);
    wearAt('kicksfolio');
    const [top, trousers] = [stuffOf('Top'), stuffOf('Trousers')];

    expect([top, trousers]).toMatchObject([{ polygonOffset: true }, { polygonOffset: true }]);
    expect(trousers?.polygonOffsetUnits).toBeLessThan(0);
    expect(top?.polygonOffsetUnits).toBeLessThan(trousers?.polygonOffsetUnits ?? -Infinity);
  });
});
