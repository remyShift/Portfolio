import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { LAST_STOP } from './questions';
import { createSwing, type Swing } from './swing';
import Tile from './Tile';

const HALF_SCREEN = window.innerWidth / 2;

describe('the tile at the end of the rope', () => {
  let swing: Swing;
  let tile: Element;

  beforeEach(() => {
    // jsdom captures no pointer.
    Object.assign(HTMLElement.prototype, { setPointerCapture: () => {} });
    swing = createSwing(LAST_STOP);
    const { container } = render(<Tile swing={swing} />);
    tile = container.firstElementChild ?? container;
  });

  const pressAt = (x: number, y: number) => fireEvent.pointerDown(tile, { isPrimary: true, clientX: x, clientY: y });
  const moveTo = (x: number, y: number) => fireEvent.pointerMove(tile, { isPrimary: true, clientX: x, clientY: y });

  it('turns the rope as much as the hand that holds it, without a jump when it is caught by a corner', () => {
    const caughtAt = swing.angle();
    pressAt(HALF_SCREEN, 300);
    moveTo(HALF_SCREEN, 310);
    expect(swing.angle()).toBeCloseTo(caughtAt);

    moveTo(HALF_SCREEN + 300, 300);
    expect(swing.angle()).toBeCloseTo(caughtAt - Math.PI / 4);
  });

  it('stays in the hand that holds it when a second finger comes and goes', () => {
    pressAt(HALF_SCREEN, 300);
    fireEvent.pointerUp(tile, { isPrimary: false });
    const heldAt = swing.angle();
    moveTo(HALF_SCREEN + 300, 300);

    expect(swing.angle()).toBeCloseTo(heldAt - Math.PI / 4);
  });
});
