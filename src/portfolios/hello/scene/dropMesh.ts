import { InstancedMesh, Matrix4, SphereGeometry } from 'three';
import type { Drop } from '../drops';

const SIDES = 24;
// More than the widest screens ask for.
const MOST = 48;
// Between the line and the waves, which they never touch.
const DEPTH = -0.36;

const place = new Matrix4();

/** The drops that the line leaves on the waves. */
export function createDrops() {
  const mesh = new InstancedMesh(new SphereGeometry(1, SIDES, SIDES), undefined, MOST);
  mesh.name = 'drops';
  // Why: three.js would go on with the box where they started.
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  const front = new InstancedMesh(mesh.geometry, undefined, MOST);
  front.instanceMatrix = mesh.instanceMatrix;
  return {
    mesh,
    /** The same shapes again, for what has to be drawn twice. */
    front,
    follow: (drops: readonly Drop[]) => {
      const drawn = drops.slice(0, MOST);
      drawn.forEach(({ x, y, radius }, index) => {
        mesh.setMatrixAt(index, place.makeScale(radius, radius, radius).setPosition(x, y, DEPTH));
      });
      mesh.count = drawn.length;
      front.count = drawn.length;
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      mesh.geometry.dispose();
      mesh.dispose();
      front.dispose();
    },
  };
}
