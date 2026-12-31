import { fabric, type Piece } from './piece';
import { ball, folds, SIDES, sleeve } from './shapes';

export function baggy(): Piece[] {
  const waist = ball([0.52, 0.36, 0.42], [0, 0, 0]);
  const legs = SIDES.flatMap((side) => [
    ...fabric(
      `${side}Thigh`,
      ball([0.34, 0.32, 0.36], [0, 0, 0]),
      sleeve(
        [
          [0.33, 0.12],
          [0.37, -0.2],
          [0.37, -0.6],
          [0.345, -1.02],
        ],
        folds({ depth: 0.055, pitch: 4 }),
      ),
    ),
    ...fabric(
      `${side}Shin`,
      ball([0.335, 0.31, 0.335], [0, 0, 0]),
      sleeve(
        [
          [0.335, 0.05],
          [0.37, -0.25],
          [0.39, -0.6],
          [0.385, -0.86],
          [0.32, -0.98],
          [0.26, -1.02],
        ],
        folds({ depth: 0.075, pitch: 6 }),
      ),
    ),
  ]);
  return [...fabric('hips', waist), ...legs];
}
