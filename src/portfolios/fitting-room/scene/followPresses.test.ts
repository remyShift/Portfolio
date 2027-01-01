import { BoxGeometry, Group, Mesh, PerspectiveCamera } from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { createTour } from '../tour';
import { followPresses } from './followPresses';
import { createPictures } from './pictures';
import { AT_REST } from '../tour';

const SCREEN = { width: 800, height: 600 };
const EMPTY = { clientX: 5, clientY: 5 };

/** The room at the stop of a project, and where the picture of another one is on the screen. */
function visit(shown: 'kasten' | 'kicksfolio') {
  const canvas = document.createElement('canvas');
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, SCREEN.width, SCREEN.height);
  const camera = new PerspectiveCamera(40, SCREEN.width / SCREEN.height);
  camera.position.z = 16;
  camera.updateMatrixWorld();
  const pictures = createPictures({ onPicture: () => undefined });
  pictures.show({ ...AT_REST, place: STOPS.indexOf(shown) }, 5);
  pictures.group.updateMatrixWorld(true);

  const over = (project: (typeof STOPS)[number]) => {
    const { x, y } = pictures.hits[STOPS.indexOf(project) - 1]!.position.clone().project(camera);
    return { clientX: ((x + 1) / 2) * SCREEN.width, clientY: ((1 - y) / 2) * SCREEN.height };
  };
  const avatar = new Group();
  /** The avatar, as wide as the picture of a project and in front of it. */
  const hide = (project: (typeof STOPS)[number]) => {
    const body = new Mesh(new BoxGeometry(3, 3, 0.1));
    body.position.copy(pictures.hits[STOPS.indexOf(project) - 1]!.position).lerp(camera.position, 0.1);
    avatar.add(body).updateMatrixWorld(true);
    return body;
  };
  return { canvas, camera, pictures: pictures.hits, avatar, over, hide };
}

describe('the pictures that turn around the avatar', () => {
  let listening: AbortController;
  beforeEach(() => {
    listening = new AbortController();
  });
  afterEach(() => listening.abort());

  function follow(room: ReturnType<typeof visit>) {
    const tour = createTour();
    const asked: string[] = [];
    followPresses({ ...room, tour: { ...tour, goTo: (stop) => asked.push(stop) }, signal: listening.signal });
    const send = (type: string, at: MouseEventInit) =>
      room.canvas.dispatchEvent(new PointerEvent(type, { ...at, pointerType: 'mouse' }));
    return { asked, send };
  }

  it('take the visitor to their project when they are pressed', () => {
    const room = visit('kasten');
    const { asked, send } = follow(room);

    send('pointerdown', room.over('e-commerce'));
    send('click', room.over('e-commerce'));

    expect(asked).toEqual(['e-commerce']);
  });

  it('are not pressed through the avatar, only through the clothes that it does not wear', () => {
    const room = visit('kasten');
    const { asked, send } = follow(room);
    const clothes = room.hide('e-commerce');

    send('pointerdown', room.over('e-commerce'));
    send('click', room.over('e-commerce'));
    expect(asked).toEqual([]);

    clothes.visible = false;
    send('click', room.over('e-commerce'));
    expect(asked).toEqual(['e-commerce']);
  });

  it('say that they can be pressed when the mouse is over them, and not over nothing', () => {
    const room = visit('kasten');
    const { send } = follow(room);

    send('pointermove', room.over('e-commerce'));
    expect(room.canvas.style.cursor).toBe('pointer');

    send('pointermove', EMPTY);
    expect(room.canvas.style.cursor).toBe('');
  });
});
