import { type BufferGeometry, Group, type Mesh, type Object3D, type SpotLight } from 'three';
import { freeObject } from '@/scene/freeObject';
import type { Spots } from '../controls/spots';
import type { GiantWords } from '../giantWords';
import type { Moment } from '../tour';
import { boxOnScreen, type Flat } from './boxOnScreen';
import { isUpright } from './framing';
import type { View } from './giant';
import { createNote, NOTE } from './note';
import { createOutfit } from './outfit';
import { createPatches } from './patches';
import { LINK_ON_NOTE, LINK_ON_TAG, type Part } from './prints';
import { createTags, TAG } from './tags';
import { createVisitors } from './visitors';
import { pullAt } from './zipPull';

interface Rest {
  /** What is under his jacket, all he wears further down and the city, which the site loads last. */
  model: Object3D;
  words: GiantWords;
  searchlight: SpotLight;
}

/** What the collar does not show of the giant, and what hangs from his clothes. */
export function createRest({ model, words, searchlight }: Rest) {
  const steps = words.jeans.patches.map(({ id }) => id);
  const rows = Math.ceil(steps.length / 2);
  const [outfit, visitors] = [createOutfit(model), createVisitors(model, searchlight)];
  const hung = {
    tags: createTags(words.jacket.tags),
    patches: createPatches(steps, model.getObjectByName('Jeans') as Mesh<BufferGeometry>),
    note: createNote(),
  };
  const drawnHere = [hung.tags.root, hung.patches.root, hung.note.group];
  const root = new Group();
  root.add(outfit.root, ...drawnHere);

  return {
    root,
    ...hung,
    show: (moment: Moment, { lifted, lay, ...seen }: View) => {
      const aspect = seen.screen.width / seen.screen.height;
      const onAPhone = isUpright(aspect);
      outfit.fit(onAPhone);
      outfit.openTo(pullAt(moment.place));
      visitors.show(moment, { aspect, rows });
      hung.tags.show(moment, lifted);
      hung.patches.show(lifted);
      hung.note.show(moment, { shoes: words.jacket.tags.length + rows + 1, onAPhone });
      layOver(hung, lay, seen);
    },
    dispose: () => {
      [outfit, visitors].forEach((part) => part.dispose());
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
