import { act, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import WorldClock from './WorldClock';

const CITIES = { paris: 'Paris', seoul: 'Séoul' };

afterEach(() => vi.useRealTimers());

it('gives the time of Paris and that of Seoul, and keeps up with them', () => {
  vi.useFakeTimers({ now: new Date('2027-01-01T18:33:40Z') });
  const { container } = render(<WorldClock cities={CITIES} />);
  expect(container).toHaveTextContent('Paris 19:33 Séoul 03:33');

  act(() => vi.advanceTimersByTime(30_000));

  expect(container).toHaveTextContent('Paris 19:34 Séoul 03:34');
});
