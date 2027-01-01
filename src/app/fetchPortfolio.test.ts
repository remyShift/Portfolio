import { renderHook } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { modelAddress } from '@/lib/modelAddress';
import { GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT } from '@/portfolios/giant/model';
import { fetchPortfolio } from './fetchPortfolio';

const fetchedModels = () =>
  [...document.head.querySelectorAll('link[rel="preload"][as="fetch"]')].map((link) => link.getAttribute('href'));

beforeEach(() => document.head.replaceChildren());

it('fetches the GameBoy at the address where its scene takes it, for it to come only once', () => {
  renderHook(() => fetchPortfolio('gameboy'));

  expect(fetchedModels()).toEqual([modelAddress('/models/gameboy.glb')]);
});

it('fetches what the first image of the giant shows, and leaves the rest of him to his page', () => {
  renderHook(() => fetchPortfolio('giant'));

  expect(fetchedModels()).toEqual([GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT].map(modelAddress));
});
