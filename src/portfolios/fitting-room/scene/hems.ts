import { Vector3 } from 'three';
import { type Moving, springAfter } from '@/scene/spring';

/** How fast a hem comes back under what holds it. Lower, the cloth would seem wet. */
const STIFFNESS = 9;
const AXES = ['x', 'y', 'z'] as const;

interface Held {
  /** Where the limb would hold the hem if it were stiff. */
  at: Vector3;
  /** Where the weight of the cloth takes it, from there. */
  pull: Vector3;
  /** How far it can go from there. */
  slack: number;
}

/** The end of a garment: it is late on the limb that holds it. */
export function createHem() {
  const moving: Record<(typeof AXES)[number], Moving> = {
    x: { position: 0, speed: 0 },
    y: { position: 0, speed: 0 },
    z: { position: 0, speed: 0 },
  };
  const before = new Vector3();
  const offset = new Vector3();
  let isHeld = false;

  return {
    /** How far the hem is from where its limb holds it, `elapsed` seconds later. None: it is there at once. */
    follow: ({ at, pull, slack }: Held, elapsed: number): Vector3 => {
      if (!isHeld) before.copy(at);
      isHeld = true;
      for (const axis of AXES) {
        const late = { ...moving[axis], position: moving[axis].position - (at[axis] - before[axis]) };
        moving[axis] = springAfter(late, { target: pull[axis], stiffness: STIFFNESS }, elapsed || Infinity);
      }
      before.copy(at);
      offset.set(moving.x.position, moving.y.position, moving.z.position).clampLength(0, slack);
      for (const axis of AXES) moving[axis].position = offset[axis];
      return offset;
    },
  };
}

export type Hem = ReturnType<typeof createHem>;
