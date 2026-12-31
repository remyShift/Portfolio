import { type PointerEvent, useState } from 'react';
import { createHand } from './hand';
import type { Swing } from './swing';

/** The weight of the pendulum, that the visitor catches and throws. The keyboard has nothing to throw. */
export default function Tile({ swing }: { swing: Swing }) {
  const [hand] = useState(() => createHand(swing));
  return (
    <div
      className="tile font-display [pointer-events:var(--catchable)] absolute top-(--reach) left-0 grid size-19 -translate-1/2 cursor-grab touch-none place-items-center rounded-[25%] text-2xl font-extrabold select-none before:absolute before:-inset-5 active:cursor-grabbing md:size-26 md:text-4xl md:before:inset-0"
      onPointerDown={(event) => {
        if (!event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        hand.catchAt(placeOf(event));
      }}
      onPointerMove={(event) => event.isPrimary && hand.moveTo(placeOf(event))}
      onPointerUp={(event) => event.isPrimary && hand.letGo()}
      onPointerCancel={(event) => event.isPrimary && hand.letGo()}
    >
      R
    </div>
  );
}

const HALF = 0.5;

/** The rope hangs from the middle of the top of the screen. */
function placeOf({ clientX, clientY }: PointerEvent) {
  return { x: clientX - window.innerWidth * HALF, y: clientY };
}
