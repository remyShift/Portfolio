'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Group } from 'three';
import { layAsleep } from './layAsleep';
import { useModel } from './useModel';

/** Made in Blender by `models/volvic/build.py` (ADR 0012). */
const VOLVIC = '/models/volvic.glb';

/** Lays Volvic, the cat of Rémy, asleep on his bed, once his model is there. His length is in the units of the scene. */
export function useVolvic(bed: Group, length: number) {
  const invalidate = useThree((state) => state.invalidate);
  const volvic = useModel(VOLVIC, reportMissingVolvic);

  useEffect(() => {
    if (!volvic) return;
    layAsleep(volvic, { bed, length });
    invalidate();
    return () => {
      bed.remove(volvic);
    };
  }, [bed, length, volvic, invalidate]);
}

// Why it does not give up on the scene: without him, the page still says all it has to say.
function reportMissingVolvic(reason: unknown) {
  console.error(reason);
}
