import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { careerIn, EXPERIENCES, periodOfExperience, wordsOf } from '@/content/experiences';
import { AVAILABLE_FROM, EMAIL_ADDRESS, type ProjectId, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { writePeriods } from '@/content/periods';
import { periodOf, PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import en from './words/en.json';
import fr from './words/fr.json';

interface Link {
  url: string;
  label: string;
}

/** The tag of a project, hung in the lining of the jacket. */
export interface Tag {
  project: ProjectId;
  name: string;
  months: string;
  line: string;
  story: string;
  /** What the project is made of, on one line. */
  stack: string;
  /** Its path from `public/`. */
  image: string | undefined;
  link: Link | undefined;
}

/** A step of the career, sewn on the jeans. */
export interface Patch {
  id: string;
  title: string;
  months: string;
  text: string;
  /** The same, told at length, once the patch is open. */
  story: string;
  link: Link | undefined;
}

/** What the visitor can do on him. */
interface Controls {
  /** Invites to open the jacket, until the page is scrolled. */
  scroll: string;
  /** Opens what a tag or a patch tells. */
  read: string;
  close: string;
}

/** What the giant tells, from the collar to the shoes. */
export interface GiantWords {
  /** At the collar. */
  welcome: string;
  jacket: { title: string; line: string; tags: Tag[] };
  jeans: { title: string; line: string; patches: Patch[] };
  sneakers: { title: string; text: string; write: string };
  controls: Controls;
}

interface Words {
  availability: AvailabilityWords;
  welcome: string;
  jacket: {
    title: string;
    line: string;
    tags: Record<ProjectId, { name: string; line: string; story: string }>;
    links: Partial<Record<ProjectId, string>>;
  };
  jeans: { title: string; line: string; talk: string };
  sneakers: { title: string; text: string; write: string };
  controls: Controls;
}

/** Where a step leads, when it can be seen somewhere. */
const STEP_LINKS: Partial<Record<string, string>> = { talk: TALK_VIDEO_URL };

const WORDS: Record<Locale, Words> = { en, fr };

/** The words of the giant joined with the facts that every portfolio shares (ADR 0003). */
export function giantWordsIn(locale: Locale, availableFrom = AVAILABLE_FROM): GiantWords {
  const { availability, welcome, jacket, jeans, sneakers, controls } = WORDS[locale];
  const start = sayAvailability(availability, { locale, availableFrom }).text;
  return {
    welcome: keepMarksWithTheirWord(welcome),
    jacket: jacketIn(jacket, locale),
    jeans: jeansIn(jeans, locale),
    sneakers: {
      ...sneakers,
      text: keepMarksWithTheirWord(sneakers.text.replace('{availability}', start).replace('{address}', EMAIL_ADDRESS)),
    },
    controls,
  };
}

function jacketIn({ title, line, tags, links }: Words['jacket'], locale: Locale): GiantWords['jacket'] {
  return {
    title,
    line,
    tags: PROJECTS_FROM_THE_LATEST.map((project) => {
      const { stacks, image, link: url } = PROJECTS[project];
      const { name, line, story } = tags[project];
      const label = links[project];
      return {
        project,
        name,
        months: writePeriods(locale, [periodOf(project)]),
        line: keepMarksWithTheirWord(line),
        story: keepMarksWithTheirWord(story),
        stack: nameStacks(stacks),
        image,
        link: url && label ? { url, label } : undefined,
      };
    }),
  };
}

function jeansIn({ title, line, talk }: Words['jeans'], locale: Locale): GiantWords['jeans'] {
  return {
    title,
    line,
    patches: careerIn(EXPERIENCES).map((experience) => {
      const { id } = experience;
      const { title, text, story } = wordsOf(experience, { locale, portfolio: 'giant' });
      const url = STEP_LINKS[id];
      return {
        id,
        title: keepMarksWithTheirWord(title),
        months: writePeriods(locale, [periodOfExperience(experience)]),
        text: keepMarksWithTheirWord(text),
        story: keepMarksWithTheirWord(story),
        link: url ? { url, label: talk } : undefined,
      };
    }),
  };
}
