import { Group, MathUtils, type Object3D, type PerspectiveCamera } from 'three';
import { scanAt } from '../scanner';
import type { Moment } from '../tour';
import { type Frame, frameAt, type RoomOnScreen } from './framing';
import { driftAt } from './drift';
import { hangFrom } from './hangModel';
import { avatarComingIn } from './entrance';
import { createLights } from './lights';
import { createPictures } from './pictures';
import { createScanLine, heightOfLine } from './scanLine';
import { createPixels } from './pixels';
import { createSkin } from './skin';
import { createSway } from './sway';
import { createVolvic } from './volvic';
import { createWardrobeOnBody } from './wardrobeOnBody';

export interface View extends RoomOnScreen {
  camera: PerspectiveCamera;
  /** How many dots are drawn for a pixel of the page, on each side. */
  sharpness: number;
}

// In the units of the avatar, from its feet to its cap, and the middle of it from its hips.
const HEIGHT = 5.9;
const MIDDLE = -0.12;
/** How far it goes up and down as it floats, and how fast. */
const BOBBING = { reach: 0.09, pace: 0.8 };

interface Furniture {
  /** The avatar, in its first outfit. */
  model: Object3D;
  onPicture: () => void;
}

/** The avatar in the room, its clothes, and the line that changes them. */
export function createRoom({ model, onPicture }: Furniture) {
  const { avatar, wardrobe, pixels, float } = createAvatar(model);
  const { around, pictures, volvic } = createSurroundings(onPicture);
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
    /** What the pointer leaves on the avatar. */
    trail: pixels.trail,
    welcomeVolvic: volvic.arrive,
    /** The pictures of the projects, in the order of the visit. */
    pictures: pictures.hits,
    show: (moment: Moment, view: View) => {
      const { place } = moment;
      const standing = standIn(frameAt(place, view), view);
      const { x, y, scale } = standing;
      float(moment, standing);
      pixels.show(view.screen, view.sharpness);

      around.group.position.set(x, y, 0);
      around.group.scale.setScalar(scale);
      around.show(moment, standing);

      const scan = scanAt(place);
      const height = y + scale * heightOfLine(scan);
      line.visible = wardrobe.wear(scan, height).phase === 'scanning';
      line.position.set(x, height, 0);
      line.scale.setScalar(scale);
    },
    dispose: () => [scanLine, pictures, lighting, pixels].forEach((part) => part.dispose()),
  };
}

export type Room = ReturnType<typeof createRoom>;

/** The avatar, dressed, with the trail that the pointer leaves on it. */
function createAvatar(model: Object3D) {
  const avatar = new Group();
  createSkin(hangFrom(model, avatar));
  const { hangUp, ...wardrobe } = createWardrobeOnBody(avatar, model);
  const sway = createSway();
  const pixels = createPixels();
  pixels.coverWith(avatar);

  return {
    avatar,
    pixels,
    wardrobe: {
      ...wardrobe,
      hangUp: (...outfit: Parameters<typeof hangUp>) => {
        const putAway = hangUp(...outfit);
        pixels.coverWith(avatar);
        return putAway;
      },
    },
    float: (moment: Moment, { x, y, scale }: { x: number; y: number; scale: number }) => {
      const { tip, turn, lean } = driftAt(moment);
      wardrobe.pull(sway.pullAt(moment));
      const coming = avatarComingIn(moment.entered);
      avatar.visible = coming.size > 0;
      avatar.rotation.set(tip, turn + coming.turn, lean, 'YXZ');
      avatar.position.set(x, y + scale * BOBBING.reach * Math.sin(BOBBING.pace * moment.floating), 0);
      avatar.scale.setScalar(scale * coming.size);
    },
  };
}

/** What floats around the avatar: the pictures of the projects, and Volvic. */
function createSurroundings(onPicture: () => void) {
  const pictures = createPictures({ onPicture });
  const volvic = createVolvic();
  const group = new Group();
  group.add(pictures.group, volvic.cat);
  const show = (moment: Moment, { left, right }: { left: number; right: number }) => {
    pictures.show(moment, right);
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
    // How far the sides of the screen are from the avatar, in its units.
    left: (x * pixel) / scale,
    right: ((screen.width - x) * pixel) / scale,
  };
}
