import { Mesh, Texture, TextureLoader } from 'three';
import { expect, it, vi } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { STOPS } from '../stops';
import { createPictures } from './pictures';
import { AT_REST } from '../tour';

const show = (place: number) => {
  const pictures = createPictures({ onPicture: () => undefined });
  pictures.show({ ...AT_REST, place }, 5);
  return pictures;
};

it('hangs one picture for each project, the one in view the closest to the visitor', () => {
  const { hits } = show(STOPS.indexOf('kicksfolio'));

  expect(hits).toHaveLength(PROJECTS_FROM_THE_LATEST.length);
  const seen = hits.filter(({ visible }) => visible).toSorted((one, other) => other.position.z - one.position.z);
  expect(hits.indexOf(seen[0] ?? new Mesh())).toBe(PROJECTS_FROM_THE_LATEST.indexOf('kicksfolio'));
});

it('takes them all away for the contact', () => {
  expect(show(STOPS.indexOf('contact')).hits.filter(({ visible }) => visible)).toEqual([]);
});

it('asks for pictures no larger than what a wide screen shows', () => {
  const load = vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture());
  show(1);
  const asked = load.mock.calls.map(([address]) => address);
  load.mockRestore();

  expect(asked.length).toBeGreaterThan(0);
  for (const address of asked) expect(address).toContain('w=1080');
});
