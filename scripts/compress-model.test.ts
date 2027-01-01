import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BufferGeometry, Mesh } from 'three';
import { createModelLoader } from '@/scene/modelLoader';
import { useModel } from '@/scene/useModel';
import { compressed, glb } from './compress-model.mjs';

afterEach(() => vi.unstubAllGlobals());

describe('compressing a model', () => {
  it('gives back the same triangles, to the last digit', async () => {
    const model = wavingSheet();

    const read = await trianglesOf(await compressed(model));

    expect(read).toEqual(await trianglesOf(model));
  });

  it('gives a model that the scenes of the site can read', async () => {
    const model = Uint8Array.from(await compressed(wavingSheet()));
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(model)));
    const fail = vi.fn();

    const { result } = renderHook(() => useModel('http://localhost/models/sheet.glb', fail));

    await waitFor(() => expect(result.current?.children).toHaveLength(3));
    expect(fail).not.toHaveBeenCalled();
  });

  it('leaves less to send', async () => {
    const model = wavingSheet();

    expect((await compressed(model)).length).toBeLessThan(model.length * 0.75);
  });

  it('leaves the pictures of the model as they are', async () => {
    const model = await compressed(wavingSheet());

    expect(model.includes(PICTURE)).toBe(true);
  });

  it('keeps a shape that two pieces share', async () => {
    const model = wavingSheet();

    const [first, second] = await shapesOf(await compressed(model));

    expect(second).toBe(first);
  });

  it('moves the points of a shape that changes along with it', async () => {
    const [shape] = await shapesOf(await compressed(wavingSheet()));

    const turnedOver = shape?.morphAttributes.position?.[0];

    expect(turnedOver?.array).toEqual(shape?.getAttribute('position').array.map((place) => -place));
  });

  it('refuses a model that is compressed already, which it would break', async () => {
    const model = await compressed(wavingSheet());

    await expect(compressed(model)).rejects.toThrow('compressed already');
  });
});

const SIDE = 24;
const PICTURE = Buffer.from('the pixels of a picture.');

/** A sheet of paper that waves, its twin and its reflection, which has the same triangles on its own points, as `models/lighter.py` writes a model: one view for each list of numbers. */
function wavingSheet(): Buffer {
  const places = Array.from({ length: SIDE * SIDE }, (_, point) => {
    const [x, y] = [point % SIDE, Math.floor(point / SIDE)];
    return [x / 7, y / 3, Math.sin(x * y)];
  });
  const corners = Array.from({ length: (SIDE - 1) * (SIDE - 1) }, (_, square) => {
    const first = square + Math.floor(square / (SIDE - 1));
    return [first, first + 1, first + SIDE, first + 1, first + SIDE + 1, first + SIDE];
  });
  const [position, index] = [new Float32Array(places.flat()), new Uint16Array(corners.flat())];
  const turnedOver = position.map((place) => -place);
  const shape = [position, index, turnedOver].map(({ buffer }) => Buffer.from(buffer));
  const binary = Buffer.concat([...shape, PICTURE]);
  const document = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0, 1, 2] }],
    nodes: [{ mesh: 0 }, { mesh: 1 }, { mesh: 2 }],
    meshes: [
      { name: 'sheet', primitives: [{ attributes: { POSITION: 0 }, targets: [{ POSITION: 2 }], indices: 1 }] },
      { name: 'twin', primitives: [{ attributes: { POSITION: 0 }, targets: [{ POSITION: 2 }], indices: 1 }] },
      { name: 'reflection', primitives: [{ attributes: { POSITION: 2 }, indices: 1 }] },
    ],
    images: [{ bufferView: 3, mimeType: 'image/webp' }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: places.length, type: 'VEC3', min: [0, 0, -1], max: [2, 4, 1] },
      { bufferView: 1, componentType: 5123, count: index.length, type: 'SCALAR' },
      { bufferView: 2, componentType: 5126, count: places.length, type: 'VEC3' },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: position.byteLength, target: 34962 },
      { buffer: 0, byteOffset: position.byteLength, byteLength: index.byteLength, target: 34963 },
      { buffer: 0, byteOffset: position.byteLength + index.byteLength, byteLength: position.byteLength, target: 34962 },
      { buffer: 0, byteOffset: binary.length - PICTURE.length, byteLength: PICTURE.length },
    ],
    buffers: [{ byteLength: binary.length }],
  };
  return glb(document, binary);
}

async function shapesOf(model: Buffer): Promise<BufferGeometry[]> {
  const { scene } = await createModelLoader().parseAsync(Uint8Array.from(model).buffer, '');
  return scene.children.map((piece) => (piece as Mesh).geometry);
}

/** Each triangle by its three places, in an order that does not depend on the file. */
async function trianglesOf(model: Buffer): Promise<string[][]> {
  return (await shapesOf(model)).map(trianglesOfShape);
}

function trianglesOfShape(shape: BufferGeometry): string[] {
  const [position, index] = [shape.getAttribute('position'), shape.getIndex()];
  const corners = Array.from(index?.array ?? [], (point) =>
    [position.getX(point), position.getY(point), position.getZ(point)].join(' '),
  );
  return Array.from({ length: corners.length / 3 }, (_, triangle) =>
    turned(corners.slice(triangle * 3, triangle * 3 + 3)),
  ).toSorted();
}

/** The same side up, from its first place in the alphabet: a file may start a triangle at any corner. */
function turned(corners: string[]): string {
  const first = corners.indexOf(corners.toSorted()[0] ?? '');
  return [...corners.slice(first), ...corners.slice(0, first)].join(', ');
}
