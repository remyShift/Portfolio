import { Matrix4, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { type Cage, weaveCage } from '../cloth/cage';
import { AXES, placeIn } from '../cloth/places';
import { createSheet } from '../cloth/sheet';
import { createBones } from './bones';

const SIDE = 1;
/** A point of the cloth that none of the cage is on, and how far it is in front of it, as a fold would be. */
const FOLD = new Vector3(0.47, -0.52, 0.1);

const sheet = () => weaveCage(createSheet({ wide: SIDE, high: SIDE, step: 0.1 }), 0.2);

/** Where the whole cloth goes, at once. */
const movedBy = ({ points }: Cage, move: Matrix4) =>
  Float32Array.from({ length: points.length }, (_, index) => {
    const place = new Vector3(...placeIn(points, Math.floor(index / AXES))).applyMatrix4(move);
    return place.getComponent(index % AXES);
  });

/** Where the bone in the middle of the cloth takes what it carries. */
function carried(cage: Cage, { bones, boneInverses }: ReturnType<typeof createBones>['skeleton']) {
  const closest = bones
    .map((_, point) => ({ point, far: new Vector3(...placeIn(cage.points, point)).distanceTo(FOLD) }))
    .toSorted((one, other) => one.far - other.far)[0]!.point;
  return FOLD.clone().applyMatrix4(boneInverses[closest]!).applyMatrix4(bones[closest]!.matrixWorld);
}

describe('the bones that carry a cloth', () => {
  it('leave it as it fell as long as nothing moves', () => {
    const cage = sheet();
    const { skeleton, follow } = createBones(cage);

    follow(cage.points);

    expect(carried(cage, skeleton).distanceTo(FOLD)).toBeCloseTo(0, 5);
  });

  it('take its folds along as it turns', () => {
    const cage = sheet();
    const { skeleton, follow } = createBones(cage);
    const turn = (angle: number) => new Matrix4().makeRotationY(angle).setPosition(0.2, 0.1, 0);

    for (let image = 1; image <= 15; image++) follow(movedBy(cage, turn(Math.min(image / 10, 1))));

    expect(carried(cage, skeleton).distanceTo(FOLD.clone().applyMatrix4(turn(1)))).toBeCloseTo(0, 2);
  });
});
