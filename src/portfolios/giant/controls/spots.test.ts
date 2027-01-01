import { expect, it } from 'vitest';
import { createSpots } from './spots';

it('lays a link over the place where the scene prints it, and takes it away with it', () => {
  const spots = createSpots();
  const link = document.createElement('a');
  const forget = spots.follow('link:kasten', link);

  spots.lay('link:kasten', { left: 10, top: 20, width: 200, height: 50 });
  expect(link.style).toMatchObject({ translate: '10px 20px', width: '200px', height: '50px' });
  expect(link.dataset).toHaveProperty('shown');

  spots.lay('link:kasten', null);
  expect(link.dataset).not.toHaveProperty('shown');

  forget();
  spots.lay('link:kasten', { left: 0, top: 0, width: 1, height: 1 });
  expect(link.dataset).not.toHaveProperty('shown');
});
