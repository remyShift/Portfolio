import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { fabric, type Piece } from './piece';
import { place } from './shapes';

const HALF_TURN = Math.PI / 2;
const FULL_TURN = Math.PI * 2;

const dome = (height: number) =>
  place(new SphereGeometry(1, 40, 20, 0, FULL_TURN, 0, 1.62), { scale: [0.395, height, 0.425], at: [0, 0.5, -0.02] });

export function beanie(): Piece[] {
  const cuff = place(new TorusGeometry(0.36, 0.078, 16, 52), {
    turn: [HALF_TURN, 0, 0],
    scale: [1, 1.08, 1.5],
    at: [0, 0.56, -0.02],
  });
  return fabric('head', dome(0.43), cuff);
}

export function cap(): Piece[] {
  const visor = place(new CylinderGeometry(0.37, 0.37, 0.035, 36, 1, false, -1.15, 2.3), {
    scale: [1, 1, 1.25],
    turn: [0.16, 0, 0],
    at: [0, 0.53, 0.2],
  });
  const button = place(new SphereGeometry(0.03, 12, 8), { at: [0, 0.87, -0.02] });
  return fabric('head', dome(0.37), visor, button);
}
