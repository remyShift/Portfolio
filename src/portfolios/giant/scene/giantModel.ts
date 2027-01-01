import { readFileSync } from 'node:fs';
import { Group, type Object3D } from 'three';
import { createModelLoader } from '@/scene/modelLoader';
import { GIANT_AT_THE_COLLAR, REST_OF_THE_GIANT, VISITORS_OF_THE_GIANT } from '../model';

const HEADER = 20;
const CHUNK_HEADER = 8;

interface Document {
  buffers: object[];
  materials: Record<string, unknown>[];
  images?: unknown;
  textures?: unknown;
}

/** For the tests: all that he wears and the city, in one piece. */
export async function readGiantModel(): Promise<Object3D> {
  const files = await Promise.all([readCollar(), readRest()]);
  return new Group().add(...files.flatMap(({ children }) => children));
}

/** For the tests: what the site loads of him first. */
export const readCollar = () => readModel(GIANT_AT_THE_COLLAR);
/** For the tests: who flies around him. */
export const readVisitors = () => readModel(VISITORS_OF_THE_GIANT);
/** For the tests: what comes last. */
export const readRest = () => readModel(REST_OF_THE_GIANT);

/** Without its images, which only a browser can read. */
async function readModel(address: string): Promise<Object3D> {
  const file = readFileSync(`public${address}`);
  const length = file.readUInt32LE(12);
  const document = JSON.parse(file.toString('utf8', HEADER, HEADER + length)) as Document;
  delete document.images;
  delete document.textures;
  document.materials = document.materials.map(({ name, doubleSided }) => ({ name, doubleSided }));
  const binary = file.subarray(HEADER + length + CHUNK_HEADER);
  const uri = `data:application/octet-stream;base64,${binary.toString('base64')}`;
  // The second buffer stands for what is decoded: no file holds it.
  const whole = { ...document, buffers: [{ byteLength: binary.length, uri }, ...document.buffers.slice(1)] };
  const { scene } = await createModelLoader().parseAsync(JSON.stringify(whole), '');
  return scene;
}
