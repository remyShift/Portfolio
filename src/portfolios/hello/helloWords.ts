import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { careerIn, EXPERIENCES, periodOfExperience, wordsOf } from '@/content/experiences';
import { AVAILABLE_FROM, EMAIL_ADDRESS, type ProjectId, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { writePeriods } from '@/content/periods';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import type { Colour } from './colours';
import type { Greeting } from './greetings';
import en from './words/en.json';
import fr from './words/fr.json';

interface Link {
  url: string;
  label: string;
}

/** What is told beside the drawing of a project. */
export interface Project {
  project: ProjectId;
  name: string;
  line: string;
  story: string;
  /** What the project is made of, on one line. */
  stack: string;
  /** Its path from `public/`. */
  image: string | undefined;
  link: Link | undefined;
}

/** A step of the career, on the stairs that the line draws. */
export interface Step {
  id: string;
  title: string;
  months: string;
  text: string;
  link: Link | undefined;
}

/** The names of the colours, and of the choice between them. */
export type ColourWords = Record<Colour | 'legend', string>;

/** The names of the languages of the greeting. */
export type LanguageWords = Record<Greeting['language'], string>;

/** Of the menu, with the names of the two sections that are not a project. */
export type MenuWords = Record<'open' | 'title' | 'career' | 'contact' | 'close', string>;

/** What is told around the line, in the order of what it draws. */
export interface HelloWords {
  /** Beside the first word. */
  welcome: string;
  languages: LanguageWords;
  menu: MenuWords;
  colours: ColourWords;
  projects: Project[];
  stairs: {
    title: string;
    steps: Step[];
    /** Of the cat of Rémy, drawn under them. */
    volvic: string;
  };
  /** Beside the last word. */
  goodbye: { title: string; text: string; write: string };
}

interface Words {
  availability: AvailabilityWords;
  welcome: string;
  languages: LanguageWords;
  menu: MenuWords;
  colours: ColourWords;
  projects: Record<ProjectId, { name: string; line: string; story: string }>;
  links: Partial<Record<ProjectId, string>>;
  stairs: { title: string; talk: string; volvic: string };
  goodbye: HelloWords['goodbye'];
}

/** Where a step leads, when it can be seen somewhere. */
const STEP_LINKS: Partial<Record<string, string>> = { talk: TALK_VIDEO_URL };

const WORDS: Record<Locale, Words> = { en, fr };

/** The words around the line joined with the facts that every portfolio shares (ADR 0003). */
export function helloWordsIn(locale: Locale, availableFrom = AVAILABLE_FROM): HelloWords {
  const words = WORDS[locale];
  const { goodbye, availability, welcome, languages, menu, colours } = words;
  const start = sayAvailability(availability, { locale, availableFrom }).text;
  return {
    welcome: keepMarksWithTheirWord(welcome),
    languages,
    menu,
    colours,
    projects: projectsIn(words),
    stairs: stairsIn(words, locale),
    goodbye: {
      ...goodbye,
      text: keepMarksWithTheirWord(goodbye.text.replace('{availability}', start).replace('{address}', EMAIL_ADDRESS)),
    },
  };
}

function projectsIn({ projects, links }: Words): Project[] {
  return PROJECTS_FROM_THE_LATEST.map((project) => {
    const { stacks, image, link: url } = PROJECTS[project];
    const { name, line, story } = projects[project];
    const label = links[project];
    return {
      project,
      name,
      line: keepMarksWithTheirWord(line),
      story: keepMarksWithTheirWord(story),
      stack: nameStacks(stacks),
      image,
      link: url && label ? { url, label } : undefined,
    };
  });
}

function stairsIn({ stairs }: Words, locale: Locale): HelloWords['stairs'] {
  return {
    title: keepMarksWithTheirWord(stairs.title),
    volvic: keepMarksWithTheirWord(stairs.volvic),
    steps: careerIn(EXPERIENCES)
      .toReversed()
      .map((experience) => {
        const { id } = experience;
        const { title, text } = wordsOf(experience, { locale, portfolio: 'hello' });
        const url = STEP_LINKS[id];
        return {
          id,
          title: keepMarksWithTheirWord(title),
          months: writePeriods(locale, [periodOfExperience(experience)]),
          text: keepMarksWithTheirWord(text),
          link: url ? { url, label: stairs.talk } : undefined,
        };
      }),
  };
}
