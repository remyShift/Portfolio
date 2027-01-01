import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { roomWordsIn } from '../roomWords';
import { createTour } from '../tour';
import SectionMenu from './SectionMenu';

const { menu } = roomWordsIn('fr');

it('leads to the projects, to the career and to the contact, and says which one is in view', async () => {
  const user = userEvent.setup();
  const tour = createTour();
  tour.onScrollRequest(tour.followScroll);
  render(<SectionMenu tour={tour} menu={menu} />);
  const current = () => screen.queryByRole('button', { current: true });
  expect(current()).toBeNull();

  await user.click(screen.getByRole('button', { name: menu.contact }));
  expect(tour.stop.get()).toBe('contact');
  expect(current()).toHaveAccessibleName(menu.contact);

  await user.click(screen.getByRole('button', { name: menu.career }));
  expect(tour.stop.get()).toBe('career');

  await user.click(screen.getByRole('button', { name: menu.projects }));
  expect(tour.stop.get()).toBe('kasten');

  act(() => tour.goFurther());
  expect(current()).toHaveAccessibleName(menu.projects);
});
