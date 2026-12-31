import { fabric, type Piece, trim } from './piece';
import { ball, CHEST_DEPTH, place, quilting, rod, SIDES, sleeve } from './shapes';

export function puffer(): Piece[] {
  return [...chest(), ...sleeves()];
}

function chest(): Piece[] {
  const down = quilting({ depth: 0.13, row: 0.29 });
  const chest = place(
    sleeve(
      [
        [0.45, -0.14],
        [0.64, -0.06],
        [0.7, 0.35],
        [0.74, 0.85],
        [0.71, 1.2],
        [0.52, 1.46],
        [0.36, 1.56],
      ],
      down,
    ),
    { scale: [1, 1, CHEST_DEPTH] },
  );
  const collar = place(
    sleeve([
      [0.36, 1.48],
      [0.4, 1.58],
      [0.38, 1.72],
      [0.3, 1.78],
    ]),
    {
      scale: [1, 1, CHEST_DEPTH + 0.15],
    },
  );
  const zip = rod({ radius: 0.018, length: 1.4 }, { turn: [-0.02, 0, 0], at: [0, 0.72, 0.6] });
  return [...fabric('torso', chest, collar), ...trim('torso', zip)];
}

function sleeves(): Piece[] {
  return SIDES.flatMap((side) => [
    ...fabric(
      `${side}UpperArm`,
      ball([0.3, 0.27, 0.29], [0, 0, 0]),
      sleeve(
        [
          [0.29, 0.06],
          [0.3, -0.3],
          [0.28, -0.72],
        ],
        quilting({ depth: 0.16, row: 0.24 }),
      ),
    ),
    ...fabric(
      `${side}Forearm`,
      ball([0.25, 0.23, 0.25], [0, 0, 0]),
      sleeve(
        [
          [0.27, 0.04],
          [0.27, -0.3],
          [0.23, -0.56],
          [0.15, -0.66],
        ],
        quilting({ depth: 0.16, row: 0.22 }),
      ),
    ),
  ]);
}
