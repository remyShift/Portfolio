import { create } from '@react-three/test-renderer';
import { InstancedMesh } from 'three';
import { describe, expect, it } from 'vitest';
import { LOOKS } from '../looks';
import { createVisit } from '../visit';
import InflatedLine from './InflatedLine';

const IMAGES_IN_A_SECOND = 60;

describe('the inflated line', () => {
  it('writes its word as the images go by, then erases it', async () => {
    const drawn = await create(<InflatedLine visit={createVisit('fr')} look={LOOKS.silver.line} />);
    const letGo = (seconds: number) =>
      drawn.advanceFrames(Math.round(seconds * IMAGES_IN_A_SECOND), 1 / IMAGES_IN_A_SECOND);
    const ends = drawn.scene.find(({ instance }) => instance instanceof InstancedMesh).instance as InstancedMesh;

    await letGo(0.1);
    const atFirst = ends.count;
    await letGo(2.2);
    const onceWritten = ends.count;
    await letGo(2.3);

    // Why: the word has two strokes, the bar of its t being the second.
    expect(onceWritten).toBe(4);
    expect(atFirst).toBeLessThan(onceWritten);
    expect(ends.count).toBe(0);
  });
});
