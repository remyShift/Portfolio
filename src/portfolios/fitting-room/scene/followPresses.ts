import { Mesh, type Object3D } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { followTaps, hitUnder, type Seen } from '@/scene/pointing';
import type { Tour } from '../tour';

interface Pressed extends Seen {
  /** In the order of the visit. */
  pictures: Object3D[];
  /** Hides the pictures behind it. */
  avatar: Object3D;
  tour: Pick<Tour, 'goTo' | 'stop'>;
  signal: AbortSignal;
}

/** A tap on the picture of a project goes to it. The keyboard has the links of the words for that. */
export function followPresses({ canvas, camera, pictures, avatar, tour, signal }: Pressed) {
  const { style } = canvas;
  const tap = followTaps(canvas, signal);
  const projectAt = (event: MouseEvent) => {
    const shown = pictures.filter(({ visible }) => visible);
    const firstUnder = (hits: Object3D[]) => hits[hitUnder(event, { canvas, camera, hits }) ?? -1];
    // Why the pictures alone first: the skin and the clothes bend, and are slow to look through at each move.
    const hit = firstUnder(shown) && firstUnder([...shown, ...meshesShownOf(avatar)]);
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

/** A ray also meets what is hidden, as the clothes of the other stops are. */
function meshesShownOf(avatar: Object3D): Object3D[] {
  const shown: Object3D[] = [];
  avatar.traverseVisible((part) => {
    if (part instanceof Mesh) shown.push(part);
  });
  return shown;
}
