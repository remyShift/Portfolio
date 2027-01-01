import type { Object3D } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { readGiantModel } from './giantModel';
import { createOutfit } from './outfit';

let model: Object3D;
beforeAll(async () => {
  model = await readGiantModel();
});

describe('the city at his feet', () => {
  const shownOn = (screen: 'phone' | 'wide') => {
    const outfit = createOutfit(model);
    outfit.fit(screen === 'phone');
    const { x } = outfit.root.getObjectByName('Hill')!.position;
    const isShown = (name: string) => outfit.root.getObjectByName(name)!.visible;
    return { hill: Math.abs(x), wide: isShown('WideHousesWalls'), upright: isShown('UprightHousesWalls') };
  };

  it('brings the hill and the towers closer to his shoes on a phone, and builds around them', () => {
    const [phone, wide] = [shownOn('phone'), shownOn('wide')];

    expect(phone.hill).toBeLessThan(wide.hill);
    expect(phone).toMatchObject({ wide: false, upright: true });
    expect(wide).toMatchObject({ wide: true, upright: false });
  });
});
