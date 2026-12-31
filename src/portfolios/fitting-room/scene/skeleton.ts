import { Bone, Group, Skeleton as Bones } from 'three';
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

/** Where each joint starts, from the one that holds it. The avatar faces the camera: its left is on the right. */
const JOINTS: Record<JointName, { holder: JointName | null; at: [number, number, number] }> = {
  hips: { holder: null, at: [0, 0, 0] },
  torso: { holder: 'hips', at: [0, 0.1, 0] },
  head: { holder: 'torso', at: [0, 1.7, 0] },
  leftUpperArm: { holder: 'torso', at: [0.55, 1.3, 0] },
  leftForearm: { holder: 'leftUpperArm', at: [0, -0.7, 0] },
  leftHand: { holder: 'leftForearm', at: [0, -0.68, 0] },
  rightUpperArm: { holder: 'torso', at: [-0.55, 1.3, 0] },
  rightForearm: { holder: 'rightUpperArm', at: [0, -0.7, 0] },
  rightHand: { holder: 'rightForearm', at: [0, -0.68, 0] },
  leftThigh: { holder: 'hips', at: [0.26, -0.04, 0] },
  leftShin: { holder: 'leftThigh', at: [0, -0.98, 0] },
  leftFoot: { holder: 'leftShin', at: [0, -1.0, 0] },
  rightThigh: { holder: 'hips', at: [-0.26, -0.04, 0] },
  rightShin: { holder: 'rightThigh', at: [0, -0.98, 0] },
  rightFoot: { holder: 'rightShin', at: [0, -1.0, 0] },
};

// In radians: what no pose changes. Arms come a little forward, and feet hang as they do in the air.
const ARM_FORWARD = -0.22;
const FOREARM_FORWARD = -0.35;
const LEGS_APART = 0.12;
const FOOT_HANGING = 0.35;
const FOOT_OUT = 0.3;

/** The joints of the avatar, which the body and the clothes hang from. */
export function createSkeleton() {
  const root = new Group();
  const joints = Object.fromEntries(Object.keys(JOINTS).map((name) => [name, new Bone()])) as Record<JointName, Bone>;
  for (const [name, { holder, at }] of Object.entries(JOINTS)) {
    const joint = joints[name as JointName];
    joint.position.set(...at);
    (holder ? joints[holder] : root).add(joint);
  }
  root.updateMatrixWorld(true);
  // Why here: they keep where each joint stands before any pose, which is how the model was made.
  const bones = new Bones(Object.values(joints));

  return {
    root,
    joints,
    bones,
    take: (pose: Pose) => {
      root.rotation.set(pose.tip, pose.turn, pose.lean, 'YXZ');
      joints.leftUpperArm.rotation.set(ARM_FORWARD, 0, pose.leftShoulder);
      joints.leftForearm.rotation.set(FOREARM_FORWARD, 0, pose.leftElbow);
      joints.rightUpperArm.rotation.set(ARM_FORWARD, 0, -pose.rightShoulder);
      joints.rightForearm.rotation.set(FOREARM_FORWARD, 0, -pose.rightElbow);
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

export type Skeleton = ReturnType<typeof createSkeleton>;
