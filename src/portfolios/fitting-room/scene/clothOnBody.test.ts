import { type Mesh, MeshStandardMaterial, type Object3D, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { type Push, STILL } from '../cloth/cloth';
import { readAvatarModel } from './avatarModel';
import { createClothOnBody } from './clothOnBody';

const IMAGE = 1 / 60;
const [HEM, WAIST, COLLAR] = [-2, 0.13, 1.47];
const WEIGHTLESS: Push = { ...STILL, weight: [0, 14, 0] };
/** What the page does to the clothes when it goes from a stop to the next at once. */
const GUST: Push = { ...STILL, wind: [0.3, 2.2, 0.3] };
const WIND: Push = { ...STILL, wind: [3, 0, 2] };

let avatar: Object3D;

function wear(part: 'Top' | 'Trousers') {
  const held = avatar.getObjectByName(part) as Mesh;
  const { mesh, follow } = createClothOnBody(held, { part, stuff: new MeshStandardMaterial() });
  const all = Array.from({ length: held.geometry.getAttribute('position').count }, (_, point) => point);
  const fell = all.map((point) => new Vector3().fromBufferAttribute(held.geometry.getAttribute('position'), point));
  /** How far each point of a part of the garment is from where it fell. */
  const moves = (isThere: (height: number) => boolean = () => true) =>
    all
      .filter((point) => isThere(fell[point]!.y))
      .map((point) => mesh.getVertexPosition(point, new Vector3()).distanceTo(fell[point]!));
  const pushFor = (seconds: number, push: Push) => {
    for (let passed = 0; passed < seconds; passed += IMAGE) follow(push, IMAGE);
  };
  /** How far each point went into what was under it. */
  const sunk = () =>
    all.map((point) => {
      const wall = held.geometry.getAttribute('_wall');
      const out = new Vector3().fromBufferAttribute(wall, point);
      return -(wall.getW(point) + mesh.getVertexPosition(point, new Vector3()).sub(fell[point]!).dot(out));
    });
  /** How much longer or shorter the cloth has become between points that are next to each other, as a share. */
  const strained = () => {
    const corners = held.geometry.index!.array;
    return Array.from({ length: corners.length / 3 }, (_, triangle) => {
      const [from, to] = [corners[3 * triangle]!, corners[3 * triangle + 1]!];
      const now = mesh.getVertexPosition(from, new Vector3()).distanceTo(mesh.getVertexPosition(to, new Vector3()));
      return Math.abs(now / fell[from]!.distanceTo(fell[to]!) - 1);
    }).toSorted((one, other) => one - other);
  };
  return { mesh, moves, pushFor, sunk, strained };
}

const most = (moves: number[]) => Math.max(...moves);

describe('a garment that moves as a cloth', () => {
  beforeAll(async () => {
    avatar = await readAvatarModel();
  });

  it.each(['Top', 'Trousers'] as const)('is as it fell as long as nothing pushes it: %s', (part) => {
    const { moves, pushFor } = wear(part);

    pushFor(0.5, STILL);

    expect(most(moves())).toBeLessThan(1e-3);
  });

  it('leaves the legs in the wind, and holds at the belt', () => {
    const { moves, pushFor } = wear('Trousers');

    pushFor(1, WIND);

    expect(most(moves((height) => height < HEM))).toBeGreaterThan(0.05);
    expect(most(moves((height) => height > WAIST))).toBeLessThan(0.02);
  });

  it('lifts without gravity, and holds at the collar', () => {
    const { moves, pushFor } = wear('Top');

    pushFor(1, WEIGHTLESS);

    expect(most(moves((height) => height < 0))).toBeGreaterThan(0.05);
    expect(most(moves((height) => height > COLLAR))).toBeLessThan(0.03);
  });

  it.each(['Top', 'Trousers'] as const)('falls back into its folds once the weight is back: %s', (part) => {
    const { moves, pushFor } = wear(part);

    pushFor(3, WEIGHTLESS);
    pushFor(2, STILL);

    expect(most(moves())).toBeLessThan(0.08);
  });

  it.each(['Top', 'Trousers'] as const)(
    'is never rubber: it neither stretches nor shrinks as the page goes by: %s',
    (part) => {
      const { pushFor, strained } = wear(part);

      pushFor(0.5, GUST);

      const all = strained();
      expect(all[Math.floor(0.95 * all.length)]).toBeLessThan(0.08);
    },
  );

  it.each(['Top', 'Trousers'] as const)('settles at once after a gust, and does not swing back: %s', (part) => {
    const { mesh, pushFor } = wear(part);
    const middle = () => {
      const { count } = mesh.geometry.getAttribute('position');
      return Array.from({ length: count }, (_, point) => mesh.getVertexPosition(point, new Vector3()).y).reduce(
        (sum, height) => sum + height / count,
        0,
      );
    };
    const fell = middle();
    pushFor(0.5, GUST);
    const lifted = middle() - fell;

    const after = Array.from({ length: 12 }, () => {
      pushFor(0.1, STILL);
      return (middle() - fell) / lifted;
    });

    expect(lifted).toBeGreaterThan(0.002);
    expect(Math.min(...after)).toBeGreaterThan(-0.08);
    expect(after[5]).toBeLessThan(0.2);
  });

  it.each(['Top', 'Trousers'] as const)('lies on him and does not sink into him, even in a storm: %s', (part) => {
    const { pushFor, sunk } = wear(part);

    pushFor(1, { weight: [0, 14, 0], wind: [3, 2, -3], spin: [0, 2, 0] });

    const all = sunk();
    const deep = all.filter((far) => far > 0.05);
    expect(deep.length / all.length).toBeLessThan(0.02);
    expect(most(all)).toBeLessThan(0.2);
  });
});
