import { periodNamed } from './experiences';
import type { Period, ProjectId } from './facts';

/** The latest first. */
export const PROJECTS_FROM_THE_LATEST = [
  'kasten',
  'e-commerce',
  'kicksfolio',
  'drumn-learn',
  'enigma',
] as const satisfies readonly ProjectId[];

/** A project made at a school takes the time of that school. The others are a step of the career, under the same name. */
const SCHOOLS: Partial<Record<ProjectId, string>> = { 'drumn-learn': 'le-wagon', enigma: 'ada' };

/** When a project was made. */
export function periodOf(project: ProjectId): Period {
  return periodNamed(SCHOOLS[project] ?? project);
}

export function projectMadeAt(school: string): ProjectId | undefined {
  return PROJECTS_FROM_THE_LATEST.find((project) => SCHOOLS[project] === school);
}
