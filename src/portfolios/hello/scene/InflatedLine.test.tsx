import { create } from '@react-three/test-renderer';
import { fireEvent } from '@testing-library/react';
import type { InstancedMesh, Material, Mesh } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { LOOKS } from '../looks';
import { createVisit } from '../visit';
import InflatedLine from './InflatedLine';

const IMAGES_IN_A_SECOND = 60;

type Drawing = Awaited<ReturnType<typeof create>>;

function meshOf(drawn: Drawing, name: string): Mesh {
  return drawn.scene.find(({ instance }) => instance.name === name).instance as Mesh;
}

/** Once its word is written, and before it is erased. */
async function drawWord(visit = createVisit('fr')) {
  const drawn = await create(<InflatedLine visit={visit} look={LOOKS.silver} />);
  await drawn.advanceFrames(2.3 * IMAGES_IN_A_SECOND, 1 / IMAGES_IN_A_SECOND);
  const { position } = meshOf(drawn, 'skin').geometry.attributes;
  return { drawn, places: () => [...position!.array] };
}

function furthestMove(before: number[], after: number[]): number {
  return Math.max(...after.map((place, index) => Math.abs(place - before[index]!)));
}

function pointAtTheMiddleOfTheWord() {
  const { innerWidth, innerHeight } = window;
  fireEvent.pointerMove(window, { clientX: innerWidth / 2, clientY: innerHeight * 0.38, pointerType: 'mouse' });
}

describe('the inflated line', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes its word as the images go by, then erases it', async () => {
    const drawn = await create(<InflatedLine visit={createVisit('fr')} look={LOOKS.silver} />);
    const letGo = (seconds: number) =>
      drawn.advanceFrames(Math.round(seconds * IMAGES_IN_A_SECOND), 1 / IMAGES_IN_A_SECOND);
    const ends = meshOf(drawn, 'ends') as InstancedMesh;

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

  it('gives way under the mouse', async () => {
    const { drawn, places } = await drawWord();
    const before = places();

    pointAtTheMiddleOfTheWord();
    await drawn.advanceFrames(IMAGES_IN_A_SECOND / 3, 1 / IMAGES_IN_A_SECOND);

    expect(furthestMove(before, places())).toBeGreaterThan(0.1);
  });

  it('stays still under the mouse of who prefers less motion', async () => {
    const visit = createVisit('fr');
    visit.preferLessMotion(true);
    const { drawn, places } = await drawWord(visit);
    const before = places();

    pointAtTheMiddleOfTheWord();
    await drawn.advanceFrames(IMAGES_IN_A_SECOND / 3, 1 / IMAGES_IN_A_SECOND);

    expect(places()).toEqual(before);
  });

  it('lets the waves show through a bubble, but not the other side of the bubble', async () => {
    const visit = createVisit('fr');
    const drawn = await create(<InflatedLine visit={visit} look={LOOKS.bubble} />);
    const skin = meshOf(drawn, 'skin');
    const [front] = skin.children as [Mesh];

    expect(skin.material).toMatchObject({ transparent: true, opacity: LOOKS.bubble.line.opacity });
    // Drawn first, it only fills the depth, and what is behind it on the line is left out.
    expect(front.geometry).toBe(skin.geometry);
    expect(front.renderOrder).toBeLessThan(skin.renderOrder);
    expect(front.material).toMatchObject({ colorWrite: false, visible: true });

    await drawn.update(<InflatedLine visit={visit} look={LOOKS.silver} />);
    expect(front.material).toMatchObject({ visible: false });
  });

  it('bends the waves behind it when it is glass, and follows them as the page scrolls', async () => {
    const visit = createVisit('fr');
    const drawn = await create(<InflatedLine visit={visit} look={LOOKS.glass} />);
    const { uniforms } = (meshOf(drawn, 'skin').material as Material).userData;
    vi.stubGlobal('scrollY', window.innerHeight);
    await drawn.advanceFrames(1, 1 / IMAGES_IN_A_SECOND);

    expect(uniforms.glass.value).toBe(1);
    expect(uniforms.scrolled.value).toBeGreaterThan(0);

    await drawn.update(<InflatedLine visit={visit} look={LOOKS.silver} />);
    expect(uniforms.glass.value).toBe(0);
  });

  it('puts a ball of the same matter on the stairs, once the line has become them', async () => {
    const visit = createVisit('fr');
    const drawn = await create(<InflatedLine visit={visit} look={LOOKS.silver} />);
    const ball = meshOf(drawn, 'ball');
    await drawn.advanceFrames(1, 1 / IMAGES_IN_A_SECOND);
    expect(ball.scale.x).toBe(0);

    visit.goTo(PROJECTS_FROM_THE_LATEST.length + 1);
    await drawn.advanceFrames(1, 1 / IMAGES_IN_A_SECOND);

    expect(ball.scale.x).toBeGreaterThan(0);
    expect(ball.material).toBe(meshOf(drawn, 'skin').material);
  });

  it('leaves drops of its matter on the waves, which go up with the page', async () => {
    const drawn = await create(<InflatedLine visit={createVisit('fr')} look={LOOKS.silver} />);
    const drops = meshOf(drawn, 'drops') as InstancedMesh;
    await drawn.advanceFrames(1, 1 / IMAGES_IN_A_SECOND);
    const before = [...drops.instanceMatrix.array];

    vi.stubGlobal('scrollY', window.innerHeight / 20);
    await drawn.advanceFrames(1, 1 / IMAGES_IN_A_SECOND);

    expect(drops.count).toBeGreaterThan(5);
    expect(drops.material).toBe(meshOf(drawn, 'skin').material);
    expect([...drops.instanceMatrix.array]).not.toEqual(before);
  });
});
