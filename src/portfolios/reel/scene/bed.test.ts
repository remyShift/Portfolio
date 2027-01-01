import { describe, expect, it } from 'vitest';
import { windStrip } from '../winding';
import { createBed } from './bed';

const FRAMES = 14;

describe('the bed of Volvic', () => {
  it.each([0, 6, 13])(
    'lies on the film of the upper reel, on its top and towards the visitor, at frame %i',
    (place) => {
      const { upper } = windStrip(FRAMES, place);
      const bed = createBed();

      bed.follow(upper);

      const [up, forward] = [bed.root.position.y - upper.y, bed.root.position.z - upper.z];
      expect(Math.hypot(up, forward)).toBeCloseTo(upper.radius);
      expect(up).toBeGreaterThan(forward);
      expect(forward).toBeGreaterThan(0);
      // Flat on the film, where it is.
      expect(Math.atan2(forward, up)).toBeCloseTo(bed.root.rotation.x);
    },
  );
});
