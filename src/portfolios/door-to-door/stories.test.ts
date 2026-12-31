import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { FLOORS, ofFloor } from './floors';
import { storiesIn } from './stories';
import { VOLVIC_BED } from './volvic';
import en from './words/en.json';
import fr from './words/fr.json';

const STORIES = { fr: storiesIn('fr'), en: storiesIn('en') };
const UNBREAKABLE = ' ';

describe('the words of the doors', () => {
  it('say the same things in both languages', () => {
    for (const floor of FLOORS) {
      const [inFrench, inEnglish] = [ofFloor(STORIES.fr, floor), ofFloor(STORIES.en, floor)];
      expect(inEnglish.paragraphs).toHaveLength(inFrench.paragraphs.length);
    }
    expect(Object.keys(en.links)).toEqual(Object.keys(fr.links));
    expect(Object.keys(en.pictures)).toEqual(Object.keys(fr.pictures));
    expect(Object.keys(en.videos)).toEqual(Object.keys(fr.videos));
  });
});

describe.each(routing.locales)('the stories behind the doors in %s', (locale) => {
  const stories = STORIES[locale];

  it.each(FLOORS)('have a name, a date and a hook at %s, and more to read unless the hook says it all', (floor) => {
    const { name, dates, hook, paragraphs } = ofFloor(stories, floor);

    for (const words of [name, dates, hook, ...paragraphs]) expect(words).toBeTruthy();
    if (floor === 'your-place') expect(paragraphs).toEqual([]);
    if (paragraphs.length > 0) expect(paragraphs.join(' ').length).toBeGreaterThan(hook.length);
    expect(JSON.stringify(ofFloor(stories, floor))).not.toMatch(/\{\w+\}/);
  });

  it('lead to the projects and the talk that can be seen somewhere, each in its own words', () => {
    const links = FLOORS.flatMap((floor) => ofFloor(stories, floor).link ?? []);

    expect(links.map(({ url }) => url)).toEqual([
      PROJECTS.enigma.link,
      PROJECTS['drumn-learn'].link,
      PROJECTS['e-commerce'].link,
      TALK_VIDEO_URL,
      PROJECTS.kasten.link,
    ]);
    expect(new Set(links.map(({ label }) => label)).size).toBe(links.length);
  });

  it('show every project, by its video when it has one, and say what is on it', () => {
    const shown = FLOORS.flatMap((floor) => ofFloor(stories, floor).video ?? ofFloor(stories, floor).picture ?? []);

    expect(shown.map(({ address }) => address).toSorted()).toEqual(
      Object.values(PROJECTS)
        .map(({ image, video }) => video?.file ?? image)
        .toSorted(),
    );
    expect(shown.every(({ description }) => description)).toBe(true);
    expect(stories.kasten.picture).toBeNull();
  });

  it('tell what the projects are made of, and nothing for the other floors', () => {
    const made = FLOORS.filter((floor) => ofFloor(stories, floor).stack);

    expect(made).toEqual(['ada', 'le-wagon', 'kicksfolio', 'e-commerce', 'kasten']);
    expect(stories.kicksfolio.stack).toBe('React Native, Supabase');
  });

  it('name Volvic on the landing where he sleeps, and on no other', () => {
    const landings = FLOORS.filter((floor) => ofFloor(stories, floor).landing);

    expect(landings).toEqual([VOLVIC_BED.floor]);
    expect(ofFloor(stories, VOLVIC_BED.floor).landing).toContain('Volvic');
  });
});

describe('the dates of the stories', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date('2031-02-12') }));
  afterEach(() => void vi.useRealTimers());

  it('come in the words of each language', () => {
    expect(STORIES.fr['e-commerce'].dates).toBe('septembre 2025 - décembre 2026');
    expect(STORIES.en['e-commerce'].dates).toBe('September 2025 - December 2026');
    expect(STORIES.fr.talk.dates).toBe('mai 2026');
  });

  it('say a year once when it starts and ends there', () => {
    expect(STORIES.fr.spash.dates).toBe('janvier - juin 2025');
    expect(STORIES.en.spash.dates).toBe('January - June 2025');
  });

  it('tell both tries at School 42', () => {
    expect(STORIES.fr['school-42'].dates).toBe('septembre 2022 et août 2023');
    expect(STORIES.en['school-42'].dates).toBe('September 2022 and August 2023');
  });

  it('say at the last door when Rémy is available', () => {
    const { dates, hook } = storiesIn('fr', '2031-03-01')['your-place'];

    expect(dates).toBe('1er mars 2031');
    expect(hook).toContain('à partir du 1er mars 2031');
    expect(storiesIn('en', '2031-03-01')['your-place'].hook).toContain('from March 1, 2031');
  });

  it('say at the last door that he is available now once the day has come', () => {
    vi.setSystemTime('2031-03-01');
    const { dates, hook } = storiesIn('fr', '2031-03-01')['your-place'];

    expect(dates).toBe('Disponible maintenant');
    expect(hook).toContain('Je suis disponible maintenant');
    expect(storiesIn('en', '2031-03-01')['your-place'].dates).toBe('Available now');
  });
});

describe('the marks that French sets apart', () => {
  it('stay on the line of their word', () => {
    expect(STORIES.fr.talk.hook).toContain(
      `talk${UNBREAKABLE}: «${UNBREAKABLE}Développeur par obstination${UNBREAKABLE}».`,
    );
  });
});
