import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { modelAddress } from '@/lib/modelAddress';
import FirstImage from './FirstImage';
import { GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT } from './model';
import Poster from './Poster';

const fetched = (kind: 'fetch' | 'image') => [
  ...document.head.querySelectorAll<HTMLLinkElement>(`link[rel="preload"][as="${kind}"]`),
];

describe('what the first image of the giant needs', () => {
  beforeEach(() => document.head.replaceChildren());

  it('fetches what the collar shows of him, without waiting for what draws him', () => {
    render(<FirstImage />);

    expect(fetched('fetch').map((link) => link.getAttribute('href'))).toEqual(
      [GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT].map(modelAddress),
    );
    // A browser that only shows his words must not load him.
    expect(fetched('fetch').map(({ media }) => media)).toEqual(['(scripting: enabled)', '(scripting: enabled)']);
  });

  it('fetches first the picture of him that this screen shows', () => {
    const { container } = render(<Poster />);
    const upright = container.querySelector('source')!;

    render(<FirstImage />);

    expect(fetched('image').map((link) => [link.getAttribute('href'), link.media])).toEqual([
      [upright.getAttribute('srcset'), upright.media],
      [container.querySelector('img')!.getAttribute('src'), `not all and ${upright.media}`],
    ]);
    expect(fetched('image').map((link) => link.getAttribute('fetchpriority'))).toEqual(['high', 'high']);
  });
});
