import { describe, expect, it } from 'vitest';
import { BEADS, FINE, type Line, traceLine } from './line';
import { readStrokes } from './strokes';

const GENTLE = Math.PI / 8;

/** By how much the line turns at each bead. */
function turnsOf(line: Line): number[] {
  const headings = line.slice(1).map((bead, index) => Math.atan2(bead.y - line[index]!.y, bead.x - line[index]!.x));
  return headings.slice(1).map((heading, index) => turnBetween(headings[index]!, heading));
}

function turnBetween(one: number, other: number): number {
  return Math.abs(Math.atan2(Math.sin(other - one), Math.cos(other - one)));
}

describe('the line of a drawing', () => {
  it('spreads the same number of beads evenly, whatever the drawing', () => {
    const line = traceLine(readStrokes('0,0 1,0 4,0'));

    expect(line).toHaveLength(BEADS);
    const gaps = line.slice(1).map((bead, index) => bead.x - line[index]!.x);
    expect(Math.min(...gaps)).toBeCloseTo(4 / (BEADS - 1), 4);
    expect(Math.max(...gaps)).toBeCloseTo(4 / (BEADS - 1), 4);
  });

  it('stands around its middle, wherever it was drawn', () => {
    const line = traceLine(readStrokes('10,20 14,26'));

    expect([line[0]!.x, line.at(-1)!.x]).toEqual([-2, 2]);
    expect([line[0]!.y, line.at(-1)!.y]).toEqual([-3, 3]);
  });

  it('has no ink between two strokes, and as many beads as a single one', () => {
    const line = traceLine(readStrokes('0,0 4,0 / 0,3 4,3'));

    expect(line).toHaveLength(BEADS);
    const inTheAir = line.filter((bead) => Math.abs(bead.y) < 1.5);
    expect(inTheAir.length).toBeGreaterThan(0);
    expect(inTheAir.every((bead) => bead.ink === 0)).toBe(true);
    expect(line.filter((bead) => bead.ink === 1).map((bead) => Math.abs(bead.y))).toContain(1.5);
  });

  it('leaves enough beads to the dot of an i', () => {
    const line = traceLine(readStrokes('0,0 40,0 / 20,3 20,3.05'));

    expect(line.filter((bead) => bead.ink === 1 && bead.y > 0).length).toBeGreaterThanOrEqual(5);
  });

  it('draws the details with a finer line, after the rest', () => {
    const line = traceLine(readStrokes('0,0 4,0'), readStrokes('0,3 4,3'));

    expect(line).toHaveLength(BEADS);
    const [rest, details] = [line.filter(({ y }) => y === -1.5), line.filter(({ y }) => y === 1.5)];
    expect(line.indexOf(details.at(-1)!)).toBeGreaterThan(line.indexOf(rest.at(-1)!));
    expect(Math.max(...rest.map(({ ink }) => ink))).toBe(1);
    expect(Math.max(...details.map(({ ink }) => ink))).toBe(FINE);
  });

  it('bends where the drawing has a corner, as an inflated tube does', () => {
    const line = traceLine(readStrokes('0,0 1,0 2,0 2,1 2,2'));

    expect(Math.max(...turnsOf(line))).toBeLessThan(GENTLE);
  });

  it('closes a ring without showing where it starts', () => {
    const ring = traceLine(readStrokes('0,1 -.7,.7 -1,0 -.7,-.7 0,-1 .7,-.7 1,0 .7,.7 0,1'));

    const onEachSideOfTheSeam = [ring.at(-2)!, ring[0]!, ring[1]!];
    const evenTurn = (2 * Math.PI) / BEADS;
    expect(turnsOf(onEachSideOfTheSeam)[0]).toBeLessThan(2 * evenTurn);
  });
});
