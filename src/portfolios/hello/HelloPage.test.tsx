import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EMAIL_ADDRESS } from '@/content/facts';
import LanguageProvider from '@/language/LanguageProvider';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import HelloPage from './HelloPage';
import { helloWordsIn } from './helloWords';

const WORDS = {
  fr: { ...fr.hello, wheel: fr.wheel.link, hello: helloWordsIn('fr') },
  en: { ...en.hello, wheel: en.wheel.link, hello: helloWordsIn('en') },
};

describe('the page of the greeting', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const page = (
    <LanguageProvider locale="fr">
      <HelloPage words={WORDS} />
    </LanguageProvider>
  );
  const { welcome, projects, stairs, goodbye } = WORDS.fr.hello;
  const regionOf = (name: string) => within(screen.getByRole('region', { name }));

  it('tells the projects, then climbs the career, then says goodbye', () => {
    render(page);

    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      ...projects.map(({ name }) => name),
      stairs.title,
      goodbye.title,
    ]);
    expect(
      regionOf(stairs.title)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(stairs.steps.map(({ title }) => title));
  });

  it('gives the focus to the controls line by line, as they stand on a phone', async () => {
    const user = userEvent.setup();
    render(page);
    const { hello, otherLanguage, wheel } = WORDS.fr;
    const [opening] = screen.getAllByRole('radio');

    for (const control of [
      screen.getByRole('link', { name: wheel }),
      screen.getByRole('link', { name: otherLanguage }),
      screen.getByRole('button', { name: hello.menu.open }),
      opening,
    ]) {
      await user.tab();
      expect(control).toHaveFocus();
    }
  });

  it('says everything that goes with the drawings', () => {
    const { container } = render(page);

    const said = [
      welcome,
      ...projects.flatMap(({ line, story, stack }) => [line, story, stack]),
      ...stairs.steps.flatMap(({ months, text }) => [months, text]),
      stairs.volvic,
      goodbye.text,
    ];
    // Why: the matcher reads the unbreakable spaces of French as plain ones.
    for (const words of said) expect(container).toHaveTextContent(words.replaceAll('\u00a0', ' '));
  });

  it('names Volvic, the cat who sleeps under the stairs', () => {
    render(page);

    expect(regionOf(stairs.title).getByText(/^Volvic/)).toBeInTheDocument();
  });

  it('leads to the work, to the talk and to the address of Rémy, each by its own name', () => {
    render(page);
    const linksIn = (name: string) =>
      regionOf(name)
        .queryAllByRole('link')
        .map((link) => ({ label: link.textContent, url: link.getAttribute('href') }));

    for (const { name, link } of projects) expect(linksIn(name), name).toEqual(link ? [link] : []);
    expect(linksIn(stairs.title)).toEqual(stairs.steps.flatMap(({ link }) => link ?? []));
    expect(linksIn(goodbye.title)).toEqual([{ label: goodbye.write, url: `mailto:${EMAIL_ADDRESS}` }]);
  });

  it('leads back to the wheel in the language of the visitor, before anything else', () => {
    render(page);

    const [first] = screen.getAllByRole('link');
    expect(first).toHaveAccessibleName(fr.wheel.link);
    expect(first).toHaveAttribute('href', '/fr');
  });

  it('changes its language in place', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('link', { name: fr.hello.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.hello.title);
    expect(document.title).toBe(en.hello.title);
    expect(screen.getByRole('link', { name: en.hello.otherLanguage })).toHaveAttribute('href', '/fr/hello');
  });

  it('says that the line cannot be drawn when the browser refuses it, and stays readable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(page);

    expect(await screen.findByText(fr.hello.unavailable)).toBeInTheDocument();
    expect(screen.getByText(goodbye.write)).toBeInTheDocument();
  });

  it('changes its colour, and remembers it', async () => {
    const user = userEvent.setup();
    render(page);
    const colours = within(screen.getByRole('group', { name: WORDS.fr.hello.colours.legend }));
    expect(colours.getByRole('radio', { name: WORDS.fr.hello.colours.glass })).toBeChecked();

    await user.click(colours.getByRole('radio', { name: WORDS.fr.hello.colours.silver }));

    expect(screen.getByRole('main')).toHaveAttribute('data-colour', 'silver');
    expect(localStorage.getItem('hello-colour')).toBe('silver');
  });

  it('names the language of the word that is written, for who sees it', () => {
    render(page);

    const word = screen.getByText('salut');
    expect(word).toHaveAttribute('lang', 'fr');
    expect(word.parentElement).toHaveTextContent('salut, en français');
  });

  it('shows one step of the career as the one where the ball stands', () => {
    render(page);

    const steps = regionOf(stairs.title).getAllByRole('listitem');

    expect(steps.filter((step) => step.getAttribute('aria-current') === 'step')).toHaveLength(1);
  });

  it('never cuts the address in two lines', () => {
    render(page);

    expect(screen.getByText(EMAIL_ADDRESS)).toHaveClass('whitespace-nowrap');
  });

  it('groups the ways out of the page where a screen reader looks for them', () => {
    render(page);

    const ways = within(screen.getByRole('navigation')).getAllByRole('link');

    expect(ways.map(({ textContent }) => textContent)).toEqual([fr.wheel.link, fr.hello.otherLanguage]);
  });

  it('leads from its menu to every section', async () => {
    const user = userEvent.setup();
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });
    const { container } = render(page);
    const { menu } = WORDS.fr.hello;

    await user.click(screen.getByRole('button', { name: menu.open }));

    const links = within(screen.getByRole('dialog')).getAllByRole('link');
    expect(links.map(({ textContent }) => textContent)).toEqual([
      ...projects.map(({ name }) => name),
      menu.career,
      menu.contact,
    ]);
    const sections = [...container.querySelectorAll('section')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(sections.map(({ id }) => `#${id}`));
  });
});
