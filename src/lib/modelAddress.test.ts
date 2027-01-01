import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { modelAddress } from './modelAddress';

// Why: a browser keeps a model for good. With a former version, a visitor who came before would keep the former model.
it('asks for a model with the version of what its file holds', () => {
  const content = createHash('sha256').update(readFileSync('public/models/wheel.glb')).digest('hex');

  const [file, version] = modelAddress('/models/wheel.glb').split('?v=');

  expect(file).toBe('/models/wheel.glb');
  expect(version).toMatch(/^\w{8}$/);
  expect(content.startsWith(version!)).toBe(true);
});
