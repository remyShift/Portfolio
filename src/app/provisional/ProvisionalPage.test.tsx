import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS } from '@/content/facts';
import { careerIn, EXPERIENCES } from '@/content/experiences';
import LanguageProvider from '@/language/LanguageProvider';
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
import ProvisionalPage from './ProvisionalPage';
import { provisionalWordsIn } from './provisionalWords';

const WORDS = {
  fr: { ...fr.giant, wheel: fr.wheel.link, ...provisionalWordsIn('giant', 'fr') },
  en: { ...en.giant, wheel: en.wheel.link, ...provisionalWordsIn('giant', 'en') },
};

describe('the page of a portfolio that is still being built', () => {
  const page = (
    <LanguageProvider locale="fr">
      <ProvisionalPage portfolio="giant" words={WORDS} />
    </LanguageProvider>
  );

  it('leads back to the wheel in the language of the visitor, before anything else', () => {
    render(page);

    const [first] = screen.getAllByRole('link');
    expect(first).toHaveAccessibleName(fr.wheel.link);
    expect(first).toHaveAttribute('href', '/fr');
  });

  it('says what the portfolio is, then the career, then where to write', () => {
    const { container } = render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(fr.giant.title);
    expect(container).toHaveTextContent(fr.giant.description);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(careerIn(EXPERIENCES).length);
    expect(screen.getByRole('link', { name: WORDS.fr.write })).toHaveAttribute('href', `mailto:${EMAIL_ADDRESS}`);
  });

  it('changes its language in place', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('link', { name: fr.giant.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.giant.title);
    expect(document.title).toBe(en.giant.title);
    expect(screen.getByRole('link', { name: en.giant.otherLanguage })).toHaveAttribute('href', '/fr/giant');
  });
});
