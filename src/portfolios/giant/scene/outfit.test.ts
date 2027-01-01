import { Box3, type Mesh, type Object3D } from 'three';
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

  it('writes its name beside his shoes on a wide screen, before them on a phone', () => {
    const nameOn = (screen: 'phone' | 'wide') => {
      const outfit = createOutfit(model);
      outfit.fit(screen === 'phone');
      return outfit.root.getObjectByName('Name')!.position.clone();
    };
    const [phone, wide] = [nameOn('phone'), nameOn('wide')];

    expect(Math.abs(phone.x)).toBeLessThan(0.3);
    expect(Math.abs(wide.x)).toBeGreaterThan(1.5);
    expect(phone.z).toBeGreaterThan(wide.z);
  });
});

describe('Volvic, the cat of Rémy', () => {
  it('sleeps on the letters of the city, wherever the screen puts them', () => {
    for (const onAPhone of [true, false]) {
      const outfit = createOutfit(model);
      outfit.fit(onAPhone);
      outfit.root.updateMatrixWorld(true);
      const [cat, letters] = ['Volvic', 'Name'].map((name) =>
        new Box3().setFromObject(outfit.root.getObjectByName(name)!),
      );

      expect(cat!.min.x).toBeGreaterThan(letters!.min.x);
      expect(cat!.max.x).toBeLessThan(letters!.max.x);
      expect(Math.abs(cat!.min.y - letters!.max.y)).toBeLessThan(0.2);
    }
  });
});

describe('the jacket', () => {
  it('opens with all that is sewn to its sides: its lining, its pockets, its zip', () => {
    createOutfit(model);
    const sewn = model.children.filter(
      ({ name }) => /^(Left|Right)/.test(name) && !/Sleeve|Hand|Shoe|Sole|Laces/.test(name),
    );

    expect(sewn).toHaveLength(14);
    // Flat in the model: what is not laid would hang in front of his chest.
    for (const part of sewn) expect((part as Mesh).customDepthMaterial).toBeDefined();
  });
});
