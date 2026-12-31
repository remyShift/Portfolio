import { Matrix4, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { THICKNESS } from '../crossings';
import { traceLine } from '../line';
import { readStrokes } from '../strokes';
import { createTube } from './tube';

const RADIUS = THICKNESS / 2;
const STRAIGHT = traceLine(readStrokes('-2,0 2,0'));

type Tube = ReturnType<typeof createTube>;

function skinOf({ skin }: Tube): Vector3[] {
  const { position } = skin.geometry.attributes;
  return Array.from({ length: position!.count }, (_, index) => new Vector3().fromBufferAttribute(position!, index));
}

/** Where the round ends of the tube stand, and how large they are. */
function ballsOf({ balls }: Tube) {
  const [ball, middle, turn, size] = [new Matrix4(), new Vector3(), new Quaternion(), new Vector3()];
  return Array.from({ length: balls.count }, (_, index) => {
    balls.getMatrixAt(index, ball);
    ball.decompose(middle, turn, size);
    return { x: round(middle.x), y: round(middle.y), radius: round(size.x) };
  });
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

describe('the tube of the line', () => {
  it('is round, and as thick everywhere as the line has ink', () => {
    const tube = createTube();

    tube.follow(STRAIGHT);

    for (const { y, z } of skinOf(tube)) expect(Math.hypot(y, z)).toBeCloseTo(RADIUS, 5);
  });

  it('closes each stroke with a ball at both ends', () => {
    const tube = createTube();

    tube.follow(traceLine(readStrokes('-2,0 2,0 / -2,1 2,1')));

    expect(ballsOf(tube)).toEqual([
      { x: -2, y: -0.5, radius: RADIUS },
      { x: 2, y: -0.5, radius: RADIUS },
      { x: -2, y: 0.5, radius: RADIUS },
      { x: 2, y: 0.5, radius: RADIUS },
    ]);
  });

  it('leaves nothing on an empty page', () => {
    const tube = createTube();

    tube.follow(STRAIGHT.map((bead) => ({ ...bead, ink: 0 })));

    expect(ballsOf(tube)).toEqual([]);
  });
});
