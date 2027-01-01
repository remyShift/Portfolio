import { describe, expect, it } from 'vitest';
import { drawPortfolio, ON_THE_WHEEL, PORTFOLIOS, portfolioNamed } from './portfolioChoice';

const CHANCES = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.999];

describe('a draw', () => {
  it('gives each of the eight portfolios of the wheel the same chance', () => {
    expect(
      [0, 0.12, 0.13, 0.24, 0.25, 0.37, 0.38, 0.49, 0.5, 0.62, 0.63, 0.74, 0.75, 0.87, 0.88, 0.999].map((chance) =>
        drawPortfolio(chance),
      ),
    ).toEqual([
      'gameboy',
      'gameboy',
      'door-to-door',
      'door-to-door',
      'sneakers',
      'sneakers',
      'shift24',
      'shift24',
      'pendulum',
      'pendulum',
      'reel',
      'reel',
      'hello',
      'hello',
      'giant',
      'giant',
    ]);
  });

  it.each(ON_THE_WHEEL)('never gives %s again, though seven others are left', (left) => {
    const draws = CHANCES.map((chance) => drawPortfolio(chance, left));

    expect(draws).not.toContain(left);
    expect(new Set(draws)).toEqual(new Set(ON_THE_WHEEL.filter((portfolio) => portfolio !== left)));
  });
});

describe('the portfolio that a link names', () => {
  it.each(PORTFOLIOS)('is %s', (name) => {
    expect(portfolioNamed(name)).toBe(name);
  });

  it.each(['', 'village', 'Door-To-Door', 'constructor', null, undefined])('is none of them for "%s"', (name) => {
    expect(portfolioNamed(name)).toBeUndefined();
  });
});
