import { describe, expect, it } from 'vitest';
import { createLoop } from '@/lib/music/loop';
import { lengthOf } from '@/lib/music/score';
import { LOOKBOOK } from './lookbook';
import { chordOf, slideOf, strokesOf } from './notation';

const SECONDS_IN_A_MINUTE = 60;
const STEPS_IN_A_BAR = 16;

describe('the music of the fitting room', () => {
  const loop = createLoop(LOOKBOOK);
  const notes = loop.notesBetween(0, loop.seconds);

  it('takes more than a minute to come back', () => {
    expect(loop.seconds).toBeGreaterThan(SECONDS_IN_A_MINUTE);
  });

  it.each(LOOKBOOK.sections.map((section, index) => [index + 1, Object.values(section)] as const))(
    'has voices of the same number of whole bars in section %i',
    (_, parts) => {
      const [length = 0, ...others] = new Set(parts.map(lengthOf));
      expect(others).toEqual([]);
      expect(length % STEPS_IN_A_BAR).toBe(0);
    },
  );

  it('is written with signs that its instruments can play', () => {
    for (const { voice, key, seconds } of notes) {
      if (voice === 'hat') expect(strokesOf(key, seconds)).not.toEqual([]);
      else if (voice === 'clap') expect(key).toBe('clap');
      else if (voice === 'bass') expect(slideOf(key).to).toBeGreaterThan(0);
      else expect(chordOf(key)).not.toEqual([]);
    }
  });
});
