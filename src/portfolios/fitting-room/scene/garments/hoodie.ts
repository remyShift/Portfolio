import { TorusGeometry } from 'three';
import { fabric, type Piece, trim } from './piece';
import { ball, CHEST_DEPTH, folds, place, rod, SIDES, sleeve } from './shapes';

export function hoodie(): Piece[] {
  return [...chest(), ...sleeves()];
}

function chest(): Piece[] {
  const chest = place(
    sleeve(
      [
        [0.46, -0.14],
        [0.54, -0.08],
        [0.58, 0.04],
        [0.65, 0.4],
        [0.68, 0.85],
        [0.66, 1.2],
        [0.48, 1.47],
        [0.2, 1.6],
      ],
      folds({ depth: 0.028, pitch: 5 }),
    ),
    { scale: [1, 1, CHEST_DEPTH] },
  );
  const hood = place(new TorusGeometry(0.3, 0.15, 18, 40), { turn: [1.25, 0, 0], at: [0, 1.54, -0.05] });
  const pocket = ball([0.36, 0.2, 0.13], [0, 0.34, 0.44]);
  const laces = [-0.1, 0.1].map((x) =>
    rod({ radius: 0.014, length: 0.34 }, { turn: [-0.14, 0, 0], at: [x, 1.14, 0.57] }),
  );
  return [...fabric('torso', chest, hood, pocket), ...trim('torso', ...laces)];
}

function sleeves(): Piece[] {
  return SIDES.flatMap((side) => [
    ...fabric(
      `${side}UpperArm`,
      ball([0.26, 0.26, 0.26], [0, -0.02, 0]),
      sleeve(
        [
          [0.24, 0.08],
          [0.255, -0.2],
          [0.25, -0.5],
          [0.225, -0.74],
        ],
        folds({ depth: 0.07, pitch: 7 }),
      ),
    ),
    ...fabric(
      `${side}Forearm`,
      ball([0.232, 0.232, 0.232], [0, 0, 0]),
      sleeve(
        [
          [0.225, 0.06],
          [0.24, -0.2],
          [0.23, -0.45],
          [0.17, -0.58],
          [0.145, -0.67],
        ],
        folds({ depth: 0.08, pitch: 8 }),
      ),
    ),
  ]);
}
