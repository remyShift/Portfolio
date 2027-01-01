import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { MeshoptEncoder } from 'meshoptimizer';

// Compresses the models named on the command line, in place, once `models/lighter.py` has written them (ADR 0021).

const EXTENSION = 'EXT_meshopt_compression';
// A GLB is a header, then its description in JSON, then its numbers, each one after its length and its kind.
const HEADER = 12;
const CHUNK_HEADER = 8;
const ALIGNMENT = 4;
const [GLTF, JSON_CHUNK, BINARY_CHUNK] = ['glTF', 'JSON', 'BIN\0'].map((kind) => Buffer.from(kind).readUInt32LE());
const FORMAT_VERSION = 2;
const NOT_USED = 0xffffffff;
const LISTS = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};
const WIDTHS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/**
 * The same model with its shapes compressed by Meshopt. Nothing is rounded: each triangle comes back as it was. Its
 * points and its triangles only change places, so that those next to each other look alike, which is what compresses.
 * @param {Buffer} model Where each list of numbers has a view of its own, as `models/lighter.py` writes it.
 * @returns {Promise<Buffer>}
 */
export async function compressed(model) {
  await MeshoptEncoder.ready;
  const { document, binary } = read(model);
  if (document.extensionsUsed?.includes(EXTENSION)) throw new Error('This model is compressed already.');
  const { accessors, packed } = packShapes(document, binary);
  const views = document.bufferViews.map((view, index) => packed.get(index) ?? { view, bytes: bytesOf(view, binary) });
  return write({ ...document, accessors }, views);
}

/** The views of the shapes, once compressed, and how many points each list still holds. */
function packShapes({ meshes, accessors, bufferViews }, binary) {
  const counts = new Map();
  const packed = new Map();
  // Two shapes can share their triangles and not their points: a shoe and its reflection.
  const shapes = Map.groupBy(
    meshes.flatMap(({ primitives }) => primitives),
    ({ indices }) => indices,
  );
  for (const [indices, pieces] of shapes) {
    const { bufferView, ...corners } = accessors[indices];
    const view = bufferViews[bufferView];
    const { places, pointsLeft, ...triangles } = reordered(bytesOf(view, binary), corners);
    packed.set(bufferView, pack(view, triangles));

    for (const index of new Set(pieces.flatMap(listsOfPoints))) {
      const points = accessors[index];
      const pointsView = bufferViews[points.bufferView];
      const stride = strideOf(pointsView, points);
      const bytes = moved(bytesOf(pointsView, binary), { places, pointsLeft, stride });
      packed.set(points.bufferView, pack(pointsView, { bytes, stride, mode: 'ATTRIBUTES' }));
      counts.set(index, pointsLeft);
    }
  }
  return { packed, accessors: accessors.map((list, index) => ({ ...list, count: counts.get(index) ?? list.count })) };
}

const listsOfPoints = ({ attributes, targets = [] }) => [attributes, ...targets].flatMap(Object.values);

/** The triangles in an order that compresses well, and the place that it gives to each point. */
function reordered(bytes, { componentType, count }) {
  const List = LISTS[componentType];
  const corners = Uint32Array.from(new List(Uint8Array.from(bytes).buffer, 0, count));
  const [places, pointsLeft] = MeshoptEncoder.reorderMesh(corners, true, true);
  const stored = new Uint8Array(List.from(corners).buffer);
  return { places, pointsLeft, bytes: stored, stride: List.BYTES_PER_ELEMENT, mode: 'TRIANGLES' };
}

function strideOf({ byteStride }, { componentType, type }) {
  return byteStride ?? LISTS[componentType].BYTES_PER_ELEMENT * WIDTHS[type];
}

/** Each point at its new place. Those that no triangle uses are left out. */
function moved(bytes, { places, pointsLeft, stride }) {
  const sorted = new Uint8Array(pointsLeft * stride);
  places.forEach((place, point) => {
    if (place !== NOT_USED) sorted.set(bytes.subarray(point * stride, (point + 1) * stride), place * stride);
  });
  return sorted;
}

function pack(view, { bytes, stride, mode }) {
  const count = bytes.length / stride;
  const block = MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode);
  return { view: { ...view, byteLength: bytes.length }, bytes: block, decoding: { byteStride: stride, count, mode } };
}

function bytesOf({ byteOffset = 0, byteLength }, binary) {
  return binary.subarray(byteOffset, byteOffset + byteLength);
}

/** @param {Buffer} model */
function read(model) {
  const length = model.readUInt32LE(HEADER);
  const start = HEADER + CHUNK_HEADER;
  return {
    document: JSON.parse(model.toString('utf8', start, start + length)),
    binary: model.subarray(start + length + CHUNK_HEADER),
  };
}

function write(document, views) {
  const sent = [];
  let [sentLength, decodedLength] = [0, 0];
  const bufferViews = views.map(({ view, bytes, decoding }) => {
    const place = { buffer: 0, byteOffset: sentLength, byteLength: bytes.length };
    sent.push(aligned(bytes));
    sentLength += toAlignment(bytes.length);
    if (!decoding) return { ...view, ...place };
    const byteOffset = decodedLength;
    decodedLength += toAlignment(view.byteLength);
    return { ...view, buffer: 1, byteOffset, extensions: { [EXTENSION]: { ...place, ...decoding } } };
  });
  const buffers = [
    { byteLength: sentLength },
    // Why: the format wants a buffer for what is decoded, which no file holds.
    { byteLength: decodedLength, extensions: { [EXTENSION]: { fallback: true } } },
  ];
  const [extensionsUsed, extensionsRequired] = [document.extensionsUsed, document.extensionsRequired].map(
    (extensions = []) => [...extensions, EXTENSION],
  );
  return glb({ ...document, bufferViews, buffers, extensionsUsed, extensionsRequired }, Buffer.concat(sent));
}

/**
 * A model in one file, from its description and its numbers.
 * @param {object} document
 * @param {Buffer} binary
 * @returns {Buffer}
 */
export function glb(document, binary) {
  const json = aligned(Buffer.from(JSON.stringify(document)), ' ');
  const chunks = [words(json.length, JSON_CHUNK), json, words(binary.length, BINARY_CHUNK), binary];
  const length = chunks.reduce((total, chunk) => total + chunk.length, HEADER);
  return Buffer.concat([words(GLTF, FORMAT_VERSION, length), ...chunks]);
}

const words = (...numbers) => Buffer.from(Uint32Array.from(numbers).buffer);
const toAlignment = (length) => Math.ceil(length / ALIGNMENT) * ALIGNMENT;
const aligned = (bytes, filler = '\0') =>
  Buffer.concat([bytes, Buffer.alloc(toAlignment(bytes.length) - bytes.length, filler)]);

const [, script, ...paths] = process.argv;
if (script && import.meta.url === pathToFileURL(script).href) {
  for (const path of paths) writeFileSync(path, await compressed(readFileSync(path)));
}
