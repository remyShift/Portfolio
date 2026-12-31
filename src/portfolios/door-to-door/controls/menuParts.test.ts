import { describe, expect, it } from 'vitest';
import { pairsFromTheTop } from './menuParts';

describe('the parts of the menu', () => {
  it('hold two floors each, and the lowest one alone when they are odd', () => {
    expect(pairsFromTheTop(['maximo', 'ada', 'your-place'])).toEqual([['your-place', 'ada'], ['maximo']]);
  });
});
