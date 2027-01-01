import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTour } from '../tour';
import { followPointer } from './followPointer';
import { createTrail } from './trail';

const LONG_ENOUGH = 5;
let listening: AbortController;

function setUp() {
  const tour = createTour();
  const trail = createTrail(10);
  trail.cover({ width: window.innerWidth, height: window.innerHeight });
  followPointer({ tour, trail, signal: listening.signal });
  const isLit = () => trail.grid().heat.some((heat) => heat > 0);
  const gaze = () => {
    tour.advance(LONG_ENOUGH);
    return tour.moment().gaze;
  };
  return { tour, isLit, gaze };
}

const move = (pointerType: string) =>
  window.dispatchEvent(new PointerEvent('pointermove', { pointerType, clientX: window.innerWidth, clientY: 0 }));

describe('the pointer in the room', () => {
  beforeEach(() => {
    listening = new AbortController();
  });
  afterEach(() => listening.abort());

  it('draws the eye of the avatar and leaves its trail, until it leaves the page', () => {
    const { isLit, gaze } = setUp();

    move('mouse');
    expect(isLit()).toBe(true);
    expect(gaze()).toEqual({ x: 1, y: 1 });

    document.documentElement.dispatchEvent(new PointerEvent('pointerleave'));
    expect(gaze()).toEqual({ x: 0, y: 0 });
  });

  it('is not a finger, which only scrolls', () => {
    const { isLit, gaze } = setUp();

    move('touch');

    expect(isLit()).toBe(false);
    expect(gaze()).toEqual({ x: 0, y: 0 });
  });

  it('leaves nothing for who prefers less motion', () => {
    const { tour, isLit } = setUp();
    tour.preferLessMotion(true);

    move('mouse');

    expect(isLit()).toBe(false);
  });
});
