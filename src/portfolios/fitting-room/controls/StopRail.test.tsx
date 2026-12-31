import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { roomWordsIn } from '../roomWords';
import { STOPS } from '../stops';
import { createTour } from '../tour';
import StopRail from './StopRail';

const ROOM = roomWordsIn('fr');

it('names every stop in the order of the visit, tells the one in view, and goes to the one that is pressed', async () => {
  const user = userEvent.setup();
  const tour = createTour();
  tour.onScrollRequest(tour.followScroll);
  render(<StopRail tour={tour} room={ROOM} />);

  const names = screen.getAllByRole('button').map(({ textContent }) => textContent);
  expect(names).toEqual([
    ROOM.rail.start,
    ...ROOM.projects.map(({ name }) => name),
    ROOM.career.title,
    ROOM.contact.title,
  ]);
  expect(names).toHaveLength(STOPS.length);

  await user.click(screen.getByRole('button', { name: ROOM.career.title }));
  expect(tour.stop.get()).toBe('career');
  expect(screen.getByRole('button', { current: 'step' })).toHaveAccessibleName(ROOM.career.title);
});
