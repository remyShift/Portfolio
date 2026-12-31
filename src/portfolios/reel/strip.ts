import type { Experience } from '@/content/experiences';
import { type ProjectId, PROJECTS } from '@/content/facts';
import { projectMadeAt } from '@/content/projectPeriods';

/** A picture of the strip, at a month like 2026-05. */
export type Frame = { month: string } & (
  | { kind: 'opening'; id: 'opening' }
  | { kind: 'project'; id: ProjectId }
  | { kind: 'step'; id: string }
  | { kind: 'ending'; id: 'to-be-continued' }
);

/** Not the two ends of the strip, which say everything beside the film. */
export function hasAStory({ kind }: Frame): boolean {
  return kind === 'project' || kind === 'step';
}

export type Strip = [Frame, ...Frame[]];

/** The whole career on one strip, from today, a day like 2027-01-01, back to its first step. */
export function createStrip(written: readonly Experience[], today: string): Strip {
  const frames = written.flatMap(framesOf).toSorted((one, other) => other.month.localeCompare(one.month));
  // Why: a step can be written before it starts, and the date only goes back.
  const [now = today] = [monthOf(today), ...frames.map(({ month }) => month)].toSorted().toReversed();
  return [
    { kind: 'opening', id: 'opening', month: now },
    ...frames,
    { kind: 'ending', id: 'to-be-continued', month: frames.at(-1)?.month ?? now },
  ];
}

const MONTH_LENGTH = '2026-05'.length;

function monthOf(day: string): string {
  return day.slice(0, MONTH_LENGTH);
}

function framesOf({ id, from, until }: Experience): Frame[] {
  if (isProject(id)) return [{ kind: 'project', id, month: from }];
  const step: Frame = { kind: 'step', id, month: from };
  // What was made at the end of a school has no step of its own.
  const project = projectMadeAt(id);
  return project ? [{ kind: 'project', id: project, month: until || from }, step] : [step];
}

function isProject(id: string): id is ProjectId {
  return Object.hasOwn(PROJECTS, id);
}

/** The month to show at a place of the strip, counted in frames from the first one. */
export function monthAt(strip: Strip, place: number): string {
  const reached = Math.min(Math.max(place, 0), strip.length - 1);
  const passed = Math.floor(reached);
  const from = strip[passed] ?? strip[0];
  const to = strip[passed + 1] ?? from;
  const [start, end] = [countMonths(from.month), countMonths(to.month)];
  return writeMonth(Math.round(start + (end - start) * (reached - passed)));
}

const MONTHS_IN_A_YEAR = 12;
const DIGITS_OF_A_MONTH = 2;

/** Since the year 0, so that two months can be subtracted. */
function countMonths(month: string): number {
  const [year = 0, monthOfTheYear = 1] = month.split('-').map(Number);
  return year * MONTHS_IN_A_YEAR + monthOfTheYear - 1;
}

function writeMonth(count: number): string {
  const year = Math.floor(count / MONTHS_IN_A_YEAR);
  return `${year}-${String((count % MONTHS_IN_A_YEAR) + 1).padStart(DIGITS_OF_A_MONTH, '0')}`;
}
