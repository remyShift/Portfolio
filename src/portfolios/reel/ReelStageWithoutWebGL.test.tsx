import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import LanguageProvider from '@/language/LanguageProvider';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import ReelStage from './ReelStage';
import { reelWordsIn } from './reelWords';

const DAY = { today: '2027-01-01' };
const WORDS = {
  fr: { ...fr.reel, wheel: fr.wheel.link, reel: reelWordsIn('fr', DAY) },
  en: { ...en.reel, wheel: en.wheel.link, reel: reelWordsIn('en', DAY) },
};

it('gives the words back to the page when the browser cannot draw the film', async () => {
  // Why: jsdom has no layout, and the page counts its scroll in screens.
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.dataset.page === undefined ? 1000 : 14_000;
  });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  render(
    <LanguageProvider locale="fr">
      <ReelStage words={WORDS} />
    </LanguageProvider>,
  );

  await vi.waitFor(() => expect(screen.queryByTestId('date')).not.toBeInTheDocument(), { timeout: 10_000 });

  expect(screen.getByText(fr.reel.unavailable)).toBeVisible();
  // Within reach of the Tab key, now that they show.
  for (const link of screen.getAllByRole('link')) expect(link).not.toHaveAttribute('tabindex');
}, 15_000);
