// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { modelVersionsIn } from './model-versions.mjs';

let served: string;

beforeEach(() => {
  served = mkdtempSync(join(tmpdir(), 'served-'));
  mkdirSync(join(served, 'models/outfits'), { recursive: true });
  writeFileSync(join(served, 'models/wheel.glb'), 'a wheel');
  writeFileSync(join(served, 'models/outfits/pink.glb'), 'a pink outfit');
});

afterEach(() => rmSync(served, { recursive: true, force: true }));

describe('the versions of the models', () => {
  it('gives one to each model that the site serves, by its address', () => {
    expect(Object.keys(modelVersionsIn(served)).toSorted()).toEqual(['/models/outfits/pink.glb', '/models/wheel.glb']);
  });

  it('changes the one of a model whose file changes, and no other', () => {
    const before = modelVersionsIn(served);

    writeFileSync(join(served, 'models/wheel.glb'), 'a wheel with one more seat');

    const after = modelVersionsIn(served);
    expect(after['/models/wheel.glb']).not.toBe(before['/models/wheel.glb']);
    expect(after['/models/outfits/pink.glb']).toBe(before['/models/outfits/pink.glb']);
  });
});
