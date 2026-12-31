import { describe, expect, it } from 'vitest';
import { drawPortfolio, ON_THE_WHEEL, PORTFOLIOS, portfolioNamed } from './portfolioChoice';

const CHANCES = [0, 0.2, 0.4, 0.6, 0.8, 0.999];

describe('a draw', () => {
  it('gives each of the seven portfolios of the wheel the same chance', () => {
    expect(
      [0, 0.14, 0.15, 0.28, 0.29, 0.42, 0.43, 0.57, 0.58, 0.71, 0.72, 0.85, 0.86, 0.999].map((chance) =>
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
    ]);
  });

  it.each(ON_THE_WHEEL)('never gives %s again, though six others are left', (left) => {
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
