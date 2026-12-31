import { Box3 } from 'three';
import { describe, expect, it } from 'vitest';
import { windStrip } from '../winding';
import { FILM_WIDTH } from './film';
import { createReel } from './reel';

const FRAMES = 14;

describe('a reel', () => {
  it('turns around the axle of its roll', () => {
    const { lower } = windStrip(FRAMES, 3);
    const reel = createReel(FRAMES);

    reel.follow(lower);

    expect(reel.root.position).toMatchObject({ y: lower.y, z: lower.z });
    expect(reel.root.rotation.x).toBe(lower.turn);
  });

  it('holds the whole strip between its two flanges', () => {
    const fullest = windStrip(FRAMES, 0).lower.radius;

    const { min, max } = new Box3().setFromObject(createReel(FRAMES).root);

    expect(max.y).toBeGreaterThan(fullest);
    expect(max.x).toBeGreaterThan(FILM_WIDTH / 2);
    expect(min.x).toBeLessThan(-FILM_WIDTH / 2);
  });
});
