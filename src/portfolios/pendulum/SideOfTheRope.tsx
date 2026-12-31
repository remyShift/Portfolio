import type { CSSProperties, ReactNode } from 'react';
import { type Side, turnedBy } from './drawSwing';
import { isQuestion } from './questions';

interface SideOfTheRopeProps {
  side: Side;
  /** The angle of the rope that cuts it when the page opens. None when the rope hides it. */
  cut: number | undefined;
  /** Its paint and its ink. */
  look: CSSProperties;
  /** The Tab key has reached something on it. */
  onReached?: () => void;
  children: ReactNode;
}

// Why turned boxes, and not a `clip-path`: they move without being painted again, a whole screen for each image. Half of
// the plane turns with the rope, which it hangs from, and what it holds turns back.
// Why not hidden: a screen reader reads every answer, wherever the rope hangs. Without JavaScript, they follow each other.
const HALF =
  'group/side absolute top-[-200vmax] h-[400vmax] w-[200vmax] overflow-clip data-[is-cut=false]:[clip-path:inset(100%)] data-[is-cut=true]:will-change-transform noscript:static noscript:size-auto noscript:transform-none! noscript:[clip-path:none]!';
const UPRIGHT =
  'absolute top-[200vmax] h-[100cqh] w-[100cqw] origin-top group-data-[is-cut=true]/side:will-change-transform noscript:relative noscript:inset-auto noscript:h-auto noscript:min-h-[70svh] noscript:w-auto noscript:transform-none!';
const ON_THE_LEFT = { half: 'right-1/2 origin-right', upright: 'right-[-50cqw]' };
const ON_THE_RIGHT = { half: 'left-1/2 origin-left', upright: 'left-[-50cqw]' };
// Why apart from the words: a word that changes would have the paint done again.
const PAINT = 'painted absolute! inset-0 group-data-[is-cut=true]/side:will-change-transform';
// Why it scrolls: with very large letters, an answer can be higher than the screen.
const CONTENT =
  'relative mx-auto grid h-svh content-center-safe overflow-y-auto px-[max(1.25rem,6vw)] pt-18 pb-6 lying:pt-16 lying:pb-3 noscript:h-auto noscript:min-h-[70svh] group-data-[is-cut=true]/side:will-change-transform';

/** A whole screen of paint, of which the page shows what is on its side of the rope. */
export default function SideOfTheRope({ side, cut, look, onReached, children }: SideOfTheRopeProps) {
  const { half, upright } = side === 'needs' || isQuestion(side) ? ON_THE_RIGHT : ON_THE_LEFT;
  const isCut = cut !== undefined;
  return (
    <div
      data-side={side}
      data-is-cut={isCut}
      className={`${HALF} ${half}`}
      style={isCut ? { transform: turnedBy(cut) } : undefined}
      onFocus={onReached}
    >
      <div
        data-upright=""
        className={`${UPRIGHT} ${upright}`}
        style={{ color: look.color, ...(isCut && { transform: turnedBy(-cut) }) }}
      >
        <div aria-hidden="true" className={PAINT} style={{ background: look.background }} />
        <div className={CONTENT}>{children}</div>
      </div>
    </div>
  );
}
