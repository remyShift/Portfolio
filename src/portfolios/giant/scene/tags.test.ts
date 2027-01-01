import { describe, expect, it } from 'vitest';
import { giantWordsIn } from '../giantWords';
import { createTags } from './tags';

const TAGS = giantWordsIn('fr').jacket.tags;
const AT_REST = { swing: 0, time: 0, arrived: 1, flying: 0, round: 0 };

describe('the tags of the lining', () => {
  it('hang one at a time, each at its stop', () => {
    const tags = createTags(TAGS);

    const shownAt = TAGS.map((_, number) => {
      tags.show({ place: number + 1, ...AT_REST });
      return tags.all.filter(({ group }) => group.visible).map(({ project }) => project);
    });

    expect(shownAt).toEqual(TAGS.map(({ project }) => [project]));
  });
});
