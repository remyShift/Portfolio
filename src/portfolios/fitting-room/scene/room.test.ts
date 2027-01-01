import { Box3, Object3D, PerspectiveCamera } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { modelOfOutfit } from '../wardrobe';
import { readAvatarModel, readModel } from './avatarModel';
import { createRoom } from './room';

const LAPTOP = { width: 1440, height: 900 };
const onALaptop = { screen: LAPTOP, topOfWords: () => 0 };

let model: Object3D;
let outfitAfterKasten: Object3D;

function showRoom(place: number) {
  const camera = new PerspectiveCamera(28, LAPTOP.width / LAPTOP.height);
  camera.position.z = 12;
  camera.updateMatrixWorld();
  const room = createRoom({ model, onPicture: () => undefined });
  room.hangUp('e-commerce', outfitAfterKasten);
  room.show({ place, floating: 0, adrift: 0 }, { camera, ...onALaptop });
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
    outfitAfterKasten = await readModel(modelOfOutfit('e-commerce'));
  });

  it.each(STOPS)('shows the whole avatar on a wide screen: %s', (stop) => {
    const { room, camera } = showRoom(STOPS.indexOf(stop));

    const { bottom, top } = heightsOnScreen(room.avatar, camera);

    expect(bottom).toBeGreaterThan(-1);
    expect(top).toBeLessThan(1);
    expect(top - bottom).toBeGreaterThan(1);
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
