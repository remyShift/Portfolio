import { Box3, Material, Mesh, Object3D, PerspectiveCamera } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { modelOfOutfit } from '../wardrobe';
import { readAvatarModel, readModel } from './avatarModel';
import { createRoom } from './room';
import { AT_REST, type Moment } from '../tour';

/** In the units of the avatar. */
const HALF_OF_HIS_CHEST = 0.75;
const LAPTOP = { width: 1440, height: 900 };
/** Where the avatar leaves the middle the most to the words. */
const OLD_MONITOR = { width: 1280, height: 1024 };
const TABLET = { width: 1024, height: 768 };

let model: Object3D;
let cat: Object3D;
let outfitAfterKasten: Object3D;

function showRoom(place: number, { screen = LAPTOP, ...moment }: Partial<Moment> & { screen?: typeof LAPTOP } = {}) {
  const camera = new PerspectiveCamera(28, screen.width / screen.height);
  camera.position.z = 12;
  camera.updateMatrixWorld();
  const room = createRoom({ model, onPicture: () => undefined });
  room.hangUp('e-commerce', outfitAfterKasten);
  room.welcomeVolvic(cat);
  room.show({ ...AT_REST, place, ...moment }, { camera, screen, sharpness: 1, topOfWords: () => 0 });
  room.root.updateMatrixWorld(true);
  return { room, camera };
}

/** From -1, at the bottom of the screen, to 1, at its top. */
function heightsOnScreen(object: Object3D, camera: PerspectiveCamera) {
  const { min, max } = new Box3().setFromObject(object);
  return { bottom: min.project(camera).y, top: max.project(camera).y };
}

describe('the room', () => {
  beforeAll(async () => {
    model = await readAvatarModel();
    cat = await readModel('/models/volvic-afloat.glb');
    outfitAfterKasten = await readModel(modelOfOutfit('e-commerce'));
  });

  it.each(STOPS)('shows the whole avatar on a wide screen: %s', (stop) => {
    const { room, camera } = showRoom(STOPS.indexOf(stop));

    const { bottom, top } = heightsOnScreen(room.avatar, camera);

    expect(bottom).toBeGreaterThan(-1);
    expect(top).toBeLessThan(1);
    expect(top - bottom).toBeGreaterThan(1);
  });

  it('lets the pointer leave its trail on the avatar, and on the outfits that come later', () => {
    const { room } = showRoom(0);
    const stuffs: Material[] = [];
    room.avatar.traverse((part) => part instanceof Mesh && stuffs.push(part.material as Material));

    const plain = new Material().onBeforeCompile;
    expect(stuffs.filter(({ onBeforeCompile }) => onBeforeCompile === plain)).toEqual([]);
  });

  it('has nobody yet when the page opens', () => {
    expect(showRoom(0, { entered: 0 }).room.avatar.visible).toBe(false);
  });

  it('keeps the whole cat on a screen where the avatar is not in the middle', () => {
    const { camera } = showRoom(0, { screen: OLD_MONITOR });

    expect(new Box3().setFromObject(cat).min.project(camera).x).toBeGreaterThan(-1);
  });

  it.each([OLD_MONITOR, TABLET, LAPTOP])('has the picture of a project beside the avatar at its stop: %o', (screen) => {
    const { room, camera } = showRoom(STOPS.indexOf('kasten'), { screen });
    const picture = new Box3().setFromObject(room.pictures[0] ?? new Object3D());
    const aQuarterOfIt = (picture.max.x - picture.min.x) / 4;

    // What is beside his hips shows: his arms and his legs only cross it.
    expect(picture.min.x + aQuarterOfIt).toBeGreaterThan(
      room.avatar.position.x + HALF_OF_HIS_CHEST * room.avatar.scale.x,
    );
    expect(picture.max.project(camera).x).toBeLessThan(1);
  });

  it('hides the line of the scanner at a stop', () => {
    expect(showRoom(STOPS.indexOf('kasten')).room.line.visible).toBe(false);
  });

  it('takes the line of the scanner from over the head to under the feet', () => {
    const [atFirst, halfway, atLast] = [0.26, 0.5, 0.74].map((way) => showRoom(STOPS.indexOf('kasten') + way));
    const heightOf = (shown = halfway) => shown?.room.line.position.y ?? NaN;
    const avatar = (shown = halfway) => new Box3().setFromObject(shown?.room.avatar ?? new Object3D());

    expect(halfway?.room.line.visible).toBe(true);
    expect(heightOf(atFirst)).toBeGreaterThan(avatar(atFirst).max.y);
    expect(heightOf(atLast)).toBeLessThan(avatar(atLast).min.y);
  });
});
