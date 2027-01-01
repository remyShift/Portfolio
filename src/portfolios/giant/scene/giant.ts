import { type BufferGeometry, Group, MathUtils, type Mesh, type Object3D, type PerspectiveCamera } from 'three';
import { freeObject } from '@/scene/freeObject';
import type { Spots } from '../controls/spots';
import type { GiantWords } from '../giantWords';
import type { Moment } from '../tour';
import { boxOnScreen, type Flat } from './boxOnScreen';
import { frameAt, isUpright } from './framing';
import { createLights } from './lights';
import { createNote, NOTE } from './note';
import { createOutfit } from './outfit';
import { createPatches } from './patches';
import { LINK_ON_NOTE, LINK_ON_TAG, type Part } from './prints';
import { createSky } from './sky';
import { createTags, TAG } from './tags';
import { createVisitors } from './visitors';
import { createZipPull, pullAt } from './zipPull';

interface Giant {
  /** What he wears and the city, as the site loads it. */
  model: Object3D;
  words: GiantWords;
}

export interface View extends Pick<Spots, 'lay'> {
  camera: PerspectiveCamera;
  /** In pixels. */
  screen: { width: number; height: number };
  /** The tag or the patch that the visitor points at. */
  lifted: string | null;
}

/** The giant from his collar to the city at his feet, and what hangs from his clothes. */
export function createGiant({ model, words }: Giant) {
  const steps = words.jeans.patches.map(({ id }) => id);
  const rows = Math.ceil(steps.length / 2);
  const [outfit, visitors] = [createOutfit(model), createVisitors(model)];
  const hung = {
    tags: createTags(words.jacket.tags),
    patches: createPatches(steps, model.getObjectByName('Jeans') as Mesh<BufferGeometry>),
    note: createNote(),
  };
  const [pull, sky, lights] = [createZipPull(), createSky(), createLights()];
  const drawnHere = [hung.tags.root, hung.patches.root, hung.note.group, pull.root, sky.root];
  const root = new Group();
  root.add(outfit.root, lights.root, ...drawnHere);

  return {
    root,
    ...hung,
    show: (moment: Moment, { lifted, lay, ...seen }: View) => {
      const { place, time } = moment;
      const aspect = seen.screen.width / seen.screen.height;
      const onAPhone = isUpright(aspect);
      const frame = frameAt(place, { aspect, rows });
      look(seen.camera, frame, time);
      lights.follow(frame.height);
      sky.show({ time, height: frame.height, onAPhone });
      outfit.fit(onAPhone);
      outfit.openTo(pullAt(place));
      pull.show(moment);
      visitors.show(moment, { aspect, rows });
      hung.tags.show(moment, lifted);
      hung.patches.show(lifted);
      hung.note.show(moment, { shoes: words.jacket.tags.length + rows + 1, onAPhone });
      layOver(hung, lay, seen);
    },
    dispose: () => {
      [outfit, visitors, lights].forEach((part) => part.dispose());
      drawnHere.forEach(freeObject);
    },
  };
}

interface Hung {
  tags: ReturnType<typeof createTags>;
  patches: ReturnType<typeof createPatches>;
  note: ReturnType<typeof createNote>;
}

/** Puts what can be pressed over what is hung. */
function layOver({ tags, patches, note }: Hung, lay: Spots['lay'], seen: Pick<View, 'camera' | 'screen'>) {
  const boxOf = (object: Object3D, flat: Flat) => (object.visible ? boxOnScreen(object, flat, seen) : null);
  for (const { group, project, hasLink } of tags.all) {
    lay(`tag:${project}`, boxOf(group, WHOLE_TAG));
    if (hasLink) lay(`link:${project}`, boxOf(group, partOfCard(TAG, LINK_ON_TAG)));
  }
  for (const { id, mesh, flat } of patches.all) lay(`patch:${id}`, boxOf(mesh, flat));
  lay('note', boxOf(note.group, partOfCard(NOTE, LINK_ON_NOTE)));
}

const WHOLE_TAG = partOfCard(TAG, { x: 0, y: 0, width: 1, height: 1 });

function partOfCard(card: { width: number; height: number }, { x, y, width, height }: Part): Flat {
  return {
    left: (x - 0.5) * card.width,
    top: -y * card.height,
    width: width * card.width,
    height: height * card.height,
    depth: 0.02,
  };
}

/** The camera breathes a little from side to side, for the relief to live. */
function look(camera: PerspectiveCamera, { height, tall, above }: ReturnType<typeof frameAt>, time: number) {
  const away = tall / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2)) + 1;
  camera.position.set(Math.sin(Math.sin(time * 0.35) * 0.04) * 7, height + above, away);
  camera.lookAt(0, height, 1);
  camera.updateMatrixWorld();
}
