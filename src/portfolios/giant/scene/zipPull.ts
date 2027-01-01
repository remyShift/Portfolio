import { ExtrudeGeometry, Group, MathUtils, Mesh, MeshStandardMaterial, Path, Shape, TorusGeometry } from 'three';
import { openingAt } from '../jacket';
import type { Moment } from '../tour';
import { chestAt, COLLAR } from './body';
import { METAL } from './hung';

const SHUT = COLLAR - 0.16;
const OPEN = -1.98;

/** How high the pull of the zip is. */
export function pullAt(place: number): number {
  return MathUtils.lerp(SHUT, OPEN, openingAt(place));
}

/** The pull of the zip and its tab, which swings. */
export function createZipPull() {
  const metal = new MeshStandardMaterial(METAL);
  const slider = new Shape();
  slider.moveTo(-0.13, 0.12);
  slider.quadraticCurveTo(0, 0.17, 0.13, 0.12);
  slider.lineTo(0.065, -0.14);
  slider.lineTo(-0.065, -0.14);
  const handle = new Shape();
  handle.absarc(0, -0.13, 0.05, 0, Math.PI, false);
  handle.lineTo(-0.062, -0.44);
  handle.absarc(0, -0.44, 0.062, Math.PI, 0, false);
  handle.holes.push(new Path().absellipse(0, -0.12, 0.024, 0.024, 0, Math.PI * 2));

  const ring = new Mesh(new TorusGeometry(0.052, 0.015, 12, 28), metal);
  ring.position.set(0, -0.04, 0.08);
  const hanging = new Mesh(cast(handle, 0.028), metal);
  hanging.position.z = 0.075;
  const tab = new Group();
  tab.add(ring, hanging);
  const root = new Group();
  root.add(new Mesh(cast(slider, 0.05), metal), tab);
  root.traverse((part) => {
    Object.assign(part, { castShadow: true, receiveShadow: true });
  });

  return {
    root,
    show: ({ place, swing, time }: Moment) => {
      const height = pullAt(place);
      root.position.set(0, height, chestAt(height) + 0.07);
      tab.rotation.set(-0.12 - Math.abs(swing) * 0.3, 0, swing + Math.sin(time * 1.4) * 0.03);
    },
  };
}

/** A small thick piece of metal, its edges worn round. */
function cast(shape: Shape, depth: number) {
  const edge = { bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 };
  return new ExtrudeGeometry(shape, { depth, ...edge, curveSegments: 20 });
}
