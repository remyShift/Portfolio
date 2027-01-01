import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { createTour } from '../tour';
import GravitySwitch from './GravitySwitch';

it('lets everything float when it is on, and brings the gravity back when it is off', async () => {
  const user = userEvent.setup();
  const tour = createTour();
  render(<GravitySwitch tour={tour} label="Apesanteur" />);
  const weightless = screen.getByRole('switch', { name: 'Apesanteur', checked: false });

  await user.click(weightless);
  expect(tour.hasGravity.get()).toBe(false);
  expect(weightless).toBeChecked();

  await user.click(weightless);
  expect(tour.hasGravity.get()).toBe(true);
  expect(weightless).not.toBeChecked();
});
