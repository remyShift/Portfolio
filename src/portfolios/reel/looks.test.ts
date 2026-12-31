import { describe, expect, it } from 'vitest';
import { EXPERIENCES } from '@/content/experiences';
import { lookOf } from './looks';
import { createStrip } from './strip';

// The least contrast that WCAG asks for a text of any size.
const READABLE = 4.5;

function contrastOf(one: string, other: string): number {
  const [light = 0, dark = 0] = [one, other].map(luminanceOf).toSorted((first, second) => second - first);
  return (light + 0.05) / (dark + 0.05);
}

function luminanceOf(colour: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const value = parseInt(colour.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

describe('the colours of a frame', () => {
  it('can be read, on the page and on the film, even for a step that nobody has painted', () => {
    const ids = [...createStrip(EXPERIENCES, '2027-01-01').map(({ id }) => id), 'next-job'];

    for (const id of ids) {
      const { ground, ink, film, letters } = lookOf(id);
      expect(contrastOf(ground, ink), id).toBeGreaterThanOrEqual(READABLE);
      expect(contrastOf(film, letters), id).toBeGreaterThanOrEqual(3);
    }
  });
});
