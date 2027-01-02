import type { Object3D } from 'three';
import { modelAddress } from '@/lib/modelAddress';
import { createModelLoader } from '@/scene/modelLoader';
import { modelOfOutfit, type StopWithOutfit } from '../wardrobe';

export async function fetchOutfit(stop: StopWithOutfit): Promise<Object3D> {
  const { scene } = await createModelLoader().loadAsync(modelAddress(modelOfOutfit(stop)));
  return scene;
}
