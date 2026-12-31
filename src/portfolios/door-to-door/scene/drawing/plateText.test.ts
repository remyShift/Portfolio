import { describe, expect, it } from 'vitest';
import { sizeThatFits } from './plateText';

describe('the size of a word on a plate', () => {
  it('is the one asked for as long as the word holds, and less for a word that is too long', () => {
    expect(sizeThatFits({ size: 60, length: 200 }, 300)).toBe(60);
    expect(sizeThatFits({ size: 60, length: 600 }, 300)).toBe(30);
  });
});
