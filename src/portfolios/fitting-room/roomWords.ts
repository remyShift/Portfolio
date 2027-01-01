import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { careerIn, EXPERIENCES, periodOfExperience, wordsOf } from '@/content/experiences';
import { AVAILABLE_FROM, type ProjectId, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { writePeriods } from '@/content/periods';
import { periodOf, PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import type { City } from './controls/WorldClock';
import en from './words/en.json';
import fr from './words/fr.json';

export interface Link {
  url: string;
  label: string;
}

/** A project, as told beside the avatar. */
export interface Project {
  id: ProjectId;
  name: string;
  dates: string;
  stack: string;
  line: string;
  story: string;
  /** None when it can no longer be seen. */
  link: Link | null;
}

/** A step of the career. */
export interface Step {
  id: string;
  title: string;
  dates: string;
  text: string;
  link: Link | null;
}

export interface RoomWords {
  /** The latest first. */
  projects: Project[];
  career: { title: string; steps: Step[] };
  contact: { title: string; text: string; write: string };
  /** Of the buttons that lead to each part of the visit. */
  menu: { label: string; projects: string; career: string; contact: string };
  /** Whose time is given. */
  cities: Record<City, string>;
  /** Of the button that starts the music, and stops it, and of what follows the mouse until then. */
  music: { play: string; stop: string; invitation: string };
  /** Of the buttons that lead to each stop, and of the first of them. */
  rail: { label: string; start: string };
  /** Of the button that switches the gravity off. */
  weightless: string;
  /** Invites to scroll, until the visitor has. */
  scroll: string;
}

interface Words {
  availability: AvailabilityWords;
  menu: RoomWords['menu'];
  cities: RoomWords['cities'];
  projects: Record<ProjectId, Pick<Project, 'name' | 'line' | 'story'>>;
  links: Partial<Record<ProjectId, string>>;
  career: { title: string; watchTalk: string };
  contact: { title: string; text: string; write: string };
  music: RoomWords['music'];
  rail: RoomWords['rail'];
  weightless: string;
  scroll: string;
}

/** Where a step leads, when it can be seen somewhere. */
const STEP_LINKS: Partial<Record<string, string>> = { talk: TALK_VIDEO_URL };

const WORDS: Record<Locale, Words> = { en, fr };

/** The words of the fitting room joined with the facts that every portfolio shares (ADR 0003). */
export function roomWordsIn(locale: Locale, availableFrom = AVAILABLE_FROM): RoomWords {
  const words = WORDS[locale];
  const { contact } = words;
  const { text: availability } = sayAvailability(words.availability, { locale, availableFrom });
  return {
    projects: projectsIn(words, locale),
    career: { title: words.career.title, steps: stepsIn(words, locale) },
    contact: {
      title: keepMarksWithTheirWord(contact.title),
      text: keepMarksWithTheirWord(contact.text.replace('{availability}', availability)),
      write: contact.write,
    },
    menu: words.menu,
    cities: words.cities,
    music: words.music,
    rail: words.rail,
    weightless: words.weightless,
    scroll: words.scroll,
  };
}

function projectsIn({ projects, links }: Words, locale: Locale): Project[] {
  return PROJECTS_FROM_THE_LATEST.map((id) => {
    const { name, line, story } = projects[id];
    const { stacks, link: url } = PROJECTS[id];
    const label = links[id];
    return {
      id,
      name,
      dates: writePeriods(locale, [periodOf(id)]),
      stack: nameStacks(stacks),
      line: keepMarksWithTheirWord(line),
      story: keepMarksWithTheirWord(story),
      link: url && label ? { url, label } : null,
    };
  });
}

function stepsIn({ career }: Words, locale: Locale): Step[] {
  return careerIn(EXPERIENCES).map((experience) => {
    const { id } = experience;
    const { title, text } = wordsOf(experience, { locale, portfolio: 'fitting-room' });
    const url = STEP_LINKS[id];
    return {
      id,
      title: keepMarksWithTheirWord(title),
      dates: writePeriods(locale, [periodOfExperience(experience)]),
      text: keepMarksWithTheirWord(text),
      link: url ? { url, label: career.watchTalk } : null,
    };
  });
}
