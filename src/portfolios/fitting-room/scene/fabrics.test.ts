import { type DataTexture, MeshStandardMaterial, Texture } from 'three';
import { describe, expect, it } from 'vitest';
import type { Matter } from '../wardrobe';
import { createFabrics } from './fabrics';

const MATTERS: Matter[] = ['jersey', 'fleece', 'nylon', 'denim'];

/** How far the light is turned at each point of a relief, from 0 where it is flat. */
function slopesOf(relief: Texture | null) {
  const { data, width } = (relief as DataTexture).image as { data: Uint8Array; width: number };
  const slopeAt = (x: number, y: number) => {
    const at = 4 * (((y + width) % width) * width + ((x + width) % width));
    return [(data[at] ?? 0) / 127.5 - 1, (data[at + 1] ?? 0) / 127.5 - 1];
  };
  return { width, slopeAt };
}

function weave(matter: Matter, stuff = new MeshStandardMaterial()) {
  createFabrics().weave(stuff, { matter, width: 1, height: 1 });
  return stuff;
}

describe('the fabrics', () => {
  it.each(MATTERS)('have a relief that catches the light: %s', (matter) => {
    const { width, slopeAt } = slopesOf(weave(matter).normalMap);

    const slopes = Array.from({ length: width }, (_, at) => Math.hypot(...slopeAt(at, at * 3)));

    expect(Math.max(...slopes)).toBeGreaterThan(0.15);
  });

  it.each(MATTERS)('go on from a tile to the next without a seam: %s', (matter) => {
    const { width, slopeAt } = slopesOf(weave(matter).normalMap);
    const stepAt = (x: number) =>
      Math.max(
        ...Array.from({ length: width }, (_, y) => Math.abs((slopeAt(x, y)[0] ?? 0) - (slopeAt(x - 1, y)[0] ?? 0))),
      );

    const inside = Math.max(...Array.from({ length: width - 1 }, (_, x) => stepAt(x + 1)));

    expect(stepAt(0)).toBeLessThanOrEqual(inside * 1.1);
  });

  it('have the same grain on a garment whatever the size of its picture', () => {
    const fabrics = createFabrics();
    const [small, large] = [new MeshStandardMaterial(), new MeshStandardMaterial()];

    fabrics.weave(small, { matter: 'denim', width: 1, height: 2 });
    fabrics.weave(large, { matter: 'denim', width: 3, height: 2 });

    expect((large.normalMap?.repeat.x ?? 0) / (small.normalMap?.repeat.x ?? 1)).toBeCloseTo(3);
    expect(large.normalMap?.repeat.y).toBe(small.normalMap?.repeat.y);
  });

  it('forget a garment that is freed: outfits come and go all along a visit', () => {
    const fabrics = createFabrics();
    const stuff = new MeshStandardMaterial();
    fabrics.weave(stuff, { matter: 'denim', width: 1, height: 1 });
    let freed = 0;
    stuff.normalMap?.addEventListener('dispose', () => (freed += 1));

    stuff.normalMap?.dispose();
    fabrics.dispose();

    expect(freed).toBe(1);
  });

  it('leave an embroidery its own relief', () => {
    const embroidery = new Texture();

    expect(weave('denim', new MeshStandardMaterial({ normalMap: embroidery })).normalMap).toBe(embroidery);
  });
});
