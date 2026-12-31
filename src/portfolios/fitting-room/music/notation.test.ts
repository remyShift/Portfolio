import { describe, expect, it } from 'vitest';
import { frequencyOf } from '@/lib/music/pitch';
import { chordOf, slideOf, strokesOf } from './notation';

describe('a chord', () => {
  it('is its keys joined by a plus, played together', () => {
    expect(chordOf('F3+C4+G#4')).toEqual([frequencyOf('F3'), frequencyOf('C4'), frequencyOf('G#4')]);
  });
});

describe('a bass note', () => {
  it('slides from a key to another when both are written', () => {
    expect(slideOf('G#1>F1')).toEqual({ from: frequencyOf('G#1'), to: frequencyOf('F1') });
  });

  it('stays on its key when it is alone', () => {
    expect(slideOf('F1')).toEqual({ from: frequencyOf('F1'), to: frequencyOf('F1') });
  });
});

describe('a hi-hat', () => {
  it('is struck once', () => {
    expect(strokesOf('hat', 0.4)).toEqual([{ after: 0, strength: 1 }]);
  });

  it('is struck lightly between the beats', () => {
    const [stroke] = strokesOf('soft', 0.4);

    expect(stroke?.strength).toBeLessThan(1);
    expect(stroke?.strength).toBeGreaterThan(0);
  });

  it('rolls as many times as written, evenly, for as long as the note is held', () => {
    const moments = strokesOf('roll4', 0.4).map(({ after }) => after);

    expect(moments).toEqual([0, 0.1, 0.2, expect.closeTo(0.3)]);
  });

  it('rolls louder and louder, up to a full stroke', () => {
    const strengths = strokesOf('roll6', 0.4).map(({ strength }) => strength);

    expect(strengths).toEqual(strengths.toSorted((one, other) => one - other));
    expect(new Set(strengths).size).toBe(6);
    expect(strengths.at(-1)).toBe(1);
  });

  it.each(['drum', 'roll', 'roll1'])('refuses what is not a stroke: %s', (sign) => {
    expect(() => strokesOf(sign, 0.4)).toThrow(sign);
  });
});
