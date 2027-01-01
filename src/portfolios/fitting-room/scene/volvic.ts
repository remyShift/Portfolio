import { Group, MathUtils, type Object3D, SkinnedMesh, Sphere, Vector3 } from 'three';
import { STOPS } from '../stops';
import type { Moment } from '../tour';

/** Next to the size of the avatar: a little smaller than he is, for his tail to stay on a phone. */
const SIZE = 0.68;
/** From the hips of the avatar: by its legs, in front of them, on the side that the projects leave free. */
const PLACE = new Vector3(-1.95, -1.75, 1.2);
/** How much closer he comes at the career, whose words take the rest of a wide screen. */
const CLOSER = 0.55;
// Half of him, from his nose to his tail, and a little air.
const HALF_OF_HIM = 1.42;
const CAREER = STOPS.indexOf('career');
const ALL_OF_HIM = new Sphere(new Vector3(), 3);

/** How a bone goes back and forth. In radians, and in radians by second. */
interface Swing {
  reach: number;
  pace: number;
  late: number;
}

// A tail bends from its root to its end, one bone after the other. Paws paddle, each in its own time.
const SWINGS: Record<string, Swing> = {
  tail1: { reach: 0.16, pace: 1.5, late: 0 },
  tail2: { reach: 0.22, pace: 1.5, late: 0.8 },
  tail3: { reach: 0.3, pace: 1.5, late: 1.6 },
  frontLeft: { reach: 0.14, pace: 1.1, late: 0 },
  frontRight: { reach: 0.14, pace: 1.1, late: 2.2 },
  backLeft: { reach: 0.1, pace: 0.9, late: 1 },
  backRight: { reach: 0.1, pace: 0.9, late: 3.4 },
  head: { reach: 0.05, pace: 0.6, late: 0.5 },
};
/** How much more he paddles without gravity. */
const PANIC = 1.6;
// In seconds. As the avatar, he has already turned over when he starts.
const ALREADY_ADRIFT = 5;

/** Volvic, the cat of Rémy, who floats beside him and wears the same cap. */
export function createVolvic() {
  const cat = new Group();
  const hat = new Group();
  let bones: [Object3D, Swing][] = [];

  return {
    cat,
    /** What he has on his head. */
    hat,
    /** Comes in, once his model is there. Returns what takes him away. */
    arrive: (model: Object3D) => {
      bones = bonesOf(model);
      prepare(model);
      model.getObjectByName('hat')?.add(hat);
      cat.add(model);
      return () => {
        bones = [];
        hat.removeFromParent();
        cat.remove(model);
      };
    },
    /** `halfWidth` is that of the screen, in the units of the avatar. */
    float: ({ place, floating, adrift }: Moment, halfWidth: number) => {
      const astray = (pace: number) => adrift * Math.sin(pace * (floating + ALREADY_ADRIFT));
      cat.scale.setScalar(SIZE);
      cat.position.copy(PLACE);
      cat.position.x += CLOSER * MathUtils.smoothstep(1 - Math.abs(place - CAREER), 0, 1);
      cat.position.x = Math.max(cat.position.x, HALF_OF_HIM * SIZE - halfWidth);
      cat.position.y += 0.1 * Math.sin(0.9 * floating + 2) + 0.35 * astray(0.5);
      cat.rotation.set(
        0.7 * astray(0.36),
        0.12 * Math.sin(0.4 * floating) + 0.5 * astray(0.29),
        roll(floating, adrift),
      );
      for (const [bone, { reach, pace, late }] of bones)
        bone.rotation.z = reach * (1 + PANIC * adrift) * Math.sin(pace * floating - late);
    },
  };
}

function bonesOf(model: Object3D): [Object3D, Swing][] {
  return Object.entries(SWINGS).flatMap(([name, swing]) => {
    const bone = model.getObjectByName(name);
    return bone ? [[bone, swing] as [Object3D, Swing]] : [];
  });
}

function prepare(model: Object3D) {
  model.traverse((node) => {
    if (!(node instanceof SkinnedMesh)) return;
    // Why this sphere: three.js would measure him once, then miss him when he turns over.
    Object.assign(node, { boundingSphere: ALL_OF_HIM, castShadow: node.name === 'Body', receiveShadow: true });
  });
}

/** Of his whole body: a little to each side, then over his back and round again. */
function roll(floating: number, adrift: number): number {
  return 0.07 * Math.sin(0.7 * floating) + adrift * 2.4 * Math.sin(0.22 * (floating + ALREADY_ADRIFT));
}
