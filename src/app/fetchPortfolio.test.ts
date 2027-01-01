import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { modelAddress } from '@/lib/modelAddress';
import { fetchPortfolio } from './fetchPortfolio';

it('fetches the GameBoy at the address where its scene takes it, for it to come only once', () => {
  renderHook(() => fetchPortfolio('gameboy'));

  const model = document.head.querySelector('link[rel="preload"][as="fetch"]');
  expect(model).toHaveAttribute('href', modelAddress('/models/gameboy.glb'));
});
