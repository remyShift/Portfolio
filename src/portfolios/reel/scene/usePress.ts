import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { followTaps, hitUnder } from '@/scene/pointing';
import type { ReelWords } from '../reelWords';
import type { Tour } from '../tour';
import type { createFilm } from './film';

interface Pressed {
  reel: ReelWords;
  film: ReturnType<typeof createFilm>;
}

/** A press on the frame in view opens it. Another one comes in view first. */
export function usePress(tour: Tour, { reel, film }: Pressed) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const tap = followTaps(canvas, signal);
    const press = (event: MouseEvent) => {
      if (!tap.isTap(event)) return;
      const pressed = reel.frames[hitUnder(event, { canvas, camera, hits: film.frames }) ?? -1];
      if (!pressed) return;
      if (pressed.id === tour.stop.get()) tour.open();
      else tour.goTo(pressed.id);
    };
    const showHand = (event: PointerEvent) => {
      const isOnTheFilm = hitUnder(event, { canvas, camera, hits: film.frames }) !== null;
      canvas.classList.toggle('cursor-pointer', isOnTheFilm);
    };
    canvas.addEventListener('click', press, { signal });
    canvas.addEventListener('pointermove', showHand, { signal });
    return () => listening.abort();
  }, [canvas, camera, tour, reel, film]);
}
