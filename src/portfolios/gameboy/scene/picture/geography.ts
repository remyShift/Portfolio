import type { Climber } from '@/portfolios/gameboy/mountain/climber';
import { CAREER_STEPS, type Stop, TRAIL } from '@/portfolios/gameboy/mountain/trail';
import { type Point, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';

const SUMMIT: Point = [120, 40];
const CAMP: Point = [120, 120];
const FROM_CAMP_TO_LATEST_STEP = 86;
const FROM_STEP_TO_STEP = 84;
const FOOT_OF_THE_TRAIL = 126;
// The trail turns from side to side, over and over, never quite at the same place.
const TURNS = [90, 134, 88, 132, 90, 134, 88, 132, 92, 130] as const;

/** Where each step of the career is drawn, from the latest. A new one moves the others down, not aside. */
export function trailPoints(stepCount: number): Point[] {
  return Array.from({ length: stepCount }, (_, step): Point => {
    const fromTheFoot = stepCount - 1 - step;
    const x = fromTheFoot === 0 ? FOOT_OF_THE_TRAIL : TURNS[(fromTheFoot - 1) % TURNS.length];
    return [x ?? FOOT_OF_THE_TRAIL, CAMP[1] + FROM_CAMP_TO_LATEST_STEP + step * FROM_STEP_TO_STEP];
  });
}

const STEP_POINTS = trailPoints(CAREER_STEPS.length);

export const CAREER_POINTS = CAREER_STEPS.map((step, index) => [step, STEP_POINTS[index] ?? CAMP] as const);

const POINTS = new Map<Stop, Point>([['summit', SUMMIT], ['camp', CAMP], ...CAREER_POINTS]);

/** Where a stop is drawn, from the top of the mountain. */
export function pointOfStop(stop: Stop): Point {
  return POINTS.get(stop) ?? CAMP;
}

const MIDDLE = SCREEN_WIDTH / 2;
const FROM_CAMP_TO_ITS_SIDES = 50;
const TRAIL_BEND = 14;
/** How low the last step is drawn. */
export const LAST_STEP_HEIGHT = CAMP[1] + FROM_CAMP_TO_LATEST_STEP + (CAREER_STEPS.length - 1) * FROM_STEP_TO_STEP;
const LOWEST_VIEW = LAST_STEP_HEIGHT - 130;
/** The foot of the mountain goes below the last stop, which moves up to leave room for its text. */
export const MOUNTAIN_HEIGHT = LOWEST_VIEW + SCREEN_HEIGHT * 1.5;

export function pointOf({ along, aside }: Climber): Point {
  const before = pointOfStop(TRAIL[Math.floor(along)] ?? 'camp');
  const after = pointOfStop(TRAIL[Math.ceil(along)] ?? 'camp');
  const covered = along - Math.floor(along);
  const bend = Math.sin(covered * 2 * Math.PI) * TRAIL_BEND;
  return [
    before[0] + (after[0] - before[0]) * covered + bend + aside * FROM_CAMP_TO_ITS_SIDES,
    before[1] + (after[1] - before[1]) * covered,
  ];
}

/** The top of the view: the climber stays in the middle, or above the text they read. */
export function viewTopFor([, y]: Point, view: 'trail' | 'reading'): number {
  return view === 'reading' ? y - 44 : Math.min(Math.max(y - 112, 0), LOWEST_VIEW);
}

/** The crest between the side in the sun and the side in the shade. */
export function crestAt(y: number): number {
  return MIDDLE + Math.sin(y * 0.045) * 17;
}

/** How far each side of the mountain goes from the middle. */
export function slopeAt(y: number): number {
  return 10 + (y - 24) * 0.98 + Math.sin(y * 0.23) * 4;
}
