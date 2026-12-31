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
  const visor = place(arched(new CylinderGeometry(0.385, 0.385, 0.03, 48, 1, false, -1.3, 2.6)), {
    scale: [1, 1, 1.45],
    turn: [0.3, 0, 0],
    at: [0, 0.585, 0.12],
  });
  const button = place(new SphereGeometry(0.03, 12, 8), { at: [0, 0.87, -0.02] });
  return fabric('head', dome(0.37), visor, button);
}

/** A visor falls on both sides of the forehead. */
function arched(visor: CylinderGeometry): CylinderGeometry {
  const position = visor.getAttribute('position');
  for (let index = 0; index < position.count; index++) {
    position.setY(index, position.getY(index) - position.getX(index) ** 2 * 0.45);
  }
  visor.computeVertexNormals();
  return visor;
}
