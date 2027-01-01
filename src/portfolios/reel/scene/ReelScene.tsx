'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { extend, useFrame, useThree } from '@react-three/fiber';
import { DirectionalLight, Group } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { fontReady } from '@/scene/fontReady';
import { freeObject } from '@/scene/freeObject';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useReflections } from '@/scene/useReflections';
import { useVolvic } from '@/scene/useVolvic';
import type { ReelWords } from '../reelWords';
import { runningAfter } from '../running';
import type { Tour } from '../tour';
import { windStrip } from '../winding';
import { createBed } from './bed';
import { createFilm } from './film';
import { loadPicture, printAtOnce } from './pictures';
import { printFrame } from './print';
import { createReel } from './reel';
import { usePress } from './usePress';

extend({ DirectionalLight });

const SCENE_OPTIONS = {
  camera: { fov: 30, near: 0.1, far: 60, position: [0, 0, 12] as [number, number, number] },
  scene: { environmentIntensity: 0.6 },
};
// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// Narrower than this, the screen is a phone held upright, and the words go under the film.
const UPRIGHT = 0.85;
// Less than half the width of the film.
const VOLVIC_LENGTH = 2;

interface ReelSceneProps {
  tour: Tour;
  reel: ReelWords;
  onFailure: (reason: unknown) => void;
}

export default function ReelScene({ onFailure, ...visit }: ReelSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Studio />
      <Reel {...visit} />
    </SceneCanvas>
  );
}

function createStudioRoom() {
  const scene = new RoomEnvironment();
  return { scene, dispose: () => scene.dispose() };
}

function Studio() {
  const reflections = useReflections(createStudioRoom);
  return (
    <>
      {reflections && <primitive object={reflections} attach="environment" />}
      <directionalLight intensity={1.6} position={[-3, 5, 7]} />
    </>
  );
}

type Visit = Omit<ReelSceneProps, 'onFailure'>;

/** Waits for the font: the letters are printed with it. */
function Reel(visit: Visit) {
  const families = useDisplayFont();
  return families && <PrintedReel {...visit} families={families} />;
}

function useDisplayFont(): string | null {
  const [families, setFamilies] = useState<string | null>(null);
  useEffect(() => {
    let isDiscarded = false;
    const listed = getComputedStyle(document.documentElement).getPropertyValue('--font-bowlby-one');
    void fontReady({ families: listed, weight: 400 }).then(() => {
      if (!isDiscarded) setFamilies(listed);
    });
    return () => {
      isDiscarded = true;
    };
  }, []);
  return families;
}

function PrintedReel({ tour, reel, families }: Visit & { families: string }) {
  const objects = useReelObjects({ reel, families });
  useRunning(tour, objects);
  useVolvic(objects.bed.root, VOLVIC_LENGTH);
  usePress(tour, { reel, film: objects.film });
  useSceneArrival();
  return <primitive object={objects.root} />;
}

type ReelObjects = ReturnType<typeof createReelObjects>;

function createReelObjects({ frames }: ReelWords, families: string) {
  const film = createFilm(frames.map((frame) => printFrame(printAtOnce(frame, families))));
  const [lower, upper] = [createReel(frames.length), createReel(frames.length)];
  const bed = createBed();
  const root = new Group();
  root.add(film.root, lower.root, upper.root, bed.root);
  return { root, film, lower, upper, bed, frameCount: frames.length };
}

/** Made again in the other language, whose letters are not the same. */
function useReelObjects({ reel, families }: { reel: ReelWords; families: string }): ReelObjects {
  const invalidate = useThree((state) => state.invalidate);
  const objects = useMemo(() => createReelObjects(reel, families), [reel, families]);

  useEffect(() => {
    let isDiscarded = false;
    reel.frames.forEach(async (frame, index) => {
      // Why no picture is fine: the frame keeps its bare film, and its words are beside it.
      const picture = await loadPicture(frame).catch(() => null);
      if (!picture || isDiscarded) return;
      objects.film.print(index, printFrame(picture));
      invalidate();
    });
    return () => {
      isDiscarded = true;
      freeObject(objects.root);
    };
  }, [objects, reel, invalidate]);

  return objects;
}

/** Follows the page at each image while something moves, and stops drawing once the film rests. */
function useRunning(tour: Tour, objects: ReelObjects) {
  const invalidate = useThree((state) => state.invalidate);
  const runningRef = useRef({ place: tour.place(), speed: 0 });
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);

  useFrame(({ size }, elapsed) => {
    const step = Math.min(elapsed, LONGEST_FRAME);
    tour.advance(step);
    const target = tour.place();
    const running = runningAfter(runningRef.current, step, { target, prefersLessMotion: tour.prefersLessMotion() });
    runningRef.current = running;
    show(objects, running);
    frame(objects.root, size.width / size.height);
    if (running.place !== target || running.speed !== 0 || tour.isRewinding.get()) invalidate();
  });
}

function show(
  { film, lower, upper, bed, frameCount }: ReelObjects,
  { place, speed }: { place: number; speed: number },
) {
  const winding = windStrip(frameCount, place);
  film.wind(winding, speed);
  lower.follow(winding.lower);
  upper.follow(winding.upper);
  bed.follow(winding.upper);
}

/** On the right of the words, or above them on a phone. */
function frame(root: Group, aspect: number) {
  if (aspect < UPRIGHT) {
    root.rotation.set(-0.1, -0.3, -0.1);
    root.position.set(0.05, 0.62, 0);
    // Why a limit: a short screen has less room between the date and the words.
    root.scale.setScalar(Math.min(aspect * 0.88, 0.45));
    return;
  }
  root.rotation.set(-0.1, -0.5, -0.13);
  root.position.set(aspect * 1.2, 0.05, 0);
  root.scale.setScalar(Math.min(0.78, aspect * 0.46));
}
