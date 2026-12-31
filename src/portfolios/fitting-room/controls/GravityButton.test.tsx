import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { createTour } from '../tour';
import GravityButton from './GravityButton';

it('switches the gravity off when it is pressed, then on again', async () => {
  const user = userEvent.setup();
  const tour = createTour();
  render(<GravityButton tour={tour} label="Apesanteur" />);
  const button = screen.getByRole('button', { name: 'Apesanteur', pressed: false });

  await user.click(button);
  expect(tour.hasGravity.get()).toBe(false);
  expect(button).toHaveAttribute('aria-pressed', 'true');

  await user.click(button);
  expect(tour.hasGravity.get()).toBe(true);
  expect(button).toHaveAttribute('aria-pressed', 'false');
});
