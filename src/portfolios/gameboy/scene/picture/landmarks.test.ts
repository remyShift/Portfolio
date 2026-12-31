import { describe, expect, it } from 'vitest';
import { landmarkOf } from './landmarks';

describe('what stands beside a step of the trail', () => {
  it('is something, even for a step that nobody has drawn yet', () => {
    expect(landmarkOf('a-new-job').shapes).not.toHaveLength(0);
  });
});
