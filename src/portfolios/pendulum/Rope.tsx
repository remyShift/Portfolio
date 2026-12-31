import { hangAt } from './drawSwing';

/** What cuts the screen, from the middle of its top. `drawSwing` turns it. */
export default function Rope({ angle }: { angle: number }) {
  return (
    <div
      data-rope=""
      aria-hidden="true"
      className="absolute top-0 left-1/2 z-10 size-0 noscript:hidden"
      style={hangAt(angle)}
    >
      {/* The side on the left hangs over the other, and the rope throws its shadow on it. */}
      <div className="absolute -top-10 right-0 h-[250vmax] w-22 bg-linear-to-l from-black/40 via-black/12 via-30% to-transparent" />
      <div className="rope absolute -top-10 -left-0.5 h-[250vmax] w-1" />
    </div>
  );
}
