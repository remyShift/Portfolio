import { readFileSync } from 'node:fs';
import type { Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** For the tests: the model that the site loads. */
export async function readAvatarModel(): Promise<Object3D> {
  const { buffer } = new Uint8Array(readFileSync('public/models/avatar.glb'));
  const { scene } = await new GLTFLoader().parseAsync(buffer, '');
  return scene;
}
