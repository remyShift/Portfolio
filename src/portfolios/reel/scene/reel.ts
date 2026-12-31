import {
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshStandardMaterial,
  Path,
  Shape,
} from 'three';
import { CORE_RADIUS, type Roll, windStrip } from '../winding';
import { FILM_WIDTH } from './film';

const FLANGE_THICKNESS = 0.05;
// Between the film and each flange.
const PLAY = 0.07;
// What the flange keeps around the whole strip.
const RIM = 0.16;
const HOLES = 5;

/** A steel reel, as large as it takes for a strip of so many frames. */
export function createReel(frameCount: number) {
  const steel = new MeshStandardMaterial({ color: '#d9dbe0', metalness: 0.95, roughness: 0.24, side: DoubleSide });
  const radius = windStrip(frameCount, 0).lower.radius + RIM;
  const root = new Group();
  root.add(createCore(steel), ...[-1, 1].map((side) => createFlange(radius, { side, steel })));
  return {
    root,
    follow: ({ y, z, turn }: Roll) => {
      root.position.set(0, y, z);
      root.rotation.x = turn;
    },
  };
}

function createCore(steel: Material) {
  const core = new Mesh(new CylinderGeometry(CORE_RADIUS * 0.92, CORE_RADIUS * 0.92, FILM_WIDTH + PLAY, 40), steel);
  core.rotation.z = Math.PI / 2;
  return core;
}

function createFlange(radius: number, { side, steel }: { side: number; steel: Material }) {
  const geometry = new ExtrudeGeometry(drawFlange(radius), {
    depth: FLANGE_THICKNESS,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    curveSegments: 48,
  });
  geometry.translate(0, 0, -FLANGE_THICKNESS / 2);
  const flange = new Mesh(geometry, steel);
  flange.rotation.y = Math.PI / 2;
  flange.position.x = side * (FILM_WIDTH / 2 + PLAY + FLANGE_THICKNESS);
  return flange;
}

/** A disc with its large holes around the axle, which let the film be seen. */
function drawFlange(radius: number): Shape {
  const disc = new Shape().absarc(0, 0, radius, 0, Math.PI * 2, false);
  const [inner, outer] = [CORE_RADIUS + 0.1, radius - RIM];
  const [middle, reach] = [(inner + outer) / 2, (outer - inner) / 2];
  for (let hole = 0; hole < HOLES; hole++) {
    const angle = (hole / HOLES) * Math.PI * 2;
    const [x, y] = [Math.cos(angle) * middle, Math.sin(angle) * middle];
    disc.holes.push(new Path().absellipse(x, y, reach, reach * 0.95, 0, Math.PI * 2, true, angle));
  }
  disc.holes.push(new Path().absarc(0, 0, 0.16, 0, Math.PI * 2, true));
  return disc;
}
