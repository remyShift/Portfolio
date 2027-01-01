import { describe, expect, it } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createDescent } from './descent';

const descent = createDescent(['talk', 'mission', 'bootcamp', 'school', 'sales']);

describe('the way down the giant', () => {
  it('stops at the collar, at each project of the jacket, at each row of patches, then at the shoes', () => {
    expect(descent.stops).toEqual(['collar', ...PROJECTS_FROM_THE_LATEST, 'row-1', 'row-2', 'row-3', 'shoes']);
  });
});

describe('a row of patches', () => {
  it('holds two steps of the career, and the last one what is left', () => {
    expect(descent.patchesAt('row-1')).toEqual(['talk', 'mission']);
    expect(descent.patchesAt('row-3')).toEqual(['sales']);
  });

  it('is nowhere but on the jeans', () => {
    for (const stop of ['collar', 'kasten', 'shoes'] as const) expect(descent.patchesAt(stop)).toEqual([]);
  });
});

describe('a step of the career', () => {
  it('is in view at the row that holds its patch', () => {
    expect(descent.stopOf('mission')).toBe('row-1');
    expect(descent.stopOf('sales')).toBe('row-3');
  });
});

describe('the piece of clothing in view', () => {
  it.each([
    { stop: 'collar', garment: 'collar' },
    { stop: 'kasten', garment: 'jacket' },
    { stop: 'enigma', garment: 'jacket' },
    { stop: 'row-1', garment: 'jeans' },
    { stop: 'row-3', garment: 'jeans' },
    { stop: 'shoes', garment: 'shoes' },
  ] as const)('is the $garment at the stop $stop', ({ stop, garment }) => {
    expect(descent.garmentAt(descent.stops.indexOf(stop))).toBe(garment);
  });

  it('changes halfway between two stops', () => {
    const lastProject = descent.stops.indexOf('enigma');

    expect(descent.garmentAt(lastProject + 0.4)).toBe('jacket');
    expect(descent.garmentAt(lastProject + 0.6)).toBe('jeans');
  });

  it('stays the first or the last where a page bounces past its ends', () => {
    expect(descent.garmentAt(-0.7)).toBe('collar');
    expect(descent.garmentAt(descent.stops.length + 0.7)).toBe('shoes');
  });
});
