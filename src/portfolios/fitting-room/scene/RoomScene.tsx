'use client';

import { useEffect, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { type Object3D, PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useModel } from '@/scene/useModel';
import { useReflections } from '@/scene/useReflections';
import type { WordsOnScreen } from '../controls/wordsOnScreen';
import { createSharpness } from '../sharpness';
import type { Tour } from '../tour';
import { createRoom } from './room';
import { useOutfits } from './useOutfits';
import { usePointer } from './usePointer';
import { usePressedPictures } from './usePressedPictures';
import { useVolvicAfloat } from './useVolvicAfloat';

const SCENE_OPTIONS = {
  camera: { fov: 28, near: 1, far: 30, position: [0, 0, 12] as [number, number, number] },
  scene: { environmentIntensity: 0.45 },
  // Why: the softer ones of PCF turn everything black in the Safari of an iPhone (ADR 0011).
  shadows: 'variance' as const,
};
// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

interface RoomSceneProps {
  tour: Tour;
  wordsOnScreen: WordsOnScreen;
  onFailure: (reason: unknown) => void;
}

/** The avatar, which floats in the room and changes its clothes as the page goes by. */
export default function RoomScene({ onFailure, ...visit }: RoomSceneProps) {
  const model = useModel('/models/avatar.glb', onFailure);
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <SoftLight />
      {model && <Avatar model={model} {...visit} />}
    </SceneCanvas>
  );
}

/** From every side, for the folds and the shine of the fabrics. */
function createLightRoom() {
  const scene = new RoomEnvironment();
  return { scene, dispose: () => scene.dispose() };
}

function SoftLight() {
  const reflections = useReflections(createLightRoom);
  return reflections && <primitive object={reflections} attach="environment" />;
}

interface AvatarProps extends Omit<RoomSceneProps, 'onFailure'> {
  model: Object3D;
}

function Avatar({ model, tour, wordsOnScreen }: AvatarProps) {
  const invalidate = useThree((state) => state.invalidate);
  const room = useMemo(() => createRoom({ model, onPicture: invalidate }), [model, invalidate]);
  const get = useThree((state) => state.get);
  useEffect(() => () => room.dispose(), [room]);
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);
  useEffect(() => wordsOnScreen.onChange(invalidate), [wordsOnScreen, invalidate]);
  useEffect(() => {
    // Why: the line of the scanner cuts the clothes, each on its side.
    Object.assign(get().gl, { localClippingEnabled: true });
  }, [get]);
  const outfits = useOutfits(room);
  usePressedPictures(tour, room);
  useVolvicAfloat(room);
  usePointer(tour, room);
  useSceneArrival();

  const [sharpness] = useState(() => createSharpness(window.devicePixelRatio, tour.isMoving));

  useFrame(({ camera, size, viewport, setDpr, gl }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    sharpness.follow(elapsed);
    if (viewport.dpr > sharpness.ratio()) setDpr(sharpness.ratio());
    tour.advance(Math.min(elapsed, LONGEST_FRAME));
    outfits.prepare(tour.moment().place);
    room.trail.cool(elapsed);
    room.show(tour.moment(), { camera, screen: size, sharpness: gl.getPixelRatio(), topOfWords: wordsOnScreen.topOf });
    if (tour.isMoving()) invalidate();
  });

  return <primitive object={room.root} />;
}
