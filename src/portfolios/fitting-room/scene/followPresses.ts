import type { Object3D } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { followTaps, hitUnder, type Seen } from '@/scene/pointing';
import type { Tour } from '../tour';

interface Pressed extends Seen {
  /** In the order of the visit. */
  pictures: Object3D[];
  tour: Pick<Tour, 'goTo' | 'stop'>;
  signal: AbortSignal;
}

/** A tap on the picture of a project goes to it. The keyboard has the links of the words for that. */
export function followPresses({ canvas, camera, pictures, tour, signal }: Pressed) {
  const { style } = canvas;
  const tap = followTaps(canvas, signal);
  const projectAt = (event: MouseEvent) => {
    const hits = pictures.filter(({ visible }) => visible);
    const hit = hits[hitUnder(event, { canvas, camera, hits }) ?? -1];
    return hit && PROJECTS_FROM_THE_LATEST[pictures.indexOf(hit)];
  };

  canvas.addEventListener(
    'pointermove',
    (event) => {
      const project = event.pointerType === 'mouse' ? projectAt(event) : undefined;
      style.cursor = project && project !== tour.stop.get() ? 'pointer' : '';
    },
    { signal },
  );
  canvas.addEventListener(
    'click',
    (event) => {
      const project = tap.isTap(event) ? projectAt(event) : undefined;
      if (project) tour.goTo(project);
    },
    { signal },
  );
}
