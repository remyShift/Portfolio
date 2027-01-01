import { DefaultLoadingManager } from 'three';
import { afterEach, expect, it } from 'vitest';
import { modelAddress } from '@/lib/modelAddress';
import { modelOfOutfit } from '../wardrobe';
import { fetchOutfit } from './fetchOutfit';

afterEach(() => {
  DefaultLoadingManager.onStart = undefined;
});

it('asks for the outfit that the site serves now, which the browser keeps for good', () => {
  const asked: string[] = [];
  DefaultLoadingManager.onStart = (address) => asked.push(address);

  fetchOutfit('kasten').catch(() => undefined);

  expect(asked).toEqual([modelAddress(modelOfOutfit('kasten'))]);
});
