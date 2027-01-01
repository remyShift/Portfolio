import { describe, expect, it } from 'vitest';
import { createTrail, MARK } from './trail';

const CELL = 10;
const SCREEN = { width: 200, height: 100 };

function trailOnScreen() {
  const trail = createTrail(CELL);
  trail.cover(SCREEN);
  /** Whether the square under a point of the screen is lit, from its top left. */
  const markAt = (x: number, y: number) => {
    const { columns, rows, marks } = trail.grid();
    const square = (rows - 1 - Math.floor(y / CELL)) * columns + Math.floor(x / CELL);
    const [heat = NaN, across = NaN, up = NaN] = marks.slice(square * MARK.size);
    return { heat, across: across - MARK.still, up: up - MARK.still };
  };
  return { ...trail, markAt, heatAt: (x: number, y: number) => markAt(x, y).heat };
}

describe('the trail of the pointer', () => {
  it('lights the squares that the pointer crosses, however fast it goes', () => {
    const { touch, heatAt } = trailOnScreen();

    touch({ x: 5, y: 50 });
    touch({ x: 195, y: 50 });

    for (const x of [5, 65, 125, 195]) expect(heatAt(x, 50)).toBeGreaterThan(0);
    expect(heatAt(100, 5)).toBe(0);
  });

  it('lights the square under the pointer on a screen that the squares do not fill', () => {
    const { cover, touch, grid } = trailOnScreen();
    cover({ width: 200, height: 91 });

    touch({ x: 5, y: 86 });

    // A graphics card counts from the bottom: this point is five pixels over it.
    const { columns, rows, marks } = grid();
    const inFirstColumn = Array.from({ length: rows }, (_, row) => marks[row * columns * MARK.size] ?? 0);
    expect(inFirstColumn.indexOf(Math.max(...inFirstColumn))).toBe(0);
  });

  it('remembers which way the pointer went through each square', () => {
    const { touch, markAt } = trailOnScreen();

    touch({ x: 5, y: 80 });
    touch({ x: 105, y: 80 });
    touch({ x: 105, y: 5 });

    expect(markAt(55, 80).across).toBeGreaterThan(100);
    expect(Math.abs(markAt(55, 80).up)).toBeLessThan(5);
    expect(markAt(105, 25).up).toBeGreaterThan(100);
  });

  it('goes out little by little', () => {
    const { touch, cool, heatAt, isLit } = trailOnScreen();
    expect(isLit()).toBe(false);
    touch({ x: 50, y: 50 });
    expect(isLit()).toBe(true);
    const lit = heatAt(50, 50);

    cool(0.2);
    expect(heatAt(50, 50)).toBeGreaterThan(0);
    expect(heatAt(50, 50)).toBeLessThan(lit);
    cool(3);
    expect(heatAt(50, 50)).toBe(0);
    expect(isLit()).toBe(false);
  });

  it('starts again from where the pointer comes back', () => {
    const { touch, lift, heatAt } = trailOnScreen();
    touch({ x: 5, y: 50 });

    lift();
    touch({ x: 195, y: 50 });

    expect(heatAt(100, 50)).toBe(0);
  });

  it('follows the screen when it changes its size', () => {
    const { cover, grid } = trailOnScreen();

    cover({ width: 400, height: 95 });

    expect(grid()).toMatchObject({ columns: 40, rows: 10 });
  });
});
