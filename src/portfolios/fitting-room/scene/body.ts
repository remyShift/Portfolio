import { type BufferGeometry, Mesh, MeshStandardMaterial } from 'three';
import { ball, rod, SIDES, sleeve } from './garments/shapes';
import type { JointName, Skeleton } from './skeleton';

const FINGERS = [-1.5, -0.5, 0.5, 1.5];

/** A shop dummy, without a face, until the model of Rémy takes its place. */
export function createBody({ joints }: Skeleton) {
  const material = new MeshStandardMaterial({ color: '#d8cfc4', roughness: 0.55 });
  const parts: [JointName, BufferGeometry][] = [
    ['head', ball([0.36, 0.46, 0.39], [0, 0.34, 0.01])],
    [
      'head',
      sleeve([
        [0.2, -0.25],
        [0.16, -0.05],
        [0.17, 0.1],
      ]),
    ],
    ['torso', ball([0.42, 0.85, 0.3], [0, 0.72, 0])],
    ...SIDES.flatMap((side): [JointName, BufferGeometry][] => [
      [`${side}UpperArm`, rod({ radius: 0.13, length: 0.6 }, { at: [0, -0.35, 0] })],
      [`${side}Forearm`, rod({ radius: 0.095, length: 0.6 }, { at: [0, -0.35, 0] })],
      ...handOf(side),
      [`${side}Thigh`, rod({ radius: 0.2, length: 0.8 }, { at: [0, -0.48, 0] })],
      [`${side}Shin`, rod({ radius: 0.13, length: 0.8 }, { at: [0, -0.5, 0] })],
    ]),
  ];
  const meshes = parts.map(([joint, shape]) => {
    const mesh = new Mesh(shape, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    joints[joint].add(mesh);
    return mesh;
  });

  return {
    dispose: () => {
      meshes.forEach(({ geometry }) => geometry.dispose());
      material.dispose();
    },
  };
}

function handOf(side: (typeof SIDES)[number]): [JointName, BufferGeometry][] {
  const inwards = side === 'left' ? -1 : 1;
  const shapes = [
    ball([0.115, 0.15, 0.075], [0, -0.06, 0]),
    ...FINGERS.map((finger) =>
      rod(
        { radius: 0.029, length: 0.15 },
        { turn: [0.15, 0, finger * 0.12], at: [finger * 0.058, -0.23 + Math.abs(finger) * 0.014, 0.01] },
      ),
    ),
    rod({ radius: 0.032, length: 0.11 }, { turn: [0, 0, inwards * 0.8], at: [inwards * 0.14, -0.08, 0.02] }),
  ];
  return shapes.map((shape) => [`${side}Hand`, shape]);
}
