'use client';

import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshPhysicalMaterial } from 'three';
import type { Look } from '../looks';
import type { Visit } from '../visit';
import { createTube } from './tube';

// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

/** The line full of air, which draws what the visit asks for. */
export default function InflatedLine({ visit, look }: { visit: Visit; look: Look['line'] }) {
  const invalidate = useThree((state) => state.invalidate);
  const { tube, material } = useTube();
  useEffect(() => visit.onChange(invalidate), [visit, invalidate]);

  // Why the same material: another one would have its shader made again, and the line would freeze for a moment.
  useLayoutEffect(() => {
    material.setValues(look);
    invalidate();
  }, [material, look, invalidate]);

  useFrame(({ viewport }, elapsed) => {
    visit.advance(Math.min(elapsed, LONGEST_FRAME));
    tube.follow(visit.line(viewport));
    if (visit.isWriting()) invalidate();
  });

  return (
    <>
      <primitive object={tube.skin} material={material} />
      <primitive object={tube.balls} material={material} />
    </>
  );
}

function useTube() {
  const drawn = useMemo(() => ({ tube: createTube(), material: new MeshPhysicalMaterial(VINYL) }), []);
  useEffect(
    () => () => {
      drawn.tube.dispose();
      drawn.material.dispose();
    },
    [drawn],
  );
  return drawn;
}

const VINYL = { clearcoat: 1, clearcoatRoughness: 0.04 };
