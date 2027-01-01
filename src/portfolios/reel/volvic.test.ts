import { describe, expect, it } from 'vitest';
import { EXPERIENCES } from '@/content/experiences';
import { createStrip } from './strip';
import { poseOn } from './volvic';

describe('Volvic on the film', () => {
  it('sleeps on the name of Rémy at the start, and walks out of the last frame', () => {
    const strip = createStrip(EXPERIENCES, '2027-01-01');

    expect(poseOn(strip[0].id)).toBe('asleep');
    expect(poseOn(strip.at(-1)!.id)).toBe('leaving');
  });

  it('touches the full stop of the first no that is seen, and has dropped it on the next one', () => {
    const seen = createStrip(EXPERIENCES, '2027-01-01').map(({ id }) => poseOn(id));

    expect(seen.indexOf('touching')).toBeGreaterThan(0);
    expect(seen.indexOf('dropping')).toBe(seen.indexOf('touching') + 1);
  });

  it('sleeps on the letters of a step added since', () => {
    expect(poseOn('next-job')).toBe('asleep');
  });
});
