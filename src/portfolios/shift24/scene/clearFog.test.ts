import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTourOfTheOpenShop } from '../openShop.fixture';
import { scrollTo } from '../stops';
import type { Tour } from '../tour';
import { clearFog } from './clearFog';

describe('the glasses in front of a finger', () => {
  let tour: Tour;
  // Why: jsdom has no canvas to paint the fog on.
  const fridges = (['kasten', 'e-commerce'] as const).map((project) => ({ project, fogged: { clear: vi.fn() } }));
  const [kasten, eCommerce] = fridges;

  beforeEach(() => {
    vi.clearAllMocks();
    tour = createTourOfTheOpenShop();
    tour.followScroll(scrollTo('kasten'));
  });

  it('lose their fog on the fridge in view, image after image, until it is all gone', () => {
    tour.pressWith('finger');

    const isLeaving = [0.5, 0.5, 0.5].map((elapsed) => clearFog(tour, fridges, elapsed));

    expect(isLeaving).toEqual([true, true, false]);
    expect(kasten!.fogged.clear.mock.calls).toEqual([[0.5], [1]]);
    expect(eCommerce!.fogged.clear).not.toHaveBeenCalled();
  });
});
