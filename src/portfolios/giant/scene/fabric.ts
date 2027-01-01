import type { BufferGeometry } from 'three';

interface Area {
  x: number;
  y: number;
  reach: number;
}

type Point = [x: number, y: number, z: number];

/** How far forward a fabric comes at a place of an area, or null where there is none. */
export function frontOf(fabric: BufferGeometry, area: Area): (x: number, y: number) => number | null {
  // Why sorted out first: the jeans have thousands of faces, and a patch lies on a few of them.
  const faces = facesAround(fabric, area);
  return (x, y) => {
    let front: number | null = null;
    for (const face of faces) {
      const z = depthOn(face, x, y);
      if (z !== null && (front === null || z > front)) front = z;
    }
    return front;
  };
}

function facesAround(fabric: BufferGeometry, { x, y, reach }: Area): Point[][] {
  const position = fabric.getAttribute('position');
  const index = fabric.getIndex();
  const faces: Point[][] = [];
  if (!index) return faces;
  for (let start = 0; start < index.count; start += 3) {
    const face = [0, 1, 2].map((corner): Point => {
      const point = index.getX(start + corner);
      return [position.getX(point), position.getY(point), position.getZ(point)];
    });
    if (face.some(([across, up]) => Math.abs(across - x) < reach && Math.abs(up - y) < reach)) faces.push(face);
  }
  return faces;
}

/** How far forward a face is at a place, or null beside it. */
function depthOn([one, two, three]: Point[], x: number, y: number): number | null {
  if (!one || !two || !three) return null;
  const whole = (two[1] - three[1]) * (one[0] - three[0]) + (three[0] - two[0]) * (one[1] - three[1]);
  if (whole === 0) return null;
  const first = ((two[1] - three[1]) * (x - three[0]) + (three[0] - two[0]) * (y - three[1])) / whole;
  const second = ((three[1] - one[1]) * (x - three[0]) + (one[0] - three[0]) * (y - three[1])) / whole;
  const third = 1 - first - second;
  return first < 0 || second < 0 || third < 0 ? null : first * one[2] + second * two[2] + third * three[2];
}
