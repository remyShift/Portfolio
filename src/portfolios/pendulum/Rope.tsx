import { useState } from 'react';
import { hangNow } from './drawSwing';
import type { Swing } from './swing';
import Tile from './Tile';

/** What cuts the screen, from the middle of its top, and its tile. `drawSwing` turns them. */
export default function Rope({ swing }: { swing: Swing }) {
  const [opening] = useState(() => hangNow(swing));
  return (
    <div
      data-rope=""
      aria-hidden="true"
      className="reach absolute top-0 left-1/2 z-10 size-0 will-change-transform noscript:hidden"
      style={opening}
    >
      {/* The side on the left hangs over the other, and the rope throws its shadow on it. */}
      <div className="pointer-events-none absolute -top-10 right-0 h-[250vmax] w-22 bg-linear-to-l from-black/40 via-black/12 via-30% to-transparent" />
      <div className="rope absolute -top-10 -left-0.5 h-[calc(var(--reach)+2.5rem)] w-1" />
      <Tile swing={swing} />
    </div>
  );
}
