import { Box3, Light, type Object3D, PerspectiveCamera, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { giantWordsIn } from '../giantWords';
import type { Box, SpotId } from '../controls/spots';
import { createGiant } from './giant';
import { readCollar, readRest, readVisitors } from './giantModel';
import { createRest } from './rest';
import { createVisitors } from './visitors';

const WORDS = giantWordsIn('fr');
const PHONE = { width: 390, height: 844 };

let collar: Object3D;
let rest: Object3D;
let visitors: Object3D;
beforeAll(async () => {
  [collar, rest, visitors] = await Promise.all([readCollar(), readRest(), readVisitors()]);
});

/** Him once all of it has come. */
function createWholeGiant() {
  const giant = createGiantAtTheCollar();
  giant.welcome(createVisitors(visitors.clone()));
  giant.complete(createRest({ model: rest.clone(), words: WORDS }));
  return giant;
}

const createGiantAtTheCollar = () => createGiant({ collar: collar.clone(), words: WORDS });

/** Where the scene lays what can be pressed, on a phone. */
function spotsAt(place: number): Map<SpotId, Box> {
  const laid = new Map<SpotId, Box>();
  const giant = createWholeGiant();
  const camera = new PerspectiveCamera(26, PHONE.width / PHONE.height, 0.5, 80);
  const lay = (id: SpotId, box: Box | null) => box && laid.set(id, box);
  giant.show(
    { place, swing: 0, time: 0, arrived: 1, flying: 0, round: 0 },
    { camera, screen: PHONE, lifted: null, lay },
  );
  return laid;
}

describe('what can be pressed on the giant', () => {
  it('is the tag of the project in view, and its link on it', () => {
    const spots = spotsAt(1);

    expect([...spots.keys()]).toEqual(['tag:kasten', 'link:kasten']);
    const [tag, link] = [...spots.values()];
    expect(tag!.left).toBeGreaterThan(0);
    expect(tag!.left + tag!.width).toBeLessThan(PHONE.width);
    expect(link!.top).toBeGreaterThan(tag!.top + tag!.height / 2);
    expect(link!.top + link!.height).toBeLessThan(tag!.top + tag!.height);
    // As large as a finger.
    expect(link!.height).toBeGreaterThan(30);
  });

  it('is each patch of the row in view, before the note on the laces comes', () => {
    const { patches } = WORDS.jeans;
    const spots = spotsAt(5 + patches.length / 2);

    for (const { id } of patches.slice(-2)) expect(spots.has(`patch:${id}`)).toBe(true);
    expect(spots.has('note')).toBe(false);
  });

  it('is where to write, at the shoes', () => {
    const note = spotsAt(6 + WORDS.jeans.patches.length / 2).get('note');

    expect(note!.height).toBeGreaterThan(30);
  });
});

describe('Volvic at the end of the way', () => {
  it('leaves the note free, for it to be read and pressed on a phone', () => {
    const camera = new PerspectiveCamera(26, PHONE.width / PHONE.height, 0.5, 80);
    const note: Box[] = [];
    const giant = createWholeGiant();
    const lay = (id: SpotId, box: Box | null) => id === 'note' && box && note.push(box);
    const place = 6 + WORDS.jeans.patches.length / 2;
    giant.show(
      { place, swing: 0, time: 0, arrived: 1, flying: 0, round: 0 },
      { camera, screen: PHONE, lifted: null, lay },
    );
    giant.root.updateMatrixWorld(true);

    const canopy = new Box3().setFromObject(giant.root.getObjectByName('VolvicCanopy')!);
    const top = new Vector3(canopy.min.x, canopy.max.y, canopy.max.z).project(camera).y;

    expect(((1 - top) / 2) * PHONE.height).toBeGreaterThan(note[0]!.top + note[0]!.height);
  });
});

describe('the giant at the collar, before the rest of him has come', () => {
  const lightsOf = ({ root }: { root: Object3D }) => {
    const lights: Object3D[] = [];
    root.traverseVisible((part) => part instanceof Light && lights.push(part));
    return lights.length;
  };

  it('wears the top of his jeans until they come', () => {
    const giant = createGiantAtTheCollar();
    const hips = giant.root.getObjectByName('Hips')!;
    expect(hips.visible).toBe(true);

    giant.complete(createRest({ model: rest.clone(), words: WORDS }));
    expect(hips.visible).toBe(false);
    expect(giant.root.getObjectByName('Jeans')).toBeDefined();
  });

  it('has who flies around him before the rest of him', () => {
    const giant = createGiantAtTheCollar();

    giant.welcome(createVisitors(visitors.clone()));

    expect(giant.root.getObjectByName('Volvic')).toBeDefined();
    expect(giant.root.getObjectByName('Helicopter')).toBeDefined();
  });

  it('has all his lights: one more would prepare every shader again, and stop the image', () => {
    const giant = createGiantAtTheCollar();
    const atTheCollar = lightsOf(giant);

    // He is drawn several times while each of them gets ready.
    const ready = createVisitors(visitors.clone());
    expect(lightsOf(giant)).toBe(atTheCollar);

    giant.welcome(ready);
    expect(lightsOf(giant)).toBe(atTheCollar);

    giant.complete(createRest({ model: rest.clone(), words: WORDS }));
    expect(lightsOf(giant)).toBe(atTheCollar);
  });
});
