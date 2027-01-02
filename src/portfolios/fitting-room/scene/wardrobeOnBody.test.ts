import { Group, type Material, Mesh, type MeshStandardMaterial, type Object3D, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { STILL as NO_PUSH } from '../cloth/cloth';
import { scanAt } from '../scanner';
import { type Stop, STOPS } from '../stops';
import { modelOfOutfit, STOPS_WITH_OUTFIT, type StopWithOutfit } from '../wardrobe';
import { AT_REST } from '../tour';
import { readAvatarModel, readModel } from './avatarModel';
import { dotsOf } from './shaderOf';
import { createSway, type Pulls } from './sway';
import { createWardrobeOnBody } from './wardrobeOnBody';

const HIPS = 0;
const FROM_HEAD_TO_TOE = ['Cap', 'Sneakers', 'Top', 'Trousers'];

let avatar: Object3D;
let outfits: Map<StopWithOutfit, Object3D>;

/** An avatar, what it can be dressed in, and which parts of whose outfit are seen over and under its hips. */
function setUp() {
  const body = new Group();
  const wardrobe = createWardrobeOnBody(body, avatar);
  const putAway = new Map<StopWithOutfit, () => void>();
  const ownerOf = new Map<unknown, Stop>();
  [['name', avatar] as const, ...outfits].forEach(([stop, model]) =>
    model.traverse((node) => node instanceof Mesh && ownerOf.set(node.geometry, stop)),
  );
  const seenAt = (height: number) => {
    const seen: { stop: Stop | undefined; part: string }[] = [];
    body.traverseVisible((node) => {
      if (node instanceof Mesh && isSeenAt(node.material as Material, height))
        seen.push({ stop: ownerOf.get(node.geometry), part: partOf(node) });
    });
    return seen;
  };
  const stuffOf = (part: string) => {
    let found: MeshStandardMaterial | undefined;
    body.traverseVisible((node) => {
      if (node instanceof Mesh && partOf(node) === part) found = node.material as MeshStandardMaterial;
    });
    return found;
  };
  const wornAt = (height: number) => [...new Set(seenAt(height).map(({ stop }) => stop))];
  return {
    bring: (...stops: StopWithOutfit[]) =>
      stops.forEach((stop) => putAway.set(stop, wardrobe.hangUp(stop, outfits.get(stop) as Object3D))),
    putAway: (stop: StopWithOutfit) => putAway.get(stop)?.(),
    wearAt: (stop: Stop, way = 0) => wardrobe.wear(scanAt(STOPS.indexOf(stop) + way), HIPS),
    parts: () => [...new Set(seenAt(HIPS + 1).map(({ part }) => part))].toSorted(),
    stuffOf,
    relief: (part: string) => stuffOf(part)?.normalMap?.source,
    over: () => wornAt(HIPS + 1),
    under: () => wornAt(HIPS - 1),
  };
}

const partOf = ({ name }: Mesh) => name.split('_')[0] ?? '';

const isSeenAt = ({ clippingPlanes }: Material, height: number) =>
  (clippingPlanes ?? []).every((plane) => plane.distanceToPoint(new Vector3(0, height, 0)) > 0);

/** How far forwards the top reaches around a height of the avatar, in its pose. */
function reachOfTop(stop: StopWithOutfit, height: number) {
  const body = new Group();
  const wardrobe = createWardrobeOnBody(body, avatar);
  wardrobe.hangUp(stop, outfits.get(stop) as Object3D);
  wardrobe.wear(scanAt(STOPS.indexOf(stop)), HIPS);
  let reach = -Infinity;
  body.traverseVisible((node) => {
    if (!(node instanceof Mesh) || partOf(node) !== 'Top') return;
    const { count } = node.geometry.getAttribute('position');
    for (let index = 0; index < count; index += 1) {
      const point = node.getVertexPosition(index, new Vector3());
      if (Math.abs(point.y - height) < 0.05 && Math.abs(point.x) < 0.3) reach = Math.max(reach, point.z);
    }
  });
  return reach;
}

const UP = { left: 0, up: 1, front: 0 };
const ASIDE = { left: 1, up: 0, front: 0 };
const STILL = { left: 0, up: 0, front: 0 };

/** How far the points of a garment go, the furthest ones first, when the clothes are pulled. */
function movesOf(part: string, stop: StopWithOutfit, pulls: Pulls) {
  const body = new Group();
  const wardrobe = createWardrobeOnBody(body, avatar);
  wardrobe.hangUp(stop, outfits.get(stop) as Object3D);
  wardrobe.wear(scanAt(STOPS.indexOf(stop)), HIPS);
  const moves: { from: Vector3; far: number }[] = [];
  body.traverseVisible((node) => {
    if (!(node instanceof Mesh) || partOf(node) !== part) return;
    wardrobe.pull({ top: STILL, trousers: STILL });
    const places = Array.from({ length: node.geometry.getAttribute('position').count }, (_, index) =>
      node.getVertexPosition(index, new Vector3()),
    );
    wardrobe.pull(pulls);
    places.forEach((from, index) =>
      moves.push({ from, far: node.getVertexPosition(index, new Vector3()).distanceTo(from) }),
    );
  });
  return moves.toSorted((one, other) => other.far - one.far);
}

/** How the clothes are pulled when they are the highest, as the page jumps from its first stop to its last one. */
function hardestFall(): Pulls {
  const sway = createSway();
  const pulls = Array.from({ length: 120 }, (_, image) =>
    sway.pullAt({ ...AT_REST, floating: image / 60, place: Math.max(0, Math.min(image - 30, 60)) / 10 }),
  );
  return pulls.reduce((highest, pull) => (pull.trousers.up > highest.trousers.up ? pull : highest));
}

/** From where to where a part goes, on a side of the avatar. */
function heightsOf(body: Group, part: string, side: number) {
  const heights: number[] = [];
  body.traverseVisible((node) => {
    if (!(node instanceof Mesh) || partOf(node) !== part) return;
    for (let index = 0; index < node.geometry.getAttribute('position').count; index += 1) {
      const { x, y } = node.getVertexPosition(index, new Vector3());
      if (x * side > 0) heights.push(y);
    }
  });
  return { bottom: Math.min(...heights), top: Math.max(...heights) };
}

/** How far the points of a sneaker are from its middle, the furthest ones first, each place once. */
function reachOfSneaker(body: Group, side: number) {
  const points = new Map<string, Vector3>();
  body.traverseVisible((node) => {
    if (!(node instanceof Mesh) || partOf(node) !== 'Sneakers') return;
    for (let index = 0; index < node.geometry.getAttribute('position').count; index += 1) {
      const point = node.getVertexPosition(index, new Vector3());
      if (point.x * side > 0)
        points.set(
          point
            .toArray()
            .map((at) => at.toFixed(2))
            .join(),
          point,
        );
    }
  });
  const all = [...points.values()];
  const middle = all.reduce((sum, point) => sum.add(point), new Vector3()).divideScalar(all.length);
  return all.map((point) => point.distanceTo(middle)).toSorted((one, other) => other - one);
}

describe('the clothes of the avatar', () => {
  beforeAll(async () => {
    avatar = await readAvatarModel();
    outfits = new Map(
      await Promise.all(STOPS_WITH_OUTFIT.map(async (stop) => [stop, await readModel(modelOfOutfit(stop))] as const)),
    );
  });

  it.each(['career', 'contact'] as const)(
    'fall from the chest, without a belly that pushes the top out: %s',
    (stop) => {
      const [chest, waist] = [0.95, 0.2].map((height) => reachOfTop(stop, height));

      expect(chest).toBeGreaterThan(0);
      expect((waist ?? Infinity) - (chest ?? 0)).toBeLessThan(0.15);
    },
  );

  it.each(STOPS_WITH_OUTFIT)('give when they are pulled, at the bottom of the trousers the most: %s', (stop) => {
    const moves = movesOf('Trousers', stop, { top: STILL, trousers: ASIDE });
    const [most] = moves;
    const atTheBelt = moves.filter(({ from }) => from.y > 0.3);

    expect(most?.far).toBeGreaterThan(0.15);
    expect(most?.from.y).toBeLessThan(-1);
    expect(Math.max(...atTheBelt.map(({ far }) => far))).toBeLessThan(0.005);
  });

  it.each(STOPS_WITH_OUTFIT)('do not stretch as rubber when they are lifted: %s', (stop) => {
    const [top] = movesOf('Top', stop, { top: UP, trousers: STILL });
    const [trousers] = movesOf('Trousers', stop, { top: STILL, trousers: UP });

    expect(top?.far).toBeLessThan(0.08);
    expect(trousers?.far).toBeLessThan(0.08);
  });

  it.each(STOPS_WITH_OUTFIT)('have sneakers with nothing that sticks out past their toes: %s', (stop) => {
    const body = new Group();
    const wardrobe = createWardrobeOnBody(body, avatar);
    wardrobe.hangUp(stop, outfits.get(stop) as Object3D);
    wardrobe.wear(scanAt(STOPS.indexOf(stop)), HIPS);

    for (const side of [-1, 1]) {
      const [tip, next] = reachOfSneaker(body, side);
      expect((tip ?? Infinity) - (next ?? 0)).toBeLessThan(0.015);
    }
  });

  it.each(STOPS_WITH_OUTFIT)('never leave a gap over the sneakers, however fast the page goes down: %s', (stop) => {
    const body = new Group();
    const wardrobe = createWardrobeOnBody(body, avatar);
    wardrobe.hangUp(stop, outfits.get(stop) as Object3D);
    wardrobe.wear(scanAt(STOPS.indexOf(stop)), HIPS);

    wardrobe.pull(hardestFall());

    for (const side of [-1, 1]) {
      const [hem, sneaker] = ['Trousers', 'Sneakers'].map((part) => heightsOf(body, part, side));
      expect(hem?.bottom).toBeLessThan((sneaker?.top ?? -Infinity) - 0.12);
    }
  });

  it.each(STOPS_WITH_OUTFIT)('give at the sleeves and at the bottom of the top, and hold at the collar: %s', (stop) => {
    const moves = movesOf('Top', stop, { top: UP, trousers: STILL });
    const onTheSleeves = moves.filter(({ from }) => Math.abs(from.x) > 0.7);

    expect(onTheSleeves[0]?.far).toBeGreaterThan(0.02);
    expect(Math.max(...moves.filter(({ from }) => from.y > 1.5).map(({ far }) => far))).toBeLessThan(0.03);
  });

  it('follow what pushes them as real cloth when they can, and only while they are worn', () => {
    const body = new Group();
    const wardrobe = createWardrobeOnBody(body, avatar);
    wardrobe.hangUp('kasten', outfits.get('kasten') as Object3D);
    const hem = () => heightsOf(body, 'Top', 1).bottom;
    const pushFor = (images: number) => {
      for (let image = 0; image < images; image++) wardrobe.follow({ ...NO_PUSH, weight: [0, 14, 0] }, 1 / 60);
    };
    wardrobe.wear(scanAt(STOPS.indexOf('kasten')), HIPS);
    pushFor(30);
    wardrobe.wear(scanAt(STOPS.indexOf('name')), HIPS);
    const fell = hem();

    pushFor(1);
    const first = hem();
    pushFor(30);

    expect(first - fell).toBeLessThan(0.02);
    expect(hem() - fell).toBeGreaterThan(0.03);
  });

  it.each(STOPS)('are those of the stop, from head to toe: %s', (stop) => {
    const { bring, wearAt, parts, over, under } = setUp();

    bring(...STOPS_WITH_OUTFIT);
    wearAt(stop);

    expect(over()).toEqual([stop]);
    expect(under()).toEqual([stop]);
    expect(parts()).toEqual(FROM_HEAD_TO_TOE);
  });

  it('are the next ones over the line of the scanner, and still the ones before under it', () => {
    const { bring, wearAt, over, under } = setUp();

    bring('kasten', 'e-commerce');
    wearAt('kasten', 0.5);

    expect(over()).toEqual(['e-commerce']);
    expect(under()).toEqual(['kasten']);
  });

  it('leave nothing of the outfit before once the line has gone', () => {
    const { bring, wearAt, over, under } = setUp();

    bring('kasten', 'e-commerce');
    wearAt('kasten', 0.5);
    wearAt('e-commerce');

    expect([...over(), ...under()]).toEqual(['e-commerce', 'e-commerce']);
  });

  it('stay on until the next ones have come', () => {
    const { bring, wearAt, over, under } = setUp();

    bring('kasten');
    wearAt('kasten');
    wearAt('e-commerce');

    expect([...over(), ...under()]).toEqual(['kasten', 'kasten']);
  });

  it('are those that the avatar came in when what it wore is put away', () => {
    const { bring, putAway, wearAt, over } = setUp();

    bring('kasten');
    wearAt('kasten');
    putAway('kasten');
    wearAt('enigma');

    expect(over()).toEqual(['name']);
  });

  it.each(STOPS)('have the folds they fell in, at the stop %s', (stop) => {
    const { bring, wearAt, relief } = setUp();

    bring(...STOPS_WITH_OUTFIT);
    wearAt(stop);

    expect(relief('Top')).toBeTruthy();
    expect(relief('Trousers')).toBeTruthy();
    expect(relief('Top')).not.toBe(relief('Trousers'));
  });

  it.each(['Top', 'Trousers'])('are lit as cloth, without the gloss of plastic: %s', (part) => {
    const { wearAt, stuffOf } = setUp();

    wearAt('name');
    const stuff = stuffOf(part);

    expect(stuff && dotsOf(stuff)).toContain('RE_Direct RE_Direct_Cloth');
  });

  it('let nothing through where they touch him: a leg under the top, a heel under the trousers', () => {
    const { bring, wearAt, stuffOf } = setUp();

    bring(...STOPS_WITH_OUTFIT);
    wearAt('kicksfolio');
    const [top, trousers] = [stuffOf('Top'), stuffOf('Trousers')];

    expect([top, trousers]).toMatchObject([{ polygonOffset: true }, { polygonOffset: true }]);
    expect(trousers?.polygonOffsetUnits).toBeLessThan(0);
    expect(top?.polygonOffsetUnits).toBeLessThan(trousers?.polygonOffsetUnits ?? -Infinity);
  });
});
