import { Group, MathUtils, type Object3D, type PerspectiveCamera } from 'three';
import { freeObject } from '@/scene/freeObject';
import type { Spots } from '../controls/spots';
import type { GiantWords } from '../giantWords';
import type { Moment } from '../tour';
import { frameAt, isUpright } from './framing';
import { createLights } from './lights';
import { createOutfit } from './outfit';
import type { createRest } from './rest';
import { createSky } from './sky';
import { createSearchlight, type createVisitors } from './visitors';
import { createZipPull, pullAt } from './zipPull';

interface Giant {
  /** What the collar shows of him, which the site loads first. */
  collar: Object3D;
  words: GiantWords;
}

export interface View extends Pick<Spots, 'lay'> {
  camera: PerspectiveCamera;
  /** In pixels. */
  screen: { width: number; height: number };
  /** The tag or the patch that the visitor points at. */
  lifted: string | null;
}

/** The giant from his collar to the city at his feet. All that the collar does not show comes later. */
export function createGiant({ collar, words }: Giant) {
  const rows = Math.ceil(words.jeans.patches.length / 2);
  const outfit = createOutfit(collar);
  const [pull, sky, lights, searchlight] = [createZipPull(), createSky(), createLights(), createSearchlight()];
  const root = new Group();
  root.add(outfit.root, lights.root, searchlight, pull.root, sky.root);
  let rest: ReturnType<typeof createRest> | null = null;
  let visitors: ReturnType<typeof createVisitors> | null = null;

  return {
    root,
    /** Has Volvic and the police around him, who come before the rest of his clothes. */
    welcome: (come: ReturnType<typeof createVisitors>) => {
      visitors = come;
      root.add(visitors.root);
      visitors.carry(searchlight);
    },
    /** Puts on him what the collar did not show. */
    complete: (come: ReturnType<typeof createRest>) => {
      rest = come;
      root.add(rest.root);
      const hips = collar.getObjectByName('Hips');
      if (hips) hips.visible = false;
    },
    show: (moment: Moment, view: View) => {
      const { place, time } = moment;
      const aspect = view.screen.width / view.screen.height;
      const onAPhone = isUpright(aspect);
      const frame = frameAt(place, { aspect, rows });
      look(view.camera, frame, time);
      lights.follow(frame.height);
      sky.show({ time, height: frame.height, onAPhone });
      outfit.openTo(pullAt(place));
      pull.show(moment);
      visitors?.show(moment, { aspect, rows });
      rest?.show(moment, view);
    },
    dispose: () => {
      [outfit, lights, searchlight].forEach((part) => part.dispose());
      [pull.root, sky.root].forEach(freeObject);
    },
  };
}

/** The camera breathes a little from side to side, for the relief to live. */
function look(camera: PerspectiveCamera, { height, tall, above }: ReturnType<typeof frameAt>, time: number) {
  const away = tall / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2)) + 1;
  camera.position.set(Math.sin(Math.sin(time * 0.35) * 0.04) * 7, height + above, away);
  camera.lookAt(0, height, 1);
  camera.updateMatrixWorld();
}
