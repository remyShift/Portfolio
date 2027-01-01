import { SphereGeometry, TorusGeometry } from 'three';
import { fabric, type Piece } from './piece';
import { place } from './shapes';

const HALF_TURN = Math.PI / 2;
const FULL_TURN = Math.PI * 2;

const dome = (height: number) =>
  place(new SphereGeometry(1, 40, 20, 0, FULL_TURN, 0, 1.62), { scale: [0.255, height, 0.32], at: [0, 0.2, 0.03] });

export function beanie(): Piece[] {
  const cuff = place(new TorusGeometry(0.238, 0.045, 16, 52), {
    turn: [HALF_TURN, 0, 0],
    scale: [1, 1.5, 1.27],
    at: [0, 0.235, 0.03],
  });
  return fabric('head', dome(0.32), cuff);
}
