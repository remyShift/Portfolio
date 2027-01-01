import { type Stop, STOPS } from '../stops';
import type { Moment } from '../tour';

/** How far each joint of the avatar is turned, in radians. Arms open sideways, legs swing forward and back. */
export interface Pose {
  leftShoulder: number;
  leftElbow: number;
  rightShoulder: number;
  rightElbow: number;
  leftHip: number;
  leftKnee: number;
  rightHip: number;
  rightKnee: number;
  /** Of the whole body, to its left. */
  lean: number;
  /** Of the whole body, around itself. */
  turn: number;
  /** Of the whole body, forwards. */
  tip: number;
}

type Joint = keyof Pose;

/** The shoulder of an arm held out. Higher, its sleeve would tear: the elbow does the rest. */
export const LEVEL = 1.6;

// Arms: 0 hangs along the body, and LEVEL is the highest that a shoulder goes.
// Hips: under 0, the thigh comes forward.
// Why not to change one alone: the clothes of a stop fell in its pose, and their folds are those of it.
const POSES: Record<Stop, Pose> = {
  name: pose({ arms: [1.2, 1.5, 0.75, 0.9], legs: [-0.45, 0.95, -0.05, 0.5], body: [0.12, -0.28] }),
  kasten: pose({ arms: [0.55, 1.75, 0.7, 1.25], legs: [-1.15, 1.6, -0.25, 0.4], body: [-0.14, 0.3] }),
  'e-commerce': pose({ arms: [1.45, 1.3, 1.5, 0.45], legs: [-0.35, 1.15, -1.05, 1.5], body: [0.18, -0.4] }),
  kicksfolio: pose({ arms: [1.5, 1.15, 0.5, 1.4], legs: [-0.2, 0.5, -1.25, 1.75], body: [-0.2, 0.35] }),
  'drumn-learn': pose({ arms: [1.5, 1.6, 1.5, 1.7], legs: [-0.9, 1.5, -0.95, 1.45], body: [0.02, -0.12] }),
  enigma: pose({ arms: [0.6, 0.5, 1.5, 1.2], legs: [-1.35, 1.5, 0.3, 0.85], body: [0.24, 0.4] }),
  career: pose({ arms: [0.28, 0.25, 0.28, 0.25], legs: [-0.08, 0.18, -0.02, 0.12], body: [0, -0.3] }),
  contact: pose({ arms: [0.32, 0.3, 1.5, 1.2], legs: [-0.05, 0.2, -0.25, 0.65], body: [0.05, 0.1] }),
};

interface Limbs {
  /** Left shoulder and elbow, then right. */
  arms: [number, number, number, number];
  /** Left hip and knee, then right. */
  legs: [number, number, number, number];
  /** Lean, then turn. */
  body: [number, number];
}

function pose({ arms, legs, body }: Limbs): Pose {
  const [leftShoulder, leftElbow, rightShoulder, rightElbow] = arms;
  const [leftHip, leftKnee, rightHip, rightKnee] = legs;
  const [lean, turn] = body;
  return {
    leftShoulder,
    leftElbow,
    rightShoulder,
    rightElbow,
    leftHip,
    leftKnee,
    rightHip,
    rightKnee,
    lean,
    turn,
    tip: 0,
  };
}

/** How a joint drifts as the avatar floats. */
interface Sway {
  /** In radians. */
  reach: number;
  /** In radians by second. None is a multiple of another, so that the avatar never repeats itself. */
  pace: number;
  /** How much further it goes without gravity, in radians. Little for a limb: clothes tear far from the pose they fell in. */
  astray: number;
}

const SWAYS: Record<Joint, Sway> = {
  leftShoulder: { reach: 0.08, pace: 0.9, astray: 0.2 },
  leftElbow: { reach: 0.09, pace: 1.13, astray: 0.3 },
  rightShoulder: { reach: 0.08, pace: 0.79, astray: 0.2 },
  rightElbow: { reach: 0.09, pace: 1.03, astray: 0.3 },
  leftHip: { reach: 0.07, pace: 0.71, astray: 0.1 },
  leftKnee: { reach: 0.08, pace: 0.83, astray: 0.15 },
  rightHip: { reach: 0.07, pace: 0.76, astray: 0.1 },
  rightKnee: { reach: 0.08, pace: 0.94, astray: 0.15 },
  lean: { reach: 0.03, pace: 0.41, astray: 0.85 },
  turn: { reach: 0.18, pace: 0.35, astray: 0.6 },
  tip: { reach: 0, pace: 0.37, astray: 0.7 },
};
// In seconds. The avatar has already lost its balance when it starts, so that it shows on a still image too.
const ALREADY_ADRIFT = 5;

const JOINTS = Object.keys(SWAYS) as Joint[];

/** How the avatar holds itself: the pose of a stop, or on its way to the next one, and what floating adds. */
export function poseAt({ place, floating, adrift }: Moment): Pose {
  const reached = Math.min(Math.max(place, 0), STOPS.length - 1);
  const passed = Math.floor(reached);
  const from = poseNumber(passed);
  const to = poseNumber(passed + 1);
  const way = ease(reached - passed);

  const turned = { ...from };
  for (const joint of JOINTS) {
    const { reach, pace, astray } = SWAYS[joint];
    turned[joint] += (to[joint] - from[joint]) * way + reach * Math.sin(pace * floating);
    turned[joint] += adrift * astray * Math.sin(pace * (floating + ALREADY_ADRIFT));
  }
  turned.leftShoulder = Math.min(turned.leftShoulder, LEVEL);
  turned.rightShoulder = Math.min(turned.rightShoulder, LEVEL);
  return turned;
}

function poseNumber(number: number): Pose {
  return POSES[STOPS[number] ?? 'contact'];
}

/** Slow at both ends. */
function ease(way: number): number {
  return way * way * (3 - 2 * way);
}
