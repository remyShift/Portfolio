import { BackSide, BoxGeometry, type Color, Mesh, MeshBasicMaterial, Scene, Vector3 } from 'three';

interface Hung {
  colour: string;
  glow: number;
  size: [number, number, number];
  place: [number, number, number];
}

const WALLS: Hung = { colour: '#f4f4f6', glow: 0.35, size: [20, 14, 20], place: [0, 0, 0] };
/** What gives light in the studio, and the pale floor that gives it back. */
const LAMPS: Hung[] = [
  { colour: '#fff6ea', glow: 14, size: [6, 7, 0.1], place: [7, 4.5, 4.5] },
  { colour: '#e6eeff', glow: 5, size: [2, 9, 0.1], place: [-8, 2, -5] },
];
const FLOOR: Hung = { colour: '#ffffff', glow: 0.55, size: [19, 0.1, 19], place: [0, -6.9, 0] };
const AVATAR = new Vector3();

/** As in a photo studio, seen only by what shines: one large lamp on his side, a thin one behind him, and walls. */
export function createStudio() {
  const scene = new Scene();
  const walls = hang(WALLS);
  Object.assign(walls.material, { side: BackSide });
  const lamps = LAMPS.map(hang);
  lamps.forEach((lamp) => lamp.lookAt(AVATAR));
  const hung = [walls, hang(FLOOR), ...lamps];
  scene.add(...hung);
  return { scene, dispose: () => hung.forEach(putAway) };
}

function hang({ colour, glow, size, place }: Hung) {
  const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: colour, toneMapped: false }));
  const { color }: { color: Color } = mesh.material;
  color.multiplyScalar(glow);
  mesh.position.set(...place);
  return mesh;
}

function putAway({ geometry, material }: ReturnType<typeof hang>) {
  geometry.dispose();
  material.dispose();
}
