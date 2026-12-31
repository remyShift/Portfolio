import { describe, expect, it, vi } from 'vitest';
import { isPageDrawn, tellPageDrawn } from './pageArrival';

describe('the first image of a page', () => {
  it('can be seen with the image of the screen that follows its drawing, not before', async () => {
    tellPageDrawn();
    expect(isPageDrawn.get()).toBe(false);

    await vi.waitFor(() => expect(isPageDrawn.get()).toBe(true));
  });
});
