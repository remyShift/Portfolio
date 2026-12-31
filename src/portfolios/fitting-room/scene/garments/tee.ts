import { TorusGeometry } from 'three';
import { fabric, type Piece } from './piece';
import { ball, CHEST_DEPTH, folds, place, SIDES, sleeve } from './shapes';

export function tee(): Piece[] {
  return [...fabric('torso', chest(), collar()), ...SIDES.flatMap((side) => sleeveOf(`${side}UpperArm`))];
}

/** Wide, and longer than the hips: Rémy wears them large. */
function chest() {
  const outline: [number, number][] = [
    [0.53, -0.2],
    [0.555, -0.14],
    [0.55, 0.2],
    [0.57, 0.6],
    [0.61, 1.0],
    [0.6, 1.22],
    [0.46, 1.44],
    [0.25, 1.545],
  ];
  return place(sleeve(outline, folds({ depth: 0.022, pitch: 4 })), { scale: [1, 1, CHEST_DEPTH] });
}

function collar() {
  return place(new TorusGeometry(0.245, 0.036, 14, 48), {
    scale: [1, CHEST_DEPTH, 1],
    turn: [1.5, 0, 0],
    at: [0, 1.535, 0],
  });
}

function sleeveOf(arm: 'leftUpperArm' | 'rightUpperArm'): Piece[] {
  const outline: [number, number][] = [
    [0.2, 0.12],
    [0.23, 0],
    [0.245, -0.25],
    [0.262, -0.46],
    [0.255, -0.475],
    [0.24, -0.46],
  ];
  return fabric(arm, ball([0.225, 0.21, 0.225], [0, 0, 0]), sleeve(outline, folds({ depth: 0.05, pitch: 6 })));
}
