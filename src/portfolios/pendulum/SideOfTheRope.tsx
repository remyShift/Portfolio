import type { CSSProperties, ReactNode } from 'react';
import type { Side } from './drawSwing';

interface SideOfTheRopeProps {
  side: Side;
  /** What it covers when the page opens. Nothing when the rope hides it. */
  outline: string | undefined;
  /** Its paint and its ink. */
  look: CSSProperties;
  /** The Tab key has reached something on it. */
  onReached?: () => void;
  children: ReactNode;
}

// Why not hidden: a screen reader reads every answer, wherever the rope hangs. Without JavaScript, they follow each other.
const CUT =
  '[clip-path:var(--outline,inset(100%))] absolute inset-0 noscript:relative noscript:min-h-[70svh] noscript:[clip-path:none]';
// Why it scrolls: with very large letters, an answer can be higher than the screen.
const CONTENT =
  'mx-auto grid h-svh content-center-safe overflow-y-auto px-[max(1.25rem,6vw)] pt-18 pb-6 lying:pt-16 lying:pb-3 noscript:h-auto noscript:min-h-[70svh]';

/** A whole screen of paint, of which the page shows what is on its side of the rope. */
export default function SideOfTheRope({ side, outline, look, onReached, children }: SideOfTheRopeProps) {
  return (
    // Why the cast: React does not know the custom properties of CSS.
    <div
      data-side={side}
      className={`painted ${CUT}`}
      style={{ ...look, '--outline': outline } as CSSProperties}
      onFocus={onReached}
    >
      <div className={CONTENT}>{children}</div>
    </div>
  );
}
