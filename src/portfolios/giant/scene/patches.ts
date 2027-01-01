import {
  type BufferGeometry,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  type Texture,
} from 'three';
import { rowAt } from './body';
import type { Flat } from './boxOnScreen';
import { frontOf } from './fabric';

export const PATCH = { width: 0.86, height: 0.57 };
const [COLUMNS, ROWS] = [14, 8];
// Over the flowers of the denim, which would hide its words.
const THICK = 0.065;

/** The steps of the career, sewn on the jeans, two on each row. */
export function createPatches(steps: readonly string[], jeans: Mesh<BufferGeometry>) {
  const root = new Group();
  const rows = Math.ceil(steps.length / 2);
  const all = steps.map((id, number) => {
    const row = Math.floor(number / 2);
    const side = number % 2 ? 1 : -1;
    // The legs stand further from each other towards the shoes.
    const x = side * MathUtils.lerp(0.64, 0.78, row / Math.max(rows - 1, 1));
    const y = rowAt(row, rows);
    const cloth = sewOn(jeans.geometry, { x, y, turn: side * (row % 2 ? -0.04 : 0.05) });
    const mesh = new Mesh(cloth, new MeshStandardMaterial({ roughness: 0.92, side: DoubleSide }));
    const depth = cloth.getAttribute('position').getZ(Math.floor(cloth.getAttribute('position').count / 2));
    const flat: Flat = { left: x - PATCH.width / 2, top: y + PATCH.height / 2, ...PATCH, depth };
    mesh.castShadow = mesh.receiveShadow = true;
    return { id, mesh, flat };
  });
  root.add(...all.map(({ mesh }) => mesh));

  return {
    root,
    all,
    print: (id: string, texture: Texture) => {
      const material = all.find((patch) => patch.id === id)?.mesh.material;
      if (!material) return;
      material.map?.dispose();
      material.map = texture;
      material.needsUpdate = true;
    },
    show: (lifted: string | null) => {
      for (const { id, mesh } of all) mesh.position.z = id === lifted ? 0.06 : 0;
    },
  };
}

interface Seam {
  x: number;
  y: number;
  turn: number;
}

/** A piece of fabric that lies on another one, and bends with it. */
function sewOn(fabric: BufferGeometry, { x, y, turn }: Seam): PlaneGeometry {
  const patch = new PlaneGeometry(PATCH.width, PATCH.height, COLUMNS, ROWS);
  patch.rotateZ(turn);
  patch.translate(x, y, 0);
  const position = patch.getAttribute('position');
  const front = frontOf(fabric, { x, y, reach: PATCH.width * 0.7 });
  const depths = Array.from({ length: position.count }, (_, point) =>
    front(position.getX(point), position.getY(point)),
  );
  const furthest = Math.min(...depths.filter((depth) => depth !== null));
  const laid = smoothed(smoothed(depths.map((depth) => depth ?? furthest)));
  laid.forEach((depth, point) => position.setZ(point, depth + THICK));
  patch.computeVertexNormals();
  return patch;
}

/** Stiffer than the denim: it passes over the small folds, never through them. */
function smoothed(depths: number[]): number[] {
  const across = COLUMNS + 1;
  return depths.map((depth, point) => {
    const column = point % across;
    const around = [
      column > 0 ? depths[point - 1] : undefined,
      column < COLUMNS ? depths[point + 1] : undefined,
      depths[point - across],
      depths[point + across],
    ].filter((near) => near !== undefined);
    const mean = around.reduce((sum, near) => sum + near, depth) / (around.length + 1);
    return Math.max(depth, mean);
  });
}
