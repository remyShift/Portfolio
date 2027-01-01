import { Group, MathUtils, type Object3D, type PerspectiveCamera } from 'three';
import { scanAt } from '../scanner';
import type { Moment } from '../tour';
import { type Frame, frameAt, type RoomOnScreen } from './framing';
import { driftAt } from './drift';
import { hangFrom } from './hangModel';
import { createLights } from './lights';
import { createPictures } from './pictures';
import { createScanLine, heightOfLine } from './scanLine';
import { createSkin } from './skin';
import { createVolvic } from './volvic';
import { createWardrobeOnBody } from './wardrobeOnBody';

export interface View extends RoomOnScreen {
  camera: PerspectiveCamera;
}

// In the units of the avatar, from its feet to its raised hands, and the middle of it from its hips.
const HEIGHT = 6.6;
const MIDDLE = 0.45;
/** How far it goes up and down as it floats, and how fast. */
const BOBBING = { reach: 0.09, pace: 0.8 };

interface Furniture {
  /** The avatar, in its first outfit. */
  model: Object3D;
  onPicture: () => void;
}

/** The avatar in the room, its clothes, and the line that changes them. */
export function createRoom({ model, onPicture }: Furniture) {
  const avatar = new Group();
  createSkin(hangFrom(model, avatar));
  const { around, pictures, volvic } = createSurroundings(onPicture);
  const wardrobe = createWardrobeOnBody(avatar, model);
  const scanLine = createScanLine();
  const lighting = createLights();
  const { line } = scanLine;
  const root = new Group();
  root.add(avatar, around.group, line, lighting.lights);

  return {
    root,
    avatar,
    line,
    hangUp: wardrobe.hangUp,
    isWorn: wardrobe.isWorn,
    welcomeVolvic: volvic.arrive,
    /** The pictures of the projects, in the order of the visit. */
    pictures: pictures.hits,
    show: (moment: Moment, view: View) => {
      const { place, floating } = moment;
      const { x, y, scale, ...reach } = standIn(frameAt(place, view), view);
      const { tip, turn, lean } = driftAt(moment);
      avatar.rotation.set(tip, turn, lean, 'YXZ');
      avatar.position.set(x, y + scale * BOBBING.reach * Math.sin(BOBBING.pace * floating), 0);
      avatar.scale.setScalar(scale);

      around.group.position.set(x, y, 0);
      around.group.scale.setScalar(scale);
      around.show(moment, reach);

      const scan = scanAt(place);
      const height = y + scale * heightOfLine(scan);
      line.visible = wardrobe.wear(scan, height).phase === 'scanning';
      line.position.set(x, height, 0);
      line.scale.setScalar(scale);
    },
    dispose: () => [scanLine, pictures, lighting].forEach((part) => part.dispose()),
  };
}

export type Room = ReturnType<typeof createRoom>;

/** What floats around the avatar: the pictures of the projects, and Volvic. */
function createSurroundings(onPicture: () => void) {
  const pictures = createPictures({ onPicture });
  const volvic = createVolvic();
  const group = new Group();
  group.add(pictures.group, volvic.cat);
  const show = (moment: Moment, { halfWidth, left }: { halfWidth: number; left: number }) => {
    pictures.show(moment, halfWidth);
    volvic.float(moment, left);
  };
  return { around: { group, show }, pictures, volvic };
}

/** Where the hips of the avatar are in the scene, for it to fill a frame of the screen. */
function standIn({ x, y, height }: Frame, { camera, screen }: View) {
  const sceneHeight = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const pixel = sceneHeight / screen.height;
  const scale = (height * pixel) / HEIGHT;
  return {
    x: (x - screen.width / 2) * pixel,
    y: (screen.height / 2 - y) * pixel - MIDDLE * scale,
    scale,
    // How far the sides of the screen are from its middle, and its left one from the avatar. In the units of the avatar.
    halfWidth: ((screen.width / 2) * pixel) / scale,
    left: (x * pixel) / scale,
  };
}
