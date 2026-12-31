import { type Mesh, Raycaster, Texture, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FLAT_REACH, FRAME_HEIGHT, windStrip } from '../winding';
import { createFilm } from './film';

const FRAMES = 14;

function film() {
  return createFilm(Array.from({ length: FRAMES }, () => new Texture()));
}

/** Where a frame is on the screen, at its middle and across the film. */
function cornersOf(frame: Mesh | undefined): Vector3[] {
  const position = frame!.geometry.getAttribute('position');
  return Array.from({ length: position.count }, (_, index) => new Vector3().fromBufferAttribute(position, index));
}

describe('the film', () => {
  it('holds one picture for each frame', () => {
    const { root } = film();

    expect(root.children).toHaveLength(FRAMES);
  });

  it('shows the frame in view flat in the middle of the screen, and winds the far ones on their reel', () => {
    const { root, frames, wind } = film();
    const winding = windStrip(FRAMES, 5);

    wind(winding);

    const inView = cornersOf(frames[5]).map(({ y }) => y);
    expect(root.children).toContain(frames[5]);
    expect(Math.max(...inView)).toBeCloseTo(FRAME_HEIGHT / 2);
    expect(Math.min(...inView)).toBeCloseTo(-FRAME_HEIGHT / 2);
    for (const { y, z } of cornersOf(frames[10]))
      expect(Math.hypot(y - winding.lower.y, z - winding.lower.z)).toBeLessThanOrEqual(winding.lower.radius);
    for (const { y } of cornersOf(frames[0])) expect(y).toBeGreaterThan(FLAT_REACH - winding.upper.radius);
  });

  it('turns its shiny side with it, so that the light runs over the reels', () => {
    const { frames, wind } = film();

    wind(windStrip(FRAMES, 5));

    const { geometry } = frames[8]!;
    const [position, normal] = [geometry.getAttribute('position'), geometry.getAttribute('normal')];
    const { lower } = windStrip(FRAMES, 5);
    const fromTheAxle = new Vector3(0, position.getY(100) - lower.y, position.getZ(100) - lower.z).normalize();
    expect(new Vector3().fromBufferAttribute(normal, 100).dot(fromTheAxle)).toBeGreaterThan(0.99);
  });

  it('comes towards the visitor between the reels, and curls across while it runs', () => {
    const { frames, wind } = film();
    const middleRowOf = (frame: Mesh | undefined) => cornersOf(frame).filter(({ y }) => Math.abs(y) < 0.01);

    wind(windStrip(FRAMES, 5));
    const atRest = middleRowOf(frames[5]).map(({ z }) => z);
    wind(windStrip(FRAMES, 5), 1);
    const running = middleRowOf(frames[5]).map(({ z }) => z);

    expect(Math.min(...atRest)).toBeGreaterThan(0.2);
    expect(Math.max(...running) - Math.min(...running)).toBeGreaterThan(Math.max(...atRest) - Math.min(...atRest));
  });

  it('can be pressed where a frame has gone, not where it was made', () => {
    const { frames, wind } = film();
    // On the edge of the film, where it is about to touch the lower reel.
    const onTheEdge = new Raycaster(new Vector3(2.3, -2.2, 10), new Vector3(0, 0, -1));

    // The frame 9 is wound on the upper reel, then comes back under the pointer.
    wind(windStrip(FRAMES, 13));
    onTheEdge.intersectObjects(frames);
    wind(windStrip(FRAMES, 8));

    expect(onTheEdge.intersectObjects(frames)[0]?.object).toBe(frames[9]);
  });

  it('shows a picture once it has come, in the place of what was there', () => {
    const { frames, print } = film();
    const before = frames[2]!.material.map!;
    const onFreed = vi.fn();
    before.addEventListener('dispose', onFreed);
    const picture = new Texture();

    print(2, picture);

    expect(frames[2]!.material.map).toBe(picture);
    expect(onFreed).toHaveBeenCalledOnce();
  });
});
