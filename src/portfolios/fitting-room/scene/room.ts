import { Group, MathUtils, type PerspectiveCamera } from 'three';
import { scanAt } from '../scanner';
import type { Moment } from '../tour';
import { createBody } from './body';
import { type Frame, frameAt, type RoomOnScreen } from './framing';
import { createLights } from './lights';
import { poseAt } from './poses';
import { createScanLine, heightOfLine } from './scanLine';
import { createSkeleton } from './skeleton';
import { createWardrobeOnBody } from './wardrobeOnBody';

export interface View extends RoomOnScreen {
  camera: PerspectiveCamera;
}

// In the units of the avatar, from its feet to its raised hands, and the middle of it from its hips.
const HEIGHT = 6.3;
const MIDDLE = 0.35;
/** How far it goes up and down as it floats, and how fast. */
const BOBBING = { reach: 0.09, pace: 0.8 };

/** The avatar in the room, its clothes, and the line that changes them. */
export function createRoom() {
  const skeleton = createSkeleton();
  const body = createBody(skeleton);
  const wardrobe = createWardrobeOnBody(skeleton);
  const scanLine = createScanLine();
  const lighting = createLights();
  const { line } = scanLine;
  const root = new Group();
  root.add(skeleton.root, line, lighting.lights);

  return {
    root,
    avatar: skeleton.root,
    line,
    show: (moment: Moment, view: View) => {
      const { place, floating } = moment;
      const { x, y, scale } = standIn(frameAt(place, view), view);
      skeleton.take(poseAt(moment));
      skeleton.root.position.set(x, y + scale * BOBBING.reach * Math.sin(BOBBING.pace * floating), 0);
      skeleton.root.scale.setScalar(scale);

      const scan = scanAt(place);
      const height = y + scale * heightOfLine(scan);
      wardrobe.wear(scan, height);
      line.visible = scan.phase === 'scanning';
      line.position.set(x, height, 0);
      line.scale.setScalar(scale);
    },
    dispose: () => [body, wardrobe, scanLine, lighting].forEach((part) => part.dispose()),
  };
}

export type Room = ReturnType<typeof createRoom>;

/** Where the hips of the avatar are in the scene, for it to fill a frame of the screen. */
function standIn({ x, y, height }: Frame, { camera, screen }: View) {
  const sceneHeight = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const pixel = sceneHeight / screen.height;
  const scale = (height * pixel) / HEIGHT;
  return {
    x: (x - screen.width / 2) * pixel,
    y: (screen.height / 2 - y) * pixel - MIDDLE * scale,
    scale,
  };
}
