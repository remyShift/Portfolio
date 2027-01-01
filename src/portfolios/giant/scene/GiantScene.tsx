'use client';

import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ACESFilmicToneMapping, type Object3D, PerspectiveCamera } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useModel } from '@/scene/useModel';
import { useReflections } from '@/scene/useReflections';
import type { OnTheGiant } from '../controls/Spot';
import type { GiantWords } from '../giantWords';
import { GIANT_MODEL } from '../model';
import { createGiant } from './giant';
import { createSunsetRoom } from './lights';
import type { Lettering } from './prints';
import { useLettering } from './useLettering';
import { usePrints } from './usePrints';

const SCENE_OPTIONS = {
  camera: { fov: 26, near: 0.5, far: 80, position: [0, 0, 12] as [number, number, number] },
  scene: { environmentIntensity: 0.75 },
  // Why: the softer ones of PCF turn everything black in the Safari of an iPhone (ADR 0011).
  shadows: 'variance' as const,
};
// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

interface GiantSceneProps extends OnTheGiant {
  giant: GiantWords;
  onFailure: (reason: unknown) => void;
}

/** The giant, whose jacket opens and whose clothes go by as the page scrolls. */
export default function GiantScene({ onFailure, ...visit }: GiantSceneProps) {
  const model = useModel(GIANT_MODEL, onFailure);
  const lettering = useLettering();
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Sunset />
      {model && lettering && <Giant key={model.uuid} model={model} lettering={lettering} {...visit} />}
    </SceneCanvas>
  );
}

function Sunset() {
  const reflections = useReflections(createSunsetRoom);
  return reflections && <primitive object={reflections} attach="environment" />;
}

interface GiantProps extends Omit<GiantSceneProps, 'onFailure'> {
  model: Object3D;
  lettering: Lettering;
}

function Giant({ model, lettering, tour, spots, giant: words }: GiantProps) {
  const get = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  // Why once: another language only prints the same tags again.
  const [giant] = useState(() => createGiant({ model, words }));
  useEffect(() => () => giant.dispose(), [giant]);
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);
  useEffect(() => {
    // Why: the leather and the sunset were tuned with it. The neutral one of the other scenes greys the light.
    Object.assign(get().gl, { toneMapping: ACESFilmicToneMapping });
  }, [get]);
  usePrints(giant, { words, lettering });
  useSceneArrival();

  useFrame(({ camera, size }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    tour.advance(Math.min(elapsed, LONGEST_FRAME));
    giant.show(tour.moment(), { camera, screen: size, lifted: tour.lifted(), lay: spots.lay });
    if (tour.isMoving()) invalidate();
  });

  return <primitive object={giant.root} />;
}
