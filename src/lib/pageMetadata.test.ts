import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pageMetadata } from './pageMetadata';
import { PORTFOLIOS } from './portfolioChoice';

const GAMEBOY = { title: 'The GameBoy', description: 'A console', sharingImage: 'An open console' };
const BUILDING = { title: 'The building', description: 'Some floors', sharingImage: 'An open door' };
const PILE = { title: 'The pile', description: 'Some boxes', sharingImage: 'A pile of boxes' };
const SHOP = { title: 'The shop', description: 'Some fridges', sharingImage: 'A shop at night' };
const PORTFOLIO = { title: 'Another one', description: 'Some projects', sharingImage: 'Its first screen' };
const WHEEL = { title: 'The wheel', description: 'A draw', sharingImage: 'A wheel' };
const SITE = 'https://www.remy-shift.dev';

describe('the home page', () => {
  const metadata = pageMetadata({ words: GAMEBOY, card: { ...WHEEL, of: 'wheel' } }, 'fr');

  it('stays the GameBoy for search engines', () => {
    expect(metadata).toMatchObject({ title: 'The GameBoy', description: 'A console' });
  });

  it('shows the wheel where its link is shared', () => {
    expect(metadata.openGraph).toMatchObject({
      title: 'The wheel',
      description: 'A draw',
      url: `${SITE}/fr`,
      images: [{ url: '/assets/img/sharing-wheel-fr.jpg', alt: 'A wheel' }],
    });
    expect(metadata.twitter).toMatchObject({ title: 'The wheel', images: ['/assets/img/sharing-wheel-fr.jpg'] });
  });

  it('names its translations', () => {
    expect(metadata.alternates?.languages).toEqual({ fr: `${SITE}/fr`, en: `${SITE}/en`, 'x-default': `${SITE}/` });
  });
});

describe('the page of a portfolio', () => {
  it.each([
    { of: 'gameboy', words: GAMEBOY, image: '/assets/img/sharing.jpg' },
    { of: 'door-to-door', words: BUILDING, image: '/assets/img/sharing-door-to-door.jpg' },
    { of: 'sneakers', words: PILE, image: '/assets/img/sharing-sneakers.jpg' },
    { of: 'shift24', words: SHOP, image: '/assets/img/sharing-shift24.jpg' },
    { of: 'pendulum', words: PORTFOLIO, image: '/assets/img/sharing-pendulum.jpg' },
    { of: 'giant', words: PORTFOLIO, image: '/assets/img/sharing-giant.jpg' },
    { of: 'reel', words: PORTFOLIO, image: '/assets/img/sharing-reel.jpg' },
    { of: 'hello', words: PORTFOLIO, image: '/assets/img/sharing-hello.jpg' },
    { of: 'fitting-room', words: PORTFOLIO, image: '/assets/img/sharing-fitting-room.jpg' },
  ] as const)('shows $of where its link is shared, at its own address', ({ of, words, image }) => {
    const metadata = pageMetadata({ words, card: { ...words, of } }, 'en');

    expect(metadata.openGraph).toMatchObject({
      title: words.title,
      url: `${SITE}/en/${of}`,
      images: [{ url: image, alt: words.sharingImage }],
    });
  });

  it('leaves the translations to the home page, the one that search engines list', () => {
    const metadata = pageMetadata({ words: BUILDING, card: { ...BUILDING, of: 'door-to-door' } }, 'en');

    expect(metadata.alternates).toEqual({ canonical: `${SITE}/en` });
  });
});

describe('every page', () => {
  it.each(['wheel', ...PORTFOLIOS] as const)(
    'has the icon of what it shows, and the home page as canonical address: %s',
    (of) => {
      const metadata = pageMetadata({ words: GAMEBOY, card: { ...WHEEL, of }, icon: of }, 'fr');

      expect(metadata.alternates?.canonical).toBe(`${SITE}/fr`);
      expect(metadata.icons).toEqual({ icon: `/assets/icons/${of}.ico` });
    },
  );

  it.each(PORTFOLIOS)('has its icon and the image of its card among the files of the site: %s', (of) => {
    const { icons, twitter } = pageMetadata({ words: GAMEBOY, card: { ...WHEEL, of }, icon: of }, 'fr');
    const files = [icons, twitter].flatMap((part) => JSON.stringify(part).match(/\/assets\/[^"]+/g) ?? []);

    expect(files).toHaveLength(2);
    for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
  });
});
