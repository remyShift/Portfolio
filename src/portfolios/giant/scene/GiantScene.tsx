'use client';

import { useEffect, useState } from 'react';
import { type RootState, useFrame, useThree } from '@react-three/fiber';
import { ACESFilmicToneMapping, type Object3D, PerspectiveCamera } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useModel } from '@/scene/useModel';
import { useReflections } from '@/scene/useReflections';
import type { OnTheGiant } from '../controls/Spot';
import type { GiantWords } from '../giantWords';
import { GIANT_AT_THE_COLLAR, REST_OF_THE_GIANT, VISITORS_OF_THE_GIANT } from '../model';
import type { Tour } from '../tour';
import { FIELD_OF_VIEW } from './framing';
import { createGiant } from './giant';
import { createSunsetRoom } from './lights';
import type { Lettering } from './prints';
import { createRest } from './rest';
import { sendTextures } from './sendTextures';
import { useLettering } from './useLettering';
import { usePrints } from './usePrints';
import { createVisitors } from './visitors';

const SCENE_OPTIONS = {
  camera: { fov: FIELD_OF_VIEW, near: 0.5, far: 80, position: [0, 0, 12] as [number, number, number] },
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
  const collar = useModel(GIANT_AT_THE_COLLAR, onFailure);
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Sunset />
      {collar && <Giant key={collar.uuid} collar={collar} onFailure={onFailure} {...visit} />}
    </SceneCanvas>
  );
}

function Sunset() {
  const reflections = useReflections(createSunsetRoom);
  return reflections && <primitive object={reflections} attach="environment" />;
}

interface GiantProps extends GiantSceneProps {
  collar: Object3D;
}

function Giant({ collar, onFailure, tour, spots, giant: words }: GiantProps) {
  const get = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  // Why once: another language only prints the same tags again.
  const [giant] = useState(() => createGiant({ collar, words }));
  const visitors = useModel(VISITORS_OF_THE_GIANT, onFailure);
  const rest = useModel(REST_OF_THE_GIANT, onFailure);
  const [canPrepareTheRest, setCanPrepareTheRest] = useState(false);
  const lettering = useLettering();
  useEffect(() => () => giant.dispose(), [giant]);
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);
  useEffect(() => {
    // Why: the leather and the sunset were tuned with it. The neutral one of the other scenes greys the light.
    Object.assign(get().gl, { toneMapping: ACESFilmicToneMapping });
  }, [get]);
  useEffect(() => {
    tour.holdAtCollar(true);
  }, [tour]);
  useSceneArrival();

  useFrame(({ camera, size }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    tour.advance(Math.min(elapsed, LONGEST_FRAME));
    giant.show(tour.moment(), { camera, screen: size, lifted: tour.lifted(), lay: spots.lay });
    if (tour.canPrepareTheRest()) setCanPrepareTheRest(true);
    if (tour.isMoving()) invalidate();
  });

  return (
    <>
      <primitive object={giant.root} />
      {visitors && <Visitors key={visitors.uuid} giant={giant} model={visitors} tour={tour} />}
      {canPrepareTheRest && rest && lettering && (
        <Rest key={rest.uuid} giant={giant} model={rest} words={words} lettering={lettering} tour={tour} />
      )}
    </>
  );
}

interface RestProps {
  giant: ReturnType<typeof createGiant>;
  model: Object3D;
  words: GiantWords;
  lettering: Lettering;
  tour: Tour;
}

/** Who flies around him, called in once they can be drawn without holding the page. */
function Visitors({ giant, model, tour }: Pick<RestProps, 'giant' | 'model' | 'tour'>) {
  const get = useThree((state) => state.get);
  const [visitors] = useState(() => createVisitors(model));
  useEffect(() => {
    const visit = new AbortController();
    prepare(visitors.root, { ...get(), signal: visit.signal }, () => {
      giant.welcome(visitors);
      tour.callVisitors();
    });
    return () => {
      visit.abort();
      visitors.dispose();
    };
  }, [get, giant, visitors, tour]);
  return null;
}

/** What the collar does not show, which joins him once it can be drawn without holding the page. */
function Rest({ giant, model, words, lettering, tour }: RestProps) {
  const get = useThree((state) => state.get);
  const [rest] = useState(() => createRest({ model, words }));
  usePrints(rest, { words, lettering });
  useEffect(() => {
    const visit = new AbortController();
    prepare(rest.root, { ...get(), signal: visit.signal }, () => {
      giant.complete(rest);
      tour.holdAtCollar(false);
    });
    return () => {
      visit.abort();
      rest.dispose();
    };
  }, [get, giant, rest, tour]);
  return null;
}

type Prepared = Pick<RootState, 'gl' | 'camera' | 'scene'> & { signal: AbortSignal };

/** Gets a part ready for the graphics card, then lets it join, unless the scene has gone away in the meantime. */
function prepare(part: Object3D, { gl, camera, scene, signal }: Prepared, join: () => void) {
  const joinUnlessGone = () => signal.aborted || join();
  // Why after a failure too: see `startDrawing`.
  Promise.all([gl.compileAsync(part, camera, scene), sendTextures(part, { gl, signal })]).then(
    joinUnlessGone,
    joinUnlessGone,
  );
}
