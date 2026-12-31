import { fabric, type Piece, trim } from './piece';
import { ball, rod, SIDES, sleeve } from './shapes';

const LYING = Math.PI / 2;
const LACES = 4;

export function sneakers(): Piece[] {
  return SIDES.flatMap((side) => {
    const upper = [
      ball([0.235, 0.17, 0.34], [0, -0.2, 0.36]),
      ball([0.215, 0.24, 0.34], [0, -0.14, 0.12]),
      ball([0.21, 0.26, 0.22], [0, -0.13, -0.08]),
      sleeve([
        [0.2, -0.1],
        [0.19, 0.04],
        [0.21, 0.12],
      ]),
    ];
    const sole = rod({ radius: 0.25, length: 0.52 }, { turn: [LYING, 0, 0], scale: [1, 1, 0.42], at: [0, -0.31, 0.2] });
    const laces = Array.from({ length: LACES }, (_, row) =>
      rod({ radius: 0.018, length: 0.17 }, { turn: [0, 0, LYING], at: [0, 0.07 - row * 0.042, 0.29 + row * 0.075] }),
    );
    return [...fabric(`${side}Foot`, ...upper), ...trim(`${side}Foot`, sole, ...laces)];
  });
}
