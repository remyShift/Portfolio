import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useModel } from '@/scene/useModel';
import type { Room } from './room';
import { sendPictures } from './sendPictures';

/** Made in Blender by `models/avatar/volvic/build.py`. */
const VOLVIC = '/models/volvic-afloat.glb';

/** Brings Volvic in, after the avatar: nothing waits for him. */
export function useVolvicAfloat(room: Room) {
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const volvic = useModel(VOLVIC, reportMissingVolvic);

  useEffect(() => {
    if (!volvic) return;
    sendPictures(volvic, gl);
    const sendAway = room.welcomeVolvic(volvic);
    invalidate();
    return sendAway;
  }, [room, volvic, gl, invalidate]);
}

// Why it does not give up on the scene: without him, the page still says all it has to say.
function reportMissingVolvic(reason: unknown) {
  console.error(reason);
}
