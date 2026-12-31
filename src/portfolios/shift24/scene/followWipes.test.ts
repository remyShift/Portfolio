import { fireEvent } from '@testing-library/react';
import { Mesh, PerspectiveCamera, PlaneGeometry } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTourOfTheOpenShop } from '../openShop.fixture';
import { scrollTo } from '../stops';
import { followWipes } from './followWipes';

const SCREEN = new DOMRect(0, 0, 400, 800);

describe('a hand on the glass of a fridge', () => {
  let canvas: HTMLCanvasElement;
  let stopFollowing: () => void;
  // Why: jsdom has no canvas to paint the fog on.
  const wipe = vi.fn(() => 1);

  beforeEach(() => {
    // jsdom has no layout.
    canvas = document.createElement('canvas');
    canvas.getBoundingClientRect = () => SCREEN;
    const camera = new PerspectiveCamera(40, SCREEN.width / SCREEN.height);
    camera.position.z = 5;
    camera.updateMatrixWorld();
    const tour = createTourOfTheOpenShop();
    tour.followScroll(scrollTo('kasten'));
    wipe.mockClear();
    stopFollowing = followWipes({ canvas, camera }, tour, [
      { project: 'kasten', glass: new Mesh(new PlaneGeometry(10, 10)), fogged: { wipe } },
    ]);
  });
  afterEach(() => stopFollowing());

  const slide = (pointerType: string) => {
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType, clientY: 400 };
    fireEvent.pointerDown(canvas, { ...pointer, clientX: 100 });
    for (const clientX of [150, 200]) fireEvent.pointerMove(canvas, { ...pointer, clientX });
  };

  it('wipes with the mouse', () => {
    slide('mouse');

    expect(wipe).toHaveBeenCalledTimes(2);
  });

  it('leaves no mark with a finger', () => {
    slide('touch');

    expect(wipe).not.toHaveBeenCalled();
  });
});
