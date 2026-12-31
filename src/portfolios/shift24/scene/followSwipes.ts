import { followDrag } from '@/scene/followDrag';
import type { Tour } from '../tour';

// In pixels. Shorter than this, the finger may only have slipped.
const SHORTEST_SWIPE = 40;

/** A finger that goes sideways pulls the next fridge, or the one before. Returns what stops listening. */
export function followSwipes(canvas: HTMLCanvasElement, tour: Tour): () => void {
  let across = 0;
  let hasPulled = false;
  return followDrag(canvas, {
    canDrag: ({ pointerType }) => pointerType !== 'mouse' && tour.isOpen.get(),
    onHold: () => {
      across = 0;
      hasPulled = false;
    },
    onDrag: ({ x }) => {
      across += x;
      if (hasPulled || Math.abs(across) < SHORTEST_SWIPE) return;
      hasPulled = true;
      if (across < 0) tour.goForward();
      else tour.goBack();
    },
    onLetGo: () => undefined,
  });
}
