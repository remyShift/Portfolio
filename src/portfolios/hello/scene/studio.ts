import { BoxGeometry, Color, DirectionalLight, DoubleSide, Mesh, MeshBasicMaterial, Scene } from 'three';
import { freeObject } from '@/scene/freeObject';

interface Panel {
  colour: string;
  light: number;
  place: [number, number, number];
  size: [number, number, number];
}

const DARK = '#0b0b12';
// The lamps that shine on the line, and the dark parts of the room that give it its edges.
const PANELS: readonly Panel[] = [
  { colour: 'white', light: 7, place: [0, 9, 3], size: [8, 0.3, 4] },
  { colour: 'white', light: 4, place: [-9, 3, 4], size: [0.3, 6, 4] },
  { colour: 'white', light: 2.5, place: [9, 1, 3], size: [0.3, 7, 2] },
  { colour: 'white', light: 1.6, place: [2, 2, 9.6], size: [9, 0.8, 0.3] },
  { colour: DARK, light: 0.6, place: [0, -9.6, 2], size: [20, 0.3, 20] },
  { colour: DARK, light: 0.5, place: [-5, -2, 9.6], size: [5, 3, 0.3] },
];

/** The room that the line reflects, painted in the colour of the wall. */
export function createRoom(wall: string) {
  const scene = new Scene();
  const walls: Panel = { colour: wall, light: 0.75, place: [0, 0, 0], size: [20, 20, 20] };
  scene.add(...[walls, ...PANELS].map(createPanel));
  return { scene, dispose: () => freeObject(scene) };
}

function createPanel({ colour, light, place, size }: Panel): Mesh {
  const material = new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(light), side: DoubleSide });
  const panel = new Mesh(new BoxGeometry(...size), material);
  panel.position.set(...place);
  return panel;
}

/** From the top left, so that the shadow of the line falls on the waves, down and to the right. */
export function createSun(): DirectionalLight {
  const sun = new DirectionalLight('white', 2.4);
  sun.position.set(-3.2, 4.6, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 7;
  sun.shadow.blurSamples = 14;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 5, bottom: -5, near: 1, far: 20 });
  return sun;
}
