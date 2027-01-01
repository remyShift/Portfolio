'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { extend, useFrame, useThree } from '@react-three/fiber';
import { Mesh, PlaneGeometry } from 'three';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useReflections } from '@/scene/useReflections';
import type { Look } from '../looks';
import type { Visit } from '../visit';
import InflatedLine from './InflatedLine';
import { createRoom, createSun } from './studio';
import { scrolledOnWall, WALL_DEPTH } from './wall';
import { createWaves } from './waves';

extend({ Mesh, PlaneGeometry });

const SCENE_OPTIONS = {
  // Why this far with a narrow view: seen from close, the word would bend towards the edges of the screen.
  camera: { fov: 24, near: 0.1, far: 60, position: [0, 0, 15] as [number, number, number] },
  scene: { environmentIntensity: 0.92 },
  // Why: the softer ones of PCF turn the whole floor black in the Safari of an iPhone (ADR 0011).
  shadows: 'variance' as const,
};

interface HelloSceneProps {
  visit: Visit;
  look: Look;
  onFailure: (reason: unknown) => void;
}

export default function HelloScene({ visit, look, onFailure }: HelloSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Studio room={look.room} shadow={look.shadow} />
      <Wall look={look.wall} />
      <InflatedLine visit={visit} look={look} />
      <Arrival />
    </SceneCanvas>
  );
}

function Arrival() {
  useSceneArrival();
  return null;
}

function Studio({ room, shadow }: Pick<Look, 'room' | 'shadow'>) {
  const reflections = useReflections(useCallback(() => createRoom(room), [room]));
  const sun = useMemo(() => createSun(), []);
  useEffect(() => () => sun.dispose(), [sun]);
  return (
    <>
      <primitive object={sun} shadow-intensity={shadow} />
      {reflections && <primitive object={reflections} attach="environment" />}
    </>
  );
}

// Past each edge of the screen: a shadow gets lighter where the wall ends.
const MARGIN = 3;

/** The waves behind the line, which go up with the page. */
function Wall({ look }: { look: Look['wall'] }) {
  const waves = useMemo(() => createWaves(), []);
  useEffect(() => () => waves.material.dispose(), [waves]);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    waves.paint(look);
    invalidate();
  }, [waves, look, invalidate]);
  const { width, height } = useThree(({ viewport, camera }) => viewport.getCurrentViewport(camera, [0, 0, WALL_DEPTH]));
  useFrame((state) => waves.scrollTo(scrolledOnWall(state)));

  return (
    <mesh material={waves.material} position-z={WALL_DEPTH} receiveShadow>
      <planeGeometry args={[width + MARGIN, height + MARGIN]} />
    </mesh>
  );
}
