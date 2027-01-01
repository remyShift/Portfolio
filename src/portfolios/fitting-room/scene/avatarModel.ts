import { readFileSync } from 'node:fs';
import { type Object3D, Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** For the tests: a model that the site loads, whose pictures stay out. Nothing in jsdom can read them. */
export async function readModel(address: string): Promise<Object3D> {
  const { buffer } = new Uint8Array(readFileSync(`public${address}`));
  const loader = new GLTFLoader().register(() => ({
    // Why this name: it takes the place of what three.js reads the pictures of the model with.
    name: 'EXT_texture_webp',
    loadTexture: () => Promise.resolve(new Texture()),
  }));
  const { scene } = await loader.parseAsync(buffer, '');
  return scene;
}

export const readAvatarModel = () => readModel('/models/avatar.glb');
