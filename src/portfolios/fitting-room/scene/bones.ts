import { Bone, Matrix3, Matrix4, Quaternion, Skeleton, Vector3 } from 'three';
import type { Cage } from '../cloth/cage';
import { AXES } from '../cloth/places';

const SIZE = new Vector3(1, 1, 1);
/** Below this, a turn cannot be seen. */
const TINY = 1e-9;
/** What keeps a point whose neighbours are all on one line from turning around it. */
const UNSURE = 1e-4;

/** A point of the cage, and the cloth around it as it fell. */
interface Around {
  /** The other points next to it, and where each was from it. */
  neighbours: { point: number; fell: Vector3 }[];
  /** From how much the cloth around it misses its turn to the turn that it misses. */
  easeToTurn: Matrix3;
}

/**
 * One bone for each point of a cage. It goes where the point goes, and turns as the cloth around it, so that the folds
 * between the points, and their light, follow. The graphics card does the rest, as for the skin of any character.
 */
export function createBones(cage: Cage) {
  const places = Array.from({ length: cage.points.length / AXES }, (_, point) =>
    new Vector3().fromArray(cage.points, AXES * point),
  );
  const around = lookAround(places, cage);
  const bones = places.map(() => new Bone());
  const skeleton = new Skeleton(
    bones,
    places.map((place) => new Matrix4().setPosition(place.clone().negate())),
  );
  const turns = places.map(() => new Quaternion());
  const place = new Vector3();

  return {
    skeleton,
    follow: (points: Float32Array) => {
      for (const [point, bone] of bones.entries()) {
        const turn = turns[point]!;
        place.fromArray(points, AXES * point);
        turnWith(turn, around[point]!, { points, place });
        bone.matrixWorld.compose(place, turn, SIZE);
      }
    },
  };
}

function lookAround(places: Vector3[], { links }: Cage): Around[] {
  const neighbours: Around['neighbours'][] = places.map(() => []);
  const remember = (from: number, to: number) =>
    neighbours[from]!.push({ point: to, fell: places[to]!.clone().sub(places[from]!) });
  for (const { from, to, isNear } of links) {
    if (!isNear) continue;
    remember(from, to);
    remember(to, from);
  }
  return neighbours.map((each) => ({ neighbours: each, easeToTurn: easeToTurnOf(each) }));
}

/** The inertia of the cloth around a point, turned over. */
function easeToTurnOf(neighbours: Around['neighbours']) {
  const inertia = new Matrix3().multiplyScalar(UNSURE);
  for (const { fell } of neighbours) {
    const { x, y, z } = fell;
    const own = new Matrix3().set(
      y * y + z * z,
      -x * y,
      -x * z,
      -x * y,
      x * x + z * z,
      -y * z,
      -x * z,
      -y * z,
      x * x + y * y,
    );
    inertia.elements.forEach((value, index) => (inertia.elements[index] = value + own.elements[index]!));
  }
  return inertia.invert();
}

const [now, then, missed] = [new Vector3(), new Vector3(), new Vector3()];
const [back, more] = [new Quaternion(), new Quaternion()];

/**
 * Turns a point as far as the cloth around it has turned. One step for each image is enough: a cloth turns little between
 * two of them (Müller and others, 2016).
 */
function turnWith(turn: Quaternion, { neighbours, easeToTurn }: Around, at: { points: Float32Array; place: Vector3 }) {
  back.copy(turn).invert();
  missed.set(0, 0, 0);
  for (const { point, fell } of neighbours) {
    now
      .fromArray(at.points, AXES * point)
      .sub(at.place)
      .applyQuaternion(back);
    missed.add(then.crossVectors(fell, now));
  }
  missed.applyMatrix3(easeToTurn);
  const angle = missed.length();
  if (angle < TINY) return;
  turn.multiply(more.setFromAxisAngle(missed.divideScalar(angle), angle)).normalize();
}
