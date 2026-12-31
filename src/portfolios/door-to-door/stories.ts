import { AVAILABLE_FROM, type ProjectId, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { periodOfExperience } from '@/content/experiences';
import { writePeriods } from '@/content/periods';
import { projectMadeAt } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { doorWordsOf } from './doorWords';
import { type Floor, recordOfFloors, stepsBehind } from './floors';
import { VOLVIC_BED } from './volvic';
import en from './words/en.json';
import fr from './words/fr.json';

/** What a door has to tell, in the language of the visitor. */
export interface Story {
  /** Written on the plate of its door. */
  name: string;
  dates: string;
  /** A few words under the door, while the room stays in view. */
  hook: string;
  /** None when its hook says it all, like behind the last door, which only adds the address. */
  paragraphs: string[];
  /** What the project of that floor is made of, on one line. */
  stack: string | null;
  link: { url: string; label: string } | null;
  /** Its address on the site, and what can be seen on it. */
  picture: { address: string; description: string } | null;
  /** Shown instead of the picture. */
  video: { address: string; poster: string; description: string } | null;
  /** Who sleeps on the landing over its door. */
  landing: string | null;
}

export type Stories = Record<Floor, Story>;

/** What can be seen of a step, elsewhere or on its sheet. */
interface FloorWork {
  project?: ProjectId;
  /** Where its link goes, when that is not to its project. */
  url?: string;
}

/** A floor that is not here has only its words, or the project made at that school. */
const WORKS: Partial<Record<Floor, FloorWork>> = {
  kicksfolio: { project: 'kicksfolio' },
  'e-commerce': { project: 'e-commerce' },
  talk: { url: TALK_VIDEO_URL },
  kasten: { project: 'kasten' },
};

interface Words {
  availability: AvailabilityWords;
  /** The last door has no step of the career behind it, so its words are not with the others. */
  yourPlace: { name: string; hook: string };
  links: Partial<Record<Floor, string>>;
  pictures: Partial<Record<Floor, string>>;
  videos: Partial<Record<Floor, string>>;
  volvic: string;
}

const NO_PROJECT: Partial<(typeof PROJECTS)[ProjectId]> = {};
const WORDS: Record<Locale, Words> = { en, fr };

export function storiesIn(locale: Locale, availableFrom = AVAILABLE_FROM): Stories {
  const { availability, yourPlace, links, pictures, videos, volvic } = WORDS[locale];
  const { when, text: start } = sayAvailability(availability, { locale, availableFrom });
  const say = (text: string) => keepMarksWithTheirWord(text.replace('{availability}', start));

  return recordOfFloors((floor) => {
    const steps = stepsBehind(floor);
    const [first] = steps;
    // The first step speaks for the ones behind the same door.
    const { name, hook, paragraphs } = first ? doorWordsOf(first, locale) : { ...yourPlace, paragraphs: [] };
    const { project = projectMadeAt(floor), url } = WORKS[floor] ?? {};
    const { stacks, link = url, image, video } = project ? PROJECTS[project] : NO_PROJECT;
    const [label, pictured, filmed] = [links[floor], pictures[floor], videos[floor]];
    return {
      name,
      dates: first ? writePeriods(locale, steps.map(periodOfExperience)) : when,
      hook: say(hook),
      paragraphs: paragraphs.map(say),
      stack: stacks ? nameStacks(stacks) : null,
      link: link && label ? { url: link, label } : null,
      picture: image && pictured ? { address: image, description: say(pictured) } : null,
      video: video && filmed ? { address: video.file, poster: video.poster, description: say(filmed) } : null,
      landing: floor === VOLVIC_BED.floor ? say(volvic) : null,
    };
  });
}
