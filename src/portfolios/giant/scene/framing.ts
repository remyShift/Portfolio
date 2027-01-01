import { MathUtils } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { FLOOR, rowAt } from './body';

export interface Screen {
  /** Its width over its height. */
  aspect: number;
  /** Of patches on the jeans. */
  rows: number;
}

export interface Frame {
  /** What the middle of the screen looks at. */
  height: number;
  /** How much of him the screen shows, from its bottom to its top. */
  tall: number;
  /** How far over the middle of the frame the camera is. */
  above: number;
}

/** Up to this, a screen is framed as a phone held upright: what stands beside him would be out of it. */
const UPRIGHT = 1.2;
/** From Fourvière to the Part-Dieu, at his feet. */
const WHOLE_CITY = 4.7;
/** On a screen held upright: from his knees to the four letters before his shoes. */
const DOWN_TO_ITS_NAME = 5.6;
export const isUpright = (aspect: number) => aspect <= UPRIGHT;
const LAST_PROJECT = PROJECTS_FROM_THE_LATEST.length;
/** A value at some places of the way down. */
export type Keys = [place: number, value: number][];

/** Of the camera, from the bottom of the screen to its top, in degrees. */
export const FIELD_OF_VIEW = 26;
/** What of a frame is left in view closer to the camera: a frame is measured at a depth of 1. */
export const seenAt = (tall: number, depth: number) =>
  tall - 2 * (depth - 1) * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));

/** What the camera frames at a place of the way down, counted in stops. */
export function frameAt(place: number, { aspect, rows }: Screen): Frame {
  const onAPhone = isUpright(aspect);
  const shoes = LAST_PROJECT + rows + 1;
  // Why these widths: a tag, the shoulders, both patches of a row, then most of both shoes have to fit on a phone.
  const around = (tall: number, wide: number) => Math.max(tall, wide / aspect);
  const feet = onAPhone ? around(DOWN_TO_ITS_NAME, 2.6) : around(2.7, WHOLE_CITY);
  const jeans = Array.from({ length: rows }, (_, row): Keys[number] => [LAST_PROJECT + 1 + row, rowAt(row, rows)]);
  const lastRow = LAST_PROJECT + rows;
  // Lower on a phone: what flies around him has the bottom of the screen for itself, under the tag.
  const tags = onAPhone ? 0.38 : 0.5;
  return {
    height: between(place, [
      [0, onAPhone ? -0.2 : 0.02],
      [0.7, 0.35],
      [1, tags],
      [LAST_PROJECT, tags],
      ...jeans,
      [shoes, FLOOR + (onAPhone ? 1.5 : 0.8)],
    ]),
    tall: between(place, [
      [0, onAPhone ? 5 : 4.4],
      [0.6, around(2.7, 1.75)],
      [1, around(2.35, 1.24)],
      [LAST_PROJECT, around(2.35, 1.24)],
      [LAST_PROJECT + 1, around(2.5, 2.55)],
      [lastRow, around(2.5, 2.55)],
      [shoes, feet],
    ]),
    above: between(place, [
      [0, -0.7],
      [0.6, 0],
      [lastRow, 0],
      [shoes, feet * 0.75],
    ]),
  };
}

export function between(place: number, keys: Keys): number {
  const next = keys.findIndex(([at]) => at >= place);
  const [to, value] = keys[next] ?? keys[keys.length - 1]!;
  const [from, was] = keys[next - 1] ?? [to, value];
  return to === from ? value : MathUtils.lerp(was, value, MathUtils.smoothstep(place, from, to));
}
