import type { Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { modelAddress } from '@/lib/modelAddress';
import { modelOfOutfit, type StopWithOutfit } from '../wardrobe';

export async function fetchOutfit(stop: StopWithOutfit): Promise<Object3D> {
  const { scene } = await new GLTFLoader().loadAsync(modelAddress(modelOfOutfit(stop)));
  return scene;
}
