import { readFileSync } from 'node:fs';
import type { Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const HEADER = 20;
const CHUNK_HEADER = 8;

interface Document {
  materials: Record<string, unknown>[];
  images?: unknown;
  textures?: unknown;
}

/** For the tests: the model that the site loads, without its images, which only a browser can read. */
export async function readGiantModel(): Promise<Object3D> {
  const file = readFileSync('public/models/giant.glb');
  const length = file.readUInt32LE(12);
  const document = JSON.parse(file.toString('utf8', HEADER, HEADER + length)) as Document;
  delete document.images;
  delete document.textures;
  document.materials = document.materials.map(({ name, doubleSided }) => ({ name, doubleSided }));
  const binary = file.subarray(HEADER + length + CHUNK_HEADER);
  const uri = `data:application/octet-stream;base64,${binary.toString('base64')}`;
  const whole = { ...document, buffers: [{ byteLength: binary.length, uri }] };
  const { scene } = await new GLTFLoader().parseAsync(JSON.stringify(whole), '');
  return scene;
}
