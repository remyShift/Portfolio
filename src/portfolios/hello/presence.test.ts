import { describe, expect, it } from 'vitest';
import { presenceOf } from './presence';
import { ON_THE_WAY } from './visit';

const SECOND = 1;

describe('the presence of the words of a section', () => {
  it('is gone before the line starts to change, for the change to be seen', () => {
    expect(presenceOf(SECOND, SECOND)).toBe(1);
    expect(presenceOf(SECOND, SECOND + ON_THE_WAY.from / 2)).toBeCloseTo(0.5);
    expect(presenceOf(SECOND, SECOND + ON_THE_WAY.from)).toBeCloseTo(0);
    expect(presenceOf(SECOND, SECOND + 1)).toBe(0);
  });

  it('is whole while the section comes', () => {
    expect(presenceOf(SECOND, 0.5)).toBe(1);
  });
});
