import { Bone, Group, MathUtils, Quaternion, Skeleton as Bones, Vector3 } from 'three';
import type { Pose } from './poses';

export type JointName =
  | 'hips'
  | 'torso'
  | 'head'
  | 'leftUpperArm'
  | 'leftForearm'
  | 'leftHand'
  | 'rightUpperArm'
  | 'rightForearm'
  | 'rightHand'
  | 'leftThigh'
  | 'leftShin'
  | 'leftFoot'
  | 'rightThigh'
  | 'rightShin'
  | 'rightFoot';

type Place = [number, number, number];

interface Joint {
  holder: JointName | null;
  /** In the model before any pose, from the hips: the arms are away from the body, and a little bent. */
  at: Place;
  /** What hangs under it. A joint without any keeps the axes of the avatar. */
  towards?: JointName;
}

/** The avatar faces the camera: its left is on the right. */
const limbsOf = (side: 'left' | 'right') => {
  const away = ([x, y, z]: Place): Place => [side === 'left' ? x : -x, y, z];
  return {
    [`${side}UpperArm`]: { holder: 'torso', at: away([0.45, 1.223, 0.059]), towards: `${side}Forearm` },
    [`${side}Forearm`]: { holder: `${side}UpperArm`, at: away([0.917, 0.68, 0.06]), towards: `${side}Hand` },
    [`${side}Hand`]: { holder: `${side}Forearm`, at: away([1.281, 0.331, 0.577]) },
    [`${side}Thigh`]: { holder: 'hips', at: away([0.288, -0.04, -0.009]), towards: `${side}Shin` },
    [`${side}Shin`]: { holder: `${side}Thigh`, at: away([0.403, -1.257, 0.083]), towards: `${side}Foot` },
    [`${side}Foot`]: { holder: `${side}Shin`, at: away([0.531, -2.49, 0.038]) },
  };
};

/** Each joint after the one that holds it. They follow those of the model, which `models/avatar` writes. */
const JOINTS = {
  hips: { holder: null, at: [0, 0, 0] },
  torso: { holder: 'hips', at: [0, 0.1, 0] },
  head: { holder: 'torso', at: [0, 1.783, 0.125] },
  ...limbsOf('left'),
  ...limbsOf('right'),
} as Record<JointName, Joint>;
const NAMES = Object.keys(JOINTS) as JointName[];
const DOWN = new Vector3(0, -1, 0);

// In radians: what no pose changes. Arms come a little forward, and feet hang as they do in the air.
const ARM_FORWARD = -0.22;
const FOREARM_FORWARD = -0.35;
/** The shoulder of an arm held out. */
const LEVEL = 1.6;
const LEGS_APART = 0.12;
const FOOT_HANGING = 0.15;
const FOOT_OUT = 0.15;

/** The joints of the avatar, which the body and the clothes hang from. */
export function createSkeleton() {
  const root = new Group();
  const joints = Object.fromEntries(NAMES.map((name) => [name, new Bone()])) as Record<JointName, Bone>;
  NAMES.forEach((name) => {
    const { holder } = JOINTS[name];
    (holder ? joints[holder] : root).add(joints[name]);
  });
  standAsModel(joints);
  root.updateMatrixWorld(true);
  // Why here: they keep where each joint stands before any pose, which is how the model was made.
  const bones = new Bones(Object.values(joints));

  return {
    root,
    joints,
    bones,
    take: (pose: Pose) => {
      root.rotation.set(pose.tip, pose.turn, pose.lean, 'YXZ');
      joints.leftUpperArm.rotation.set(ARM_FORWARD, rollOf(pose.leftShoulder), pose.leftShoulder, 'XZY');
      joints.leftForearm.rotation.set(FOREARM_FORWARD - pose.leftElbow, 0, 0);
      joints.rightUpperArm.rotation.set(ARM_FORWARD, -rollOf(pose.rightShoulder), -pose.rightShoulder, 'XZY');
      joints.rightForearm.rotation.set(FOREARM_FORWARD - pose.rightElbow, 0, 0);
      joints.leftThigh.rotation.set(pose.leftHip, 0, LEGS_APART);
      joints.leftShin.rotation.x = pose.leftKnee;
      joints.leftFoot.rotation.set(FOOT_HANGING, FOOT_OUT, 0);
      joints.rightThigh.rotation.set(pose.rightHip, 0, -LEGS_APART);
      joints.rightShin.rotation.x = pose.rightKnee;
      joints.rightFoot.rotation.set(FOOT_HANGING, -FOOT_OUT, 0);
      joints.head.rotation.set(0, -pose.turn / 2, -pose.lean);
    },
  };
}

/** The elbow of an arm that hangs bends forwards. Once the arm is up, it bends towards the head. */
function rollOf(shoulder: number): number {
  return (MathUtils.smoothstep(shoulder, 0, LEVEL) * Math.PI) / 2;
}

/** Turns each joint so that what it holds hangs under it, where the model has it. */
function standAsModel(joints: Record<JointName, Bone>) {
  const turned = new Map<JointName | null, Quaternion>([[null, new Quaternion()]]);
  for (const name of NAMES) {
    const { holder, at, towards } = JOINTS[name];
    const back = (turned.get(holder) ?? new Quaternion()).clone().invert();
    const from = new Vector3(...(holder ? JOINTS[holder].at : [0, 0, 0]));
    const joint = joints[name];
    joint.position
      .set(...at)
      .sub(from)
      .applyQuaternion(back);
    if (towards) {
      const way = new Vector3(...JOINTS[towards].at).sub(new Vector3(...at)).normalize();
      joint.quaternion.setFromUnitVectors(DOWN, way.applyQuaternion(back));
    } else joint.quaternion.copy(back);
    turned.set(name, back.invert().multiply(joint.quaternion));
  }
}

export type Skeleton = ReturnType<typeof createSkeleton>;
