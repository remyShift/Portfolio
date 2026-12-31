import { describe, expect, it } from 'vitest';
import { type Experience, EXPERIENCES } from '@/content/experiences';
import { PROJECTS } from '@/content/facts';
import { createStrip, monthAt } from './strip';

const TODAY = '2027-01-01';

function experience(id: string, from: string, until?: string): Experience {
  const words = { title: id, text: id };
  return { id, from, ...(until && { until }), fr: words, en: words };
}

function idsOf(written: readonly Experience[]): string[] {
  return createStrip(written, TODAY).map(({ id }) => id);
}

describe('the frames of the strip', () => {
  it('goes back from today to the first step, between an opening and an ending', () => {
    const written = [experience('first-job', '2020-09'), experience('second-job', '2023-04')];

    expect(idsOf(written)).toEqual(['opening', 'second-job', 'first-job', 'to-be-continued']);
  });

  it('shows a step as its project when it is one', () => {
    const strip = createStrip([experience('kasten', '2026-12'), experience('talk', '2026-05')], TODAY);

    expect(strip.map(({ kind }) => kind)).toEqual(['opening', 'project', 'step', 'ending']);
  });

  it('shows the project made at a school just before that school', () => {
    const written = [experience('le-wagon', '2024-10', '2024-12'), experience('ada', '2023-10', '2024-02')];

    expect(idsOf(written)).toEqual(['opening', 'drumn-learn', 'le-wagon', 'enigma', 'ada', 'to-be-continued']);
  });

  it('dates a step from its start, and the project of a school from its end', () => {
    const strip = createStrip([experience('le-wagon', '2024-10', '2024-12')], TODAY);

    expect(strip.map(({ month }) => month)).toEqual(['2027-01', '2024-12', '2024-10', '2024-10']);
  });

  it('only goes back in time, even with a step that starts while a school is running', () => {
    const written = [experience('first-job', '2024-11'), experience('le-wagon', '2024-10', '2024-12')];

    expect(idsOf(written)).toEqual(['opening', 'drumn-learn', 'first-job', 'le-wagon', 'to-be-continued']);
  });

  it('opens at the latest step when that step has yet to start', () => {
    const [opening] = createStrip([experience('next-job', '2027-03')], TODAY);

    expect(opening?.month).toBe('2027-03');
  });

  it('shows every project of the site and every step of the career once', () => {
    const ids = idsOf(EXPERIENCES);

    expect(ids).toEqual([...new Set(ids)]);
    expect(ids).toEqual(expect.arrayContaining([...Object.keys(PROJECTS), ...EXPERIENCES.map(({ id }) => id)]));
  });
});

describe('the date on the way', () => {
  const strip = createStrip([experience('second-job', '2026-11'), experience('first-job', '2026-03')], TODAY);

  it('is the month of the frame in view', () => {
    expect(monthAt(strip, 1)).toBe('2026-11');
  });

  it('goes back month by month between two frames, across a new year', () => {
    const quarters = [0, 0.5, 1, 1.25, 1.5, 1.75, 2].map((place) => monthAt(strip, place));

    expect(quarters).toEqual(['2027-01', '2026-12', '2026-11', '2026-09', '2026-07', '2026-05', '2026-03']);
  });

  it('stays at the ends of the strip when the page is pulled past them', () => {
    expect(monthAt(strip, -0.4)).toBe('2027-01');
    expect(monthAt(strip, 3.4)).toBe('2026-03');
    expect(monthAt(strip, 4)).toBe('2026-03');
  });
});
