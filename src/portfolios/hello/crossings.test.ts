import { describe, expect, it } from 'vitest';
import { THICKNESS } from './crossings';
import { type Bead, type Line, traceLine } from './line';
import { readStrokes } from './strokes';

/** The beads that stand there, from the bottom of the pile to its top. */
function pileAt(line: Line, x: number, y: number): number[] {
  const isThere = (bead: Bead) => bead.ink > 0 && Math.hypot(bead.x - x, bead.y - y) < THICKNESS / 10;
  return line.filter(isThere).map((bead) => bead.z);
}

describe('a line that crosses itself', () => {
  it('passes over what it drew before, without going through it', () => {
    const line = traceLine(readStrokes('-2,0 2,0 / 0,-2 0,2'));

    const pile = pileAt(line, 0, 0);
    expect(Math.max(...pile) - Math.min(...pile)).toBeGreaterThan(THICKNESS * 0.75);
    expect(pile.at(-1)).toBeGreaterThan(pile[0]!);
  });

  it('rests closer on what it crosses when it is a fine detail', () => {
    const [thick, fine] = [
      traceLine(readStrokes('-2,0 2,0 / 0,-2 0,2')),
      traceLine(readStrokes('-2,0 2,0'), readStrokes('0,-2 0,2')),
    ].map((line) => pileAt(line, 0, 0));

    expect(fine!.at(-1)! - fine![0]!).toBeGreaterThan(THICKNESS * 0.5);
    expect(fine!.at(-1)! - fine![0]!).toBeLessThan((thick!.at(-1)! - thick![0]!) * 0.85);
  });

  it('stays flat where it only follows its own way, even in a bend', () => {
    const line = traceLine(readStrokes('0,0 1,0 1.2,.2 1.2,1.2'));

    expect(Math.max(...line.map(({ z }) => Math.abs(z)))).toBeLessThan(THICKNESS / 100);
  });

  it('closes a ring at the height where it started', () => {
    const line = traceLine(readStrokes('0,1 -.7,.7 -1,0 -.7,-.7 0,-1 .7,-.7 1,0 .7,.7 0,1'));

    expect(Math.abs(line[0]!.z - line.at(-1)!.z)).toBeLessThan(THICKNESS / 100);
  });

  it('passes in front of a ring too, however far the ring has gone before it', () => {
    const ring = '-1,0 0,1 1,0 0,-1 -1,0';
    const line = traceLine(readStrokes(`${ring} / -1.02,.1 1.02,.1`));

    const across = line.slice(line.findLastIndex(({ ink }) => ink === 0) + 1);

    expect(across[0]!.z).toBeGreaterThan(0.05);
    expect(across.at(-1)!.z).toBeGreaterThan(0.05);
  });
});
