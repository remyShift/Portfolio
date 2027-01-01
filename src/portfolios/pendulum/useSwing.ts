import { type RefObject, useEffect, useLayoutEffect } from 'react';
import { tellPageDrawn } from '@/scene/pageArrival';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useScrolledTour } from '@/scene/useScrolledTour';
import { drawSwing } from './drawSwing';
import type { Swing } from './swing';

interface SwingingPage {
  /** As high as all the stops. */
  pageRef: RefObject<HTMLElement | null>;
  /** Stays in view while the page goes by. */
  stageRef: RefObject<HTMLElement | null>;
  /** How far the page scrolls, in screens. */
  pageLength: number;
}

const MILLISECONDS = 1000;

/** The page takes the rope along, and the rope moves until it rests. */
export function useSwing(swing: Swing, page: SwingingPage) {
  const { stageRef } = page;
  useMotionPreference(swing);
  useScrolledTour(swing, page);
  // Why: before the first image, or a page that opens further down would show its start for an instant.
  useLayoutEffect(() => followScreen(swing), [swing]);
  useLayoutEffect(() => {
    if (stageRef.current) drawSwing(stageRef.current, swing);
  }, [swing, stageRef]);

  useEffect(() => {
    const stage = stageRef.current;
    return stage ? keepSwinging(swing, stage) : undefined;
  }, [swing, stageRef]);
}

/** Tells the rope the size of the screen, now and each time it changes. Returns what stops it. */
function followScreen(swing: Swing): () => void {
  const tell = () => swing.suit({ width: window.innerWidth, height: window.innerHeight });
  tell();
  window.addEventListener('resize', tell);
  return () => window.removeEventListener('resize', tell);
}

/** Draws image after image while the rope moves, and again when something stirs it. Returns what stops it. */
function keepSwinging(swing: Swing, stage: HTMLElement): () => void {
  let image: number | null = null;
  let drawnAt: number | null = null;

  const draw = (now: number) => {
    swing.advance(drawnAt === null ? 0 : (now - drawnAt) / MILLISECONDS);
    drawSwing(stage, swing);
    tellPageDrawn();
    drawnAt = swing.isAtRest() ? null : now;
    image = swing.isAtRest() ? null : requestAnimationFrame(draw);
  };
  const wake = () => {
    image ??= requestAnimationFrame(draw);
  };

  const stopWaking = swing.onStir(wake);
  wake();
  return () => {
    stopWaking();
    if (image !== null) cancelAnimationFrame(image);
  };
}
