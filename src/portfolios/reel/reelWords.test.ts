import { describe, expect, it } from 'vitest';
import { EXPERIENCES, wordsOf } from '@/content/experiences';
import { PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { createStrip } from './strip';
import { lettersOf, reelWordsIn } from './reelWords';
import fr from './words/fr.json';

const DAY = '2027-01-01';
// Why: French has unbreakable spaces where the file has plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

function frameOf(id: string, locale: 'fr' | 'en' = 'fr') {
  return reelWordsIn(locale, { today: DAY }).frames.find((frame) => frame.id === id)!;
}

describe('the words of the reel', () => {
  it('follow the frames of the strip', () => {
    const { frames } = reelWordsIn('fr', { today: DAY });

    expect(frames.map(({ id, month }) => [id, month])).toEqual(
      createStrip(EXPERIENCES, DAY).map(({ id, month }) => [id, month]),
    );
  });

  it('tell a step in the words that the career has for the reel', () => {
    for (const experience of EXPERIENCES) {
      const { title, text, story } = wordsOf(experience, { locale: 'fr', portfolio: 'reel' });
      const frame = frameOf(experience.id);

      expect([frame.title, frame.text, frame.story].map(plain)).toEqual([title, text, story]);
    }
  });

  it('tell each project made at a school, which has no step', () => {
    for (const [id, { title, story }] of Object.entries(fr.schoolProjects)) {
      expect(frameOf(id).title).toBe(title);
      expect(plain(frameOf(id).story)).toBe(story);
    }
    for (const { kind, title } of reelWordsIn('en', { today: DAY }).frames)
      if (kind !== 'opening') expect(title).not.toBe('');
  });

  it('write on the film what a step is known for, or its title when nobody chose any letters', () => {
    expect(frameOf('maximo').letters).toBe('DING DONG');
    expect(lettersOf({ id: 'next-job', title: 'Chez Kiwi' }, 'fr')).toBe('CHEZ KIWI');
  });

  it('show the picture of a project, the first slide of the talk, and letters elsewhere', () => {
    expect(frameOf('kasten').picture).toBe(PROJECTS.kasten.image);
    expect(frameOf('talk').picture).toBe('/assets/img/reel/talk.jpg');
    expect(frameOf('spash').picture).toBeNull();
  });

  it('let Volvic sleep on the first frame, and on no other', () => {
    const [opening, ...others] = reelWordsIn('fr', { today: DAY }).frames;

    expect(opening.sleeper).toBe('/assets/img/reel/volvic.svg');
    expect(others.filter(({ sleeper }) => sleeper)).toEqual([]);
  });

  it('give the months of what is told, its stack and where it can be seen', () => {
    expect(frameOf('drumn-learn')).toMatchObject({
      dates: 'octobre - décembre 2024',
      stacks: 'HTML, CSS, JS, Rails, SQL',
      link: { url: PROJECTS['drumn-learn'].link, label: fr.links['drumn-learn'] },
    });
    expect(frameOf('talk')).toMatchObject({ dates: 'mai 2026', stacks: '', link: { url: TALK_VIDEO_URL } });
    // Its repository is private.
    expect(frameOf('kicksfolio').link).toBeNull();
    expect(frameOf('opening').dates).toBe('');
  });

  it('say at the end when Rémy is available', () => {
    const before = reelWordsIn('fr', { today: DAY, availableFrom: '2999-01-01' }).frames.at(-1)!;
    const after = reelWordsIn('fr', { today: DAY, availableFrom: '2020-01-01' }).frames.at(-1)!;

    expect(plain(before.text)).toContain('à partir du 1er janvier 2999, côté front');
    expect(plain(after.text)).toContain('Je suis disponible maintenant');
  });
});
