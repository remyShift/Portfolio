import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INK } from '../drawing/marks';
import { createLettering, createWordSheet } from './lettering';

const WIDTH_OF_A_LETTER = 60;

let written: { text: string; font: string }[];

// Why: jsdom has no canvas to write on.
beforeEach(() => {
  written = [];
  const context = {
    font: '',
    scale: vi.fn(),
    translate: vi.fn(),
    fillRect: vi.fn(),
    measureText: (text: string) => ({ width: text.length * WIDTH_OF_A_LETTER }),
    fillText(text: string) {
      written.push({ text, font: this.font });
    },
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
});

afterEach(() => vi.restoreAllMocks());

describe('a word on a sheet', () => {
  it('keeps its size on an object, even when it reaches the edges of its paper', () => {
    createLettering({ text: 'SURGELÉS', size: 26, x: 0, y: 0, ink: INK }, 'Ink');

    expect(written).toEqual([{ text: 'SURGELÉS', font: '900 26px Ink' }]);
  });

  it('is written smaller when it is longer than it may be', () => {
    const plate = { width: 320, height: 80 };

    createWordSheet({ text: 'E-COMMERCE', size: 60, ink: INK, longest: 300 }, plate, 'Ink');

    expect(written).toEqual([{ text: 'E-COMMERCE', font: '900 30px Ink' }]);
  });
});
