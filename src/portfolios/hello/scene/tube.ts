import { BufferAttribute, BufferGeometry, InstancedMesh, Matrix4, Mesh, SphereGeometry, Vector3 } from 'three';
import { THICKNESS } from '../crossings';
import { BEADS, type Bead, type Line } from '../line';

const RADIUS = THICKNESS / 2;
// Around the tube.
const SIDES = 20;
const COORDINATES = 3;
// Two for each stroke, and the greeting in Japanese has eleven of them.
const MOST_ENDS = 40;

const ball = new Matrix4();

/** The line full of air. The same tube follows every drawing, since they all have as many beads. */
export function createTube() {
  const skin = new Mesh(createSkin());
  skin.name = 'skin';
  // Why: the tube moves at each image, and three.js would go on with the box where it started.
  skin.frustumCulled = false;
  skin.castShadow = true;
  skin.receiveShadow = true;
  const balls = new InstancedMesh(new SphereGeometry(1, SIDES, SIDES), undefined, MOST_ENDS);
  balls.name = 'ends';
  balls.frustumCulled = false;
  balls.castShadow = true;
  const frontOfBalls = new InstancedMesh(balls.geometry, undefined, MOST_ENDS);
  frontOfBalls.instanceMatrix = balls.instanceMatrix;
  return {
    skin,
    /** The same shapes again, for what has to be drawn twice. */
    fronts: { skin: new Mesh(skin.geometry), balls: frontOfBalls },
    /** The round ends of its strokes. */
    balls,
    follow: (line: Line) => {
      stretch(skin.geometry, line);
      const ends = endsOf(line);
      ends.forEach(({ x, y, z, ink }, index) => {
        const radius = RADIUS * ink;
        balls.setMatrixAt(index, ball.makeScale(radius, radius, radius).setPosition(x, y, z));
      });
      balls.count = ends.length;
      frontOfBalls.count = ends.length;
      balls.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      skin.geometry.dispose();
      balls.geometry.dispose();
      balls.dispose();
      frontOfBalls.dispose();
    },
  };
}

function createSkin() {
  const geometry = new BufferGeometry();
  for (const name of ['position', 'normal']) {
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(BEADS * SIDES * COORDINATES), COORDINATES));
  }
  geometry.setIndex(Array.from({ length: BEADS - 1 }, (_, ring) => facesAfter(ring)).flat());
  return geometry;
}

/** Between a ring and the next one, two triangles on each side. */
function facesAfter(ring: number): number[] {
  return Array.from({ length: SIDES }, (_, side) => {
    const [here, beside] = [ring * SIDES + side, ring * SIDES + ((side + 1) % SIDES)];
    return [here, beside, here + SIDES, beside, beside + SIDES, here + SIDES];
  }).flat();
}

const way = new Vector3();
const across = new Vector3();
const up = new Vector3();
const outwards = new Vector3();

function stretch(geometry: BufferGeometry, line: Line) {
  const { position, normal } = geometry.attributes;
  across.set(0, 0, 1);
  line.forEach((bead, ring) => {
    turnRing(line[ring - 1] ?? bead, line[ring + 1] ?? bead);
    for (let side = 0; side < SIDES; side += 1) {
      const angle = (side / SIDES) * 2 * Math.PI;
      outwards.copy(across).multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
      const vertex = ring * SIDES + side;
      const radius = RADIUS * bead.ink;
      normal!.setXYZ(vertex, outwards.x, outwards.y, outwards.z);
      position!.setXYZ(
        vertex,
        bead.x + outwards.x * radius,
        bead.y + outwards.y * radius,
        bead.z + outwards.z * radius,
      );
    }
  });
  position!.needsUpdate = true;
  normal!.needsUpdate = true;
}

const TOO_SHORT = 1e-9;

/** Faces the next ring along the line, turned as little as it can be from the one before: the tube does not twist. */
function turnRing(before: Bead, after: Bead) {
  way.set(after.x - before.x, after.y - before.y, after.z - before.z);
  if (way.lengthSq() < TOO_SHORT) way.set(1, 0, 0);
  way.normalize();
  across.addScaledVector(way, -across.dot(way));
  if (across.lengthSq() < TOO_SHORT) across.set(0, 0, 1);
  across.normalize();
  up.crossVectors(way, across);
}

// A bead this much thicker than its neighbour is the end of a stroke.
const FALL = 0.6;

function endsOf(line: Line): Bead[] {
  return line
    .filter(({ ink }, index) => {
      const thinnest = Math.min(line[index - 1]?.ink ?? 0, line[index + 1]?.ink ?? 0);
      return ink > 0 && thinnest < ink * FALL;
    })
    .slice(0, MOST_ENDS);
}
