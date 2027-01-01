import { renderHook } from '@testing-library/react';
import { DefaultLoadingManager } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { modelAddress } from '@/lib/modelAddress';
import { useModel } from './useModel';

afterEach(() => {
  DefaultLoadingManager.onStart = undefined;
});

it('asks for the model that the site serves now, not for a former one that the browser kept', () => {
  const asked: string[] = [];
  DefaultLoadingManager.onStart = (address) => asked.push(address);

  renderHook(() => useModel('/models/wheel.glb', vi.fn()));

  expect(asked).toContain(modelAddress('/models/wheel.glb'));
});
