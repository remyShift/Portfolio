import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { PORTFOLIOS } from '@/lib/portfolioChoice';
import { EXPERIENCES } from './experiences';

interface Component {
  /** The one it takes what it does not say from. */
  component?: string;
  fields?: Field[];
}

interface Field extends Component {
  name: string;
}

interface Form {
  components: Record<string, Component>;
  content: (Field & { path: string })[];
}

const FORM = parse(readFileSync('.pages.yml', 'utf8')) as Form;
const CAREER = FORM.content.find(({ path }) => path === 'src/content/experiences.json');

/** Where each text of an entry is, like `variants.gameboy.fr.story`. */
const placesIn = (value: unknown, place = ''): string[] =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).flatMap(([key, inside]) => placesIn(inside, place ? `${place}.${key}` : key))
    : [place];
const placesOf = ({ name, component = '', fields = FORM.components[component]?.fields }: Field): string[] =>
  fields ? fields.flatMap(placesOf).map((place) => `${name}.${place}`) : [name];

describe('the form of the experiences', () => {
  it('has a field for everything the file says, because it erases what it does not know', () => {
    const asked = CAREER?.fields?.flatMap(placesOf) ?? [];

    expect(asked).toEqual(expect.arrayContaining(EXPERIENCES.flatMap((experience) => placesIn(experience))));
  });

  it('lets every portfolio have its own words', () => {
    const variants = CAREER?.fields?.find(({ name }) => name === 'variants');

    expect(variants?.fields?.map(({ name }) => name).toSorted()).toEqual([...PORTFOLIOS].toSorted());
  });
});
