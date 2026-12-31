import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createObservable } from '@/scene/observable';
import { PATIENCE } from './arrival';
import { createDraw, type Draw } from './draw';
import { ENTRY_SECONDS } from './stages';
import { useReveal } from './useReveal';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('what the wheel hides once the camera is in', () => {
  it('shows as soon as its scene is drawn', () => {
    const { draw, isDrawn } = wakingPortfolio();
    expect(draw.stage.get()).toBe('waking');

    act(() => isDrawn.set(true));

    expect(draw.stage.get()).toBe('over');
  });

  it('shows after a while even if its scene never comes', () => {
    const { draw } = wakingPortfolio();

    act(() => vi.advanceTimersByTime(PATIENCE * 1000 - 1));
    expect(draw.stage.get()).toBe('waking');

    act(() => vi.advanceTimersByTime(1));
    expect(draw.stage.get()).toBe('over');
  });
});

function wakingPortfolio() {
  const draw = createDraw('gameboy', () => 0.5);
  const isDrawn = createObservable(false);
  renderHook(() => useReveal(draw, isDrawn));
  act(() => goIn(draw));
  return { draw, isDrawn };
}

function goIn(draw: Draw) {
  draw.awaitWheel();
  draw.show();
  draw.openChoice();
  draw.choose('gameboy');
  for (let passed = 0; passed < ENTRY_SECONDS + 0.1; passed += 0.05) draw.advance(0.05);
}
