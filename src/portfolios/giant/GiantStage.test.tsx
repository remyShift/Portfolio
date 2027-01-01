import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { EMAIL_ADDRESS } from '@/content/facts';
import { modelAddress } from '@/lib/modelAddress';
import LanguageProvider from '@/language/LanguageProvider';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import GiantStage from './GiantStage';
import { GIANT_AT_THE_COLLAR } from './model';
import { giantWordsIn } from './giantWords';
import { isUpright } from './scene/framing';

const WORDS = {
  fr: { ...fr.giant, wheel: fr.wheel.link, giant: giantWordsIn('fr') },
  en: { ...en.giant, wheel: en.wheel.link, giant: giantWordsIn('en') },
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Why: jsdom has no modal dialogs. What the browser does with them, the focus and the Escape key, is checked by hand.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
});

describe('the page of the giant', () => {
  const page = (
    <LanguageProvider locale="fr">
      <GiantStage words={WORDS} />
    </LanguageProvider>
  );
  const { jacket, jeans, sneakers } = WORDS.fr.giant;
  const regionOf = (name: string) => within(screen.getByRole('region', { name }));
  const titlesIn = (name: string) =>
    regionOf(name)
      .getAllByRole('heading', { level: 3 })
      .map(({ textContent }) => textContent);

  afterEach(() => vi.unstubAllGlobals());

  it('fetches what the collar shows of the giant with the page, without waiting for what draws him', () => {
    render(page);

    const model = document.head.querySelector('link[rel="preload"][as="fetch"]');
    expect(model).toHaveAttribute('href', modelAddress(GIANT_AT_THE_COLLAR));
    // A browser that only shows his words must not load him.
    expect(model).toHaveAttribute('media', '(scripting: enabled)');
  });

  it('shows a picture of him until he comes, framed as he will be on this screen', () => {
    const { container } = render(page);

    expect(container.querySelector('img[src="/assets/img/giant/wide.webp"]')).toHaveAttribute('alt', '');
    const [width, height] = /(\d+)\/(\d+)/.exec(container.querySelector('source')!.media)!.slice(1).map(Number);
    expect([isUpright(width! / height!), isUpright(width! / height! + 0.01)]).toEqual([true, false]);
  });

  it('is a page to read in a browser too old to lay its words over the scene', () => {
    // Before Safari 17, this question about the browser has no meaning, and the answer to it is no.
    vi.stubGlobal('matchMedia', (query: string) =>
      Object.assign(new EventTarget(), { matches: !query.includes('scripting') }),
    );

    const { container } = render(page);

    expect(container.querySelector('[data-stage]')).toBeNull();
    expect(screen.getByRole('status')).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens the story of a patch, and closes it', async () => {
    const user = userEvent.setup();
    render(page);
    const [first] = jeans.patches;

    await user.click(screen.getByRole('button', { name: new RegExp(escape(first!.title)) }));
    const sheet = within(screen.getByRole('dialog', { name: first!.title }));
    expect(sheet.getByText(first!.months)).toBeVisible();

    await user.click(sheet.getByRole('button', { name: WORDS.fr.giant.controls.close }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes the story with a finger, over words that let the presses through', async () => {
    const user = userEvent.setup();
    const { container } = render(page);
    // Why: jsdom has no Tailwind, and the browser gives a dialog the pointer events of what it is in.
    const styles = document.createElement('style');
    styles.textContent =
      '[class*="pointer-events-none"] { pointer-events: none } [class*="pointer-events-auto"] { pointer-events: auto }';
    container.append(styles);

    await user.click(screen.getByRole('button', { name: new RegExp(escape(jeans.patches[0]!.title)) }));
    await user.click(screen.getByRole('button', { name: WORDS.fr.giant.controls.close }));

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('brings the page to the patch that takes the focus', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    render(page);

    screen.getByRole('button', { name: new RegExp(escape(jeans.patches[2]!.title)) }).focus();
    await user.keyboard('{Shift}');

    expect(scrollTo).toHaveBeenCalled();
  });

  it('goes down the clothes: the projects in the jacket, then the career on the jeans', () => {
    render(page);

    expect(titlesIn(jacket.title)).toEqual(jacket.tags.map(({ name }) => name));
    expect(titlesIn(jeans.title)).toEqual(jeans.patches.map(({ title }) => title));
  });

  it('says everything that the clothes hold', () => {
    const { container } = render(page);

    const said = [
      WORDS.fr.giant.welcome,
      ...[jacket, jeans].map(({ line }) => line),
      ...jacket.tags.flatMap(({ line, story, stack }) => [line, story, stack]),
      ...jeans.patches.flatMap(({ months, text }) => [months, text]),
      sneakers.text,
    ];
    // Why: the matcher reads the unbreakable spaces of French as plain ones.
    for (const words of said) expect(container).toHaveTextContent(words.replaceAll('\u00a0', ' '));
  });

  it('dates each project on its own tag', () => {
    render(page);

    const tags = regionOf(jacket.title).getAllByRole('article');
    tags.forEach((tag, place) => expect(within(tag).getByText(jacket.tags[place]!.months)).toBeVisible());
  });

  it('leads to the work, to the talk and to the address of Rémy, each by its own name', () => {
    render(page);
    const linksIn = (name: string) =>
      regionOf(name)
        .getAllByRole('link')
        .map((link) => ({ label: link.textContent, url: link.getAttribute('href') }));

    expect(linksIn(jacket.title)).toEqual(jacket.tags.flatMap(({ link }) => link ?? []));
    expect(linksIn(jeans.title)).toEqual(jeans.patches.flatMap(({ link }) => link ?? []));
    expect(linksIn(sneakers.title)).toEqual([{ label: sneakers.write, url: `mailto:${EMAIL_ADDRESS}` }]);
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

    await user.click(screen.getByRole('link', { name: fr.giant.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.giant.title);
    expect(document.title).toBe(en.giant.title);
    expect(screen.getByRole('link', { name: en.giant.otherLanguage })).toHaveAttribute('href', '/fr/giant');
  });
});
