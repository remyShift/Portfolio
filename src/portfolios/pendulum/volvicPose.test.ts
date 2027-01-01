import { describe, expect, it } from 'vitest';
import { scrollToStop } from './pageScroll';
import { createSwing } from './swing';
import { volvicBefore } from './volvicPose';

const LAST_STOP = 12;

/** Volvic while a hand holds the tile there. */
function volvicWithTileAt(angle: number) {
  const swing = createSwing(LAST_STOP);
  swing.grab();
  swing.dragTo(angle);
  return volvicBefore(swing);
}

describe('Volvic on the home page', () => {
  it('follows the tile with his head and his eyes', () => {
    const [left, right] = [volvicWithTileAt(0.7), volvicWithTileAt(-1)];

    expect(left.head).toBeLessThan(0);
    expect(right.head).toBeGreaterThan(0);
    expect(left.gaze.x).toBeLessThan(0);
    expect(right.gaze.x).toBeGreaterThan(0);
  });

  it('lifts a paw when the tile swings over him, and puts it down as it leaves', () => {
    const paws = [0.7, 0, -0.6].map((angle) => volvicWithTileAt(angle).paw);

    expect(paws).toEqual([0, 0, 1]);
  });

  it('goes down as the page takes the rope, and stays there for the questions', () => {
    const swing = createSwing(LAST_STOP);
    const atHome = volvicBefore(swing).sunk;
    swing.followScroll(scrollToStop(1));
    const sunk = Array.from({ length: 180 }, () => {
      swing.advance(1 / 60);
      return volvicBefore(swing).sunk;
    });

    expect(atHome).toBe(0);
    expect(sunk[0]).toBeLessThan(0.1);
    expect(sunk.at(-1)).toBe(1);
    expect(sunk).toEqual(sunk.toSorted((one, other) => one - other));
  });
});
