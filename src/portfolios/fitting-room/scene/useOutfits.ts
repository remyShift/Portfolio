import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import type { Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { freeObject } from '@/scene/freeObject';
import { createRack } from '../rack';
import { modelOfOutfit } from '../wardrobe';
import type { Room } from './room';
import { sendPictures } from './sendPictures';

/** The outfits of the avatar, which come and go with the visit. */
export function useOutfits(room: Room) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const rack = useMemo(() => {
    const loader = new GLTFLoader();
    return createRack<Object3D>({
      fetchOutfit: async (stop) => (await loader.loadAsync(modelOfOutfit(stop))).scene,
      hangUp: (stop, outfit) => {
        sendPictures(outfit, gl);
        const putAway = room.hangUp(stop, outfit);
        invalidate();
        return putAway;
      },
      free: freeObject,
      isWorn: room.isWorn,
    });
  }, [room, gl, invalidate]);
  useEffect(() => () => rack.dispose(), [rack]);
  return rack;
}
