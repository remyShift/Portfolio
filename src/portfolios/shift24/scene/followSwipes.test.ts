import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTourOfTheOpenShop } from '../openShop.fixture';
import { scrollTo } from '../stops';
import { createTour, type Tour } from '../tour';
import { followSwipes } from './followSwipes';

describe('a finger that goes sideways', () => {
  let canvas: HTMLCanvasElement;
  let tour: Tour;
  let scrollRequest: ReturnType<typeof vi.fn<(scrolled: number) => void>>;
  let stopFollowing: () => void;

  beforeEach(() => {
    // jsdom captures no pointer.
    Object.assign(HTMLElement.prototype, { setPointerCapture: () => {} });
    canvas = document.createElement('canvas');
    tour = createTourOfTheOpenShop();
    tour.followScroll(scrollTo('e-commerce'));
    scrollRequest = vi.fn();
    tour.onScrollRequest(scrollRequest);
    stopFollowing = followSwipes(canvas, tour);
  });
  afterEach(() => stopFollowing());

  /** Goes across the screen, from a place to the next, in pixels. */
  const swipe = (places: number[], pointerType = 'touch') => {
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType, clientY: 300 };
    const [start = 0] = places;
    fireEvent.pointerDown(canvas, { ...pointer, clientX: start });
    for (const clientX of places) fireEvent.pointerMove(canvas, { ...pointer, clientX });
    fireEvent.pointerUp(canvas, pointer);
  };

  it('pulls the next fridge from the right', () => {
    swipe([300, 280, 200]);

    expect(scrollRequest.mock.calls).toEqual([[scrollTo('kicksfolio')]]);
  });

  it('pulls the one before from the left', () => {
    swipe([100, 120, 200]);

    expect(scrollRequest.mock.calls).toEqual([[scrollTo('kasten')]]);
  });

  it('moves nobody when it hardly slides', () => {
    swipe([100, 92, 80]);

    expect(scrollRequest).not.toHaveBeenCalled();
  });

  it('goes one fridge further without waiting for the finger to lift, however far it goes', () => {
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: 'touch', clientY: 300 };
    fireEvent.pointerDown(canvas, { ...pointer, clientX: 380 });

    for (const clientX of [370, 300, 200, 100, 20]) fireEvent.pointerMove(canvas, { ...pointer, clientX });

    expect(scrollRequest.mock.calls).toEqual([[scrollTo('kicksfolio')]]);
  });

  it('is not the mouse, which wipes the glasses', () => {
    swipe([300, 280, 200], 'mouse');

    expect(scrollRequest).not.toHaveBeenCalled();
  });

  it('does not open the doors of the shop, which wait for a press', () => {
    stopFollowing();
    tour = createTour();
    stopFollowing = followSwipes(canvas, tour);

    swipe([300, 280, 200]);

    expect(tour.isOpen.get()).toBe(false);
  });
});
