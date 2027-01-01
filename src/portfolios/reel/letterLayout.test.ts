import { describe, expect, it } from 'vitest';
import { layLetters } from './letterLayout';
import type { Pose } from './volvic';

const WINDOW = { width: 900, height: 660 };
// A font where each letter is 0.7 wide, and as high.
const measure = (text: string) => ({ width: text.length * 70, height: 70 });

const lay = (text: string, pose: Pose) => layLetters({ text, pose, window: WINDOW, measure });

describe('the letters of a frame with Volvic', () => {
  it('leave him the room to stand on them, both in the middle of the height', () => {
    const { baseline, height, volvic } = lay('SPASH', 'walking');

    expect(volvic.y).toBeCloseTo(baseline - height);
    const above = volvic.y - volvic.height;
    expect(above).toBeGreaterThan(0);
    expect(above).toBeCloseTo(WINDOW.height - baseline);
  });

  it('stay inside the frame, whatever their number', () => {
    for (const text of ['ADA', 'TO BE CONTINUED']) {
      const { left, size } = lay(text, 'asleep');

      expect(left).toBeGreaterThan(0);
      expect(left * 2 + (measure(text).width * size) / 100).toBeCloseTo(WINDOW.width);
    }
  });

  it('let him leave by the edge of the frame', () => {
    const { volvic } = lay('À SUIVRE', 'leaving');

    expect(volvic.x).toBeGreaterThan(WINDOW.width * 0.9);
  });

  it('put the full stop under his paw, then on the ground, away from the letters', () => {
    const touched = lay('NON.', 'touching');
    const dropped = lay('NON.', 'dropping');

    expect(touched.letters).toBe('NON');
    expect(touched.fullStop!.y + touched.fullStop!.radius).toBeCloseTo(touched.baseline);
    expect(touched.fullStop!.y - touched.fullStop!.radius).toBeGreaterThan(touched.volvic.y + touched.volvic.reach);
    expect(dropped.fullStop!.x).toBeGreaterThan(touched.fullStop!.x);
    expect(dropped.fullStop!.y).toBeGreaterThan(dropped.baseline);
  });

  it('have no full stop to play with when none is written', () => {
    expect(lay('NON', 'touching')).toMatchObject({ letters: 'NON', fullStop: null });
  });
});
