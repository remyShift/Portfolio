import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import type { Object3D } from 'three';
import { freeObject } from '@/scene/freeObject';
import { createRack } from '../rack';
import { fetchOutfit } from './fetchOutfit';
import type { Room } from './room';
import { sendPictures } from './sendPictures';

/** The outfits of the avatar, which come and go with the visit. */
export function useOutfits(room: Room) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const rack = useMemo(
    () =>
      createRack<Object3D>({
        fetchOutfit,
        hangUp: (stop, outfit) => {
          sendPictures(outfit, gl);
          const putAway = room.hangUp(stop, outfit);
          invalidate();
          return putAway;
        },
        free: freeObject,
        isWorn: room.isWorn,
      }),
    [room, gl, invalidate],
  );
  useEffect(() => () => rack.dispose(), [rack]);
  return rack;
}
