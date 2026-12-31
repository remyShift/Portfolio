import { createObservable, type Observed } from './observable';

const isDrawn = createObservable(false);

/** Whether the page can be seen, its scene included. What hides it while it loads can go. */
export const isPageDrawn: Observed<boolean> = isDrawn;

/** To call as the page draws its first image. A scene of React Three Fiber does it with `useSceneArrival`. */
export function tellPageDrawn() {
  // Why later: what is being drawn is only seen with the next image of the screen.
  if (!isDrawn.get()) requestAnimationFrame(() => isDrawn.set(true));
}
