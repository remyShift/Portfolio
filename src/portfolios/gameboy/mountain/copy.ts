import { AVAILABLE_FROM, EMAIL_ADDRESS, type Period, PROJECTS } from '@/content/facts';
import { sayAvailability } from '@/content/availability';
import { type Experience, EXPERIENCES, periodOfExperience, wordsOf } from '@/content/experiences';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { type MenuChoice, SHOWN_PROJECTS, type ShownProject } from './mountainScreen';
import { type Page, pagesOf } from './pages';
import type { CareerStep } from './trail';
import en from './words/en.json';
import fr from './words/fr.json';

export interface Entry {
  title: string;
  subtitle: string;
  pages: Page[];
}

/** Every word that the mountain shows or says, in one language. */
export interface MountainCopy {
  entries: Record<'summit' | 'tent' | 'radio', Entry> & Record<CareerStep, Entry>;
  years: Record<'summit', string> & Record<CareerStep, string>;
  menu: Record<MenuChoice | 'music-off' | 'title', string>;
  projects: Record<ShownProject | 'title', string>;
  /** What each project says once its cartridge is in. */
  cartridges: Record<ShownProject, Page[]>;
  /** What each project is made of, on one line. */
  stacks: Record<ShownProject, string>;
  /** Where the link of a project goes, in a word. Some have none. */
  links: Partial<Record<ShownProject, string>>;
  signs: Words['signs'];
  /** The cat of Rémy, who naps by the tent at the camp. */
  volvic: string;
}

type Words = typeof en;

const WORDS: Record<Locale, Words> = { en, fr };
export function mountainCopyIn(locale: Locale, availableFrom = AVAILABLE_FROM): MountainCopy {
  const words = WORDS[locale];
  const availability = sayAvailability(words.availability, { locale, availableFrom });
  const { summit, tent, radio } = words.entries;
  const stepOf = (experience: Experience): Entry => {
    const { title, story } = wordsOf(experience, { locale, portfolio: 'gameboy' });
    return { title, subtitle: writePeriod(periodOfExperience(experience)), pages: pagesOf(story) };
  };

  return {
    entries: {
      ...Object.fromEntries(EXPERIENCES.map((experience) => [experience.id, stepOf(experience)])),
      summit: {
        title: summit.title,
        subtitle: availability.when,
        pages: pagesOf(summit.text.replace('{availability}', availability.text)),
      },
      tent: { title: tent.title, subtitle: 'Rémy Cassagne', pages: pagesOf(tent.text) },
      radio: { title: radio.title, subtitle: EMAIL_ADDRESS, pages: pagesOf(radio.text) },
    },
    years: {
      ...Object.fromEntries(EXPERIENCES.map(({ id, from }) => [id, yearOf(from)])),
      summit: yearOf(availableFrom),
    },
    menu: words.menu,
    projects: words.projects,
    cartridges: recordOf(SHOWN_PROJECTS, (project) => pagesOf(words.cartridges[project])),
    stacks: recordOf(SHOWN_PROJECTS, (project) => nameStacks(PROJECTS[project].stacks)),
    links: words.links,
    signs: words.signs,
    volvic: words.volvic,
  };
}

function writePeriod({ from, until }: Period): string {
  return until ? `${monthOf(from)} - ${monthOf(until)}` : monthOf(from);
}

function monthOf(month: string): string {
  return month.split('-').toReversed().join(' / ');
}

function yearOf(date: string): string {
  return date.split('-')[0] ?? date;
}

function recordOf<Key extends string, Value>(keys: readonly Key[], valueOf: (key: Key) => Value): Record<Key, Value> {
  // Why: Object.fromEntries forgets which keys it was given.
  return Object.fromEntries(keys.map((key) => [key, valueOf(key)])) as Record<Key, Value>;
}
