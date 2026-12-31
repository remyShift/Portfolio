import { describe, expect, it } from 'vitest';
import { decorBehind } from './decors';

describe('what is behind a door', () => {
  it('is a workplace like any other, where nothing is drawn yet', () => {
    const workplace = decorBehind('bakery');

    expect(workplace.length).toBeGreaterThan(0);
    expect(decorBehind('florist')).toBe(workplace);
    expect(decorBehind('kasten')).not.toBe(workplace);
  });

  it('is nothing at School 42, whose door never opens', () => {
    expect(decorBehind('school-42')).toEqual([]);
  });
});
