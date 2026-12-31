import { fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createTour } from '../tour';
import { useHand } from './useHand';

describe('what the visitor presses with', () => {
  it.each([
    ['touch', false],
    ['pen', false],
    ['mouse', true],
  ])('tells the visit about a press of the %s, anywhere on the page', (pointerType, isToWipe) => {
    const tour = createTour();
    tour.pressWith(isToWipe ? 'finger' : 'mouse');
    renderHook(() => useHand(tour));

    fireEvent.pointerDown(document.body, { pointerType });

    expect(tour.isToWipe.get()).toBe(isToWipe);
  });
});
