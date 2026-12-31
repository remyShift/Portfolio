import { DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Sphere, type Texture, Vector3 } from 'three';
import { FLAT_REACH, FRAME_HEIGHT, type Winding } from '../winding';

export const FILM_WIDTH = 4.9;
const COLUMNS = 18;
const ROWS = 40;
// In frames: close enough to tell which way the film faces.
const NEARBY = 0.005;
// Of a pixel of the picture, under which it is a hole of the film.
const PERFORATED = 0.5;

/** One mesh for each frame, in the order of the strip. */
export function createFilm(pictures: readonly Texture[]) {
  const root = new Group();
  const frames = pictures.map(createFrame);
  root.add(...frames);
  return {
    root,
    frames,
    /** Puts every piece of the film where the two reels leave it. The speed goes from -1 to 1, the way the film runs. */
    wind: ({ pointAt }: Winding, speed = 0) =>
      frames.forEach((frame, index) => windFrame(frame, index, { pointAt, speed })),
    print: (index: number, picture: Texture) => {
      const material = frames[index]?.material;
      material?.map?.dispose();
      if (material) material.map = picture;
    },
  };
}

interface Run extends Pick<Winding, 'pointAt'> {
  speed: number;
}

function windFrame({ geometry }: Frame, index: number, { pointAt, speed }: Run) {
  const [position, normal] = [geometry.getAttribute('position'), geometry.getAttribute('normal')];
  for (let row = 0; row <= ROWS; row++) {
    const along = index - 0.5 + row / ROWS;
    const { y, z } = pointAt(along);
    const [before, after] = [pointAt(along - NEARBY), pointAt(along + NEARBY)];
    const [down, back] = [before.y - after.y, before.z - after.z];
    const length = Math.hypot(down, back);
    const slack = slackAt({ y, z });
    for (let column = 0; column <= COLUMNS; column++) {
      const corner = row * (COLUMNS + 1) + column;
      position.setY(corner, y);
      position.setZ(corner, z + slack * bulgeAt(position.getX(corner), speed));
      normal.setXYZ(corner, 0, -back / length, down / length);
    }
  }
  position.needsUpdate = true;
  normal.needsUpdate = true;
}

/** How free the film is: the most half way between the two reels, not at all once it touches one. */
function slackAt({ y, z }: { y: number; z: number }): number {
  const isOnAReel = z < 0 || Math.abs(y) > FLAT_REACH;
  return isOnAReel ? 0 : Math.cos((y / FLAT_REACH) * (Math.PI / 2)) ** 2;
}

/** How far the free film comes forward, across its width. */
function bulgeAt(x: number, speed: number): number {
  return 0.42 + 0.05 * Math.cos(x * 0.9) + Math.abs(speed) * 0.9 * Math.cos(x * 0.55);
}

type Frame = ReturnType<typeof createFrame>;

function createFrame(picture: Texture) {
  const geometry = new PlaneGeometry(FILM_WIDTH, FRAME_HEIGHT, COLUMNS, ROWS);
  const material = new MeshStandardMaterial({ map: picture, side: DoubleSide, alphaTest: PERFORATED, roughness: 0.38 });
  // Why endless: the frame moves point by point, and a press looks for it in its sphere first.
  geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
  const frame = new Mesh(geometry, material);
  // Why: it moves point by point, and three.js would look for it where it was made.
  frame.frustumCulled = false;
  return frame;
}
