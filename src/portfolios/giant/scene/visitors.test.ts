import { Box3, Mesh, type Object3D } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { FLOOR } from './body';
import { readGiantModel, readVisitors } from './giantModel';
import { createOutfit } from './outfit';
import { createVisitors } from './visitors';

const ROWS = 4;
const SHOES = 10;
const PHONE = 390 / 844;
const WIDE = 16 / 9;

let model: Object3D;
let visitorsModel: Object3D;
beforeAll(async () => {
  [model, visitorsModel] = await Promise.all([readGiantModel(), readVisitors()]);
});

/** The scene at a stop, with who comes to see him. */
function visitorsAt(place: number, { aspect, time = 0 }: { aspect: number; time?: number }) {
  const outfit = createOutfit(model);
  outfit.fit(aspect < 1);
  const visitors = createVisitors(visitorsModel.clone());
  visitors.show({ place, time, flying: time, round: time, arrived: 1 }, { aspect, rows: ROWS });
  visitors.root.updateMatrixWorld(true);
  model.updateMatrixWorld(true);
  const find = (name: string) => (visitors.root.getObjectByName(name) ?? model.getObjectByName(name))!;
  return { find, boxOf: (name: string) => new Box3().setFromObject(find(name)) };
}

describe('Volvic, the cat of Rémy', () => {
  it.each([
    ['a phone', PHONE],
    ['a wide screen', WIDE],
  ])('lands on the letters of the city, on %s', (_, aspect) => {
    const { boxOf } = visitorsAt(SHOES, { aspect });
    const [cat, letters] = [boxOf('Volvic'), boxOf('Name')];

    expect(cat.min.x).toBeGreaterThan(letters.min.x);
    expect(cat.max.x).toBeLessThan(letters.max.x);
    expect(Math.abs(cat.min.y - letters.max.y)).toBeLessThan(0.1);
  });

  it('is in the air until then', () => {
    expect(visitorsAt(SHOES - 1, { aspect: WIDE }).boxOf('Volvic').min.y).toBeGreaterThan(FLOOR + 1);
  });
});

describe('the helicopter of the police', () => {
  it('turns its rotor', () => {
    const turnAt = (time: number) => visitorsAt(0, { aspect: WIDE, time }).find('Rotor').rotation.y;

    expect(turnAt(0.05)).not.toBeCloseTo(turnAt(0));
  });
});

it('nobody who flies around him puts a dark spot on his clothes', () => {
  const { find } = visitorsAt(0, { aspect: WIDE });
  const visitors = ['Volvic', 'VolvicCanopy', 'Helicopter', 'Rotor'].map((name) => find(name));

  // With the shadows of this scene, what receives one throws one too.
  for (const { castShadow, receiveShadow } of visitors) expect(castShadow || receiveShadow).toBe(false);
});

it('everything that flies in is drawn from the first image, or it would stop the scene as it comes', () => {
  const culled: Object3D[] = [];
  const { root } = createVisitors(visitorsModel.clone());
  root.traverse((part) => {
    if (part instanceof Mesh && part.frustumCulled) culled.push(part);
  });

  expect(culled).toEqual([]);
});
