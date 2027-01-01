import { describe, expect, it, vi } from 'vitest';
import { createRack } from './rack';
import { type Stop, STOPS } from './stops';
import type { StopWithOutfit } from './wardrobe';

/** A rack whose outfits come when the test says so. */
function setUp() {
  const onTheWay = new Map<StopWithOutfit, { arrive: () => Promise<void>; getLost: () => Promise<void> }>();
  const asked: StopWithOutfit[] = [];
  const hung: StopWithOutfit[] = [];
  const freed: string[] = [];
  let worn: Stop = 'name';
  const rack = createRack<string>({
    fetchOutfit: (stop) => {
      asked.push(stop);
      const { promise, resolve, reject } = Promise.withResolvers<string>();
      onTheWay.set(stop, {
        arrive: () => Promise.resolve(resolve(`outfit of ${stop}`)),
        getLost: () => Promise.resolve(reject(new Error('offline'))),
      });
      return promise;
    },
    hangUp: (stop) => {
      hung.push(stop);
      return () => hung.splice(hung.indexOf(stop), 1);
    },
    free: (outfit) => freed.push(outfit),
    isWorn: (stop) => stop === worn,
  });
  const at = (stop: Stop) => rack.prepare(STOPS.indexOf(stop));
  const settle = async (stop: StopWithOutfit, how: 'arrive' | 'getLost' = 'arrive') => {
    await onTheWay.get(stop)?.[how]();
    await vi.waitFor(() => undefined);
  };
  const wear = (stop: Stop) => {
    worn = stop;
  };
  return { wear, rack, at, settle, asked, hung, freed };
}

describe('the rack of outfits', () => {
  it('only asks for the next outfit when the page opens: that of his name came with the avatar', () => {
    const { at, asked } = setUp();

    at('name');

    expect(asked).toEqual(['kasten']);
  });

  it('asks for the outfits around a stop, its own first, and each once', () => {
    const { at, asked } = setUp();

    at('kicksfolio');
    at('kicksfolio');

    expect(asked).toEqual(['kicksfolio', 'e-commerce', 'drumn-learn']);
  });

  it('hangs an outfit up once it has come', async () => {
    const { at, settle, hung } = setUp();

    at('name');
    expect(hung).toEqual([]);
    await settle('kasten');

    expect(hung).toEqual(['kasten']);
  });

  it('puts away what the visitor left behind: a phone could not hold them all', async () => {
    const { at, settle, hung, freed } = setUp();

    at('name');
    await settle('kasten');
    at('enigma');

    expect(hung).toEqual([]);
    expect(freed).toEqual(['outfit of kasten']);
  });

  it('keeps what the avatar wears until it wears something else, however far the visitor goes', async () => {
    const { at, settle, wear, hung, freed } = setUp();

    at('name');
    await settle('kasten');
    wear('kasten');
    at('contact');
    expect(hung).toEqual(['kasten']);
    wear('contact');
    at('contact');

    expect(hung).toEqual([]);
    expect(freed).toEqual(['outfit of kasten']);
  });

  it('does not hang up an outfit that comes after the visitor has gone', async () => {
    const { at, settle, hung, freed } = setUp();

    at('name');
    at('enigma');
    await settle('kasten');

    expect(hung).toEqual([]);
    expect(freed).toEqual(['outfit of kasten']);
  });

  it('asks again for an outfit that got lost, when the visitor comes back', async () => {
    const { at, settle, asked, hung } = setUp();

    at('name');
    await settle('kasten', 'getLost');
    at('name');
    expect(asked).toEqual(['kasten']);
    at('enigma');
    at('name');
    await settle('kasten');

    expect(asked.filter((stop) => stop === 'kasten')).toHaveLength(2);
    expect(hung).toEqual(['kasten']);
  });

  it('keeps nothing once the scene goes away', async () => {
    const { rack, at, settle, wear, hung, freed } = setUp();

    at('kasten');
    await settle('kasten');
    wear('kasten');
    rack.dispose();
    await settle('e-commerce');

    expect(hung).toEqual([]);
    expect(freed).toEqual(['outfit of kasten', 'outfit of e-commerce']);
  });
});
