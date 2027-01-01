import type { RefObject } from 'react';
import { EMAIL_ADDRESS } from '@/content/facts';
import { useObservable } from '@/scene/useObservable';
import type { ReelWords } from '../reelWords';
import { hasAStory } from '../strip';
import type { Tour } from '../tour';
import RewindButton from './RewindButton';
import { BUTTON } from './styles';

interface CaptionProps {
  tour: Tour;
  /** Of the page, which the opening shows. */
  title: string;
  reel: ReelWords;
  /** Gets the focus back when the story is closed. */
  openRef: RefObject<HTMLButtonElement | null>;
}

/** What the frame in view says, beside the film. The words are in the text version for a screen reader. */
export default function Caption({ tour, title, reel, openRef }: CaptionProps) {
  const inView = useObservable(tour.stop);
  const frame = reel.frames.find(({ id }) => id === inView) ?? reel.frames[0];
  return (
    <div data-testid="caption" className="short:gap-3 grid justify-items-start gap-3 sm:gap-4">
      {/* Why a key: the words come into focus again with each frame, like those of a projector. */}
      <div key={frame.id} aria-hidden="true" className="motion-safe:animate-focus grid gap-2 sm:gap-3">
        <p className="font-display short:text-[1.625rem] text-[clamp(1.75rem,4vw,4rem)] leading-[0.95] text-balance">
          {frame.title || title}
        </p>
        <p className="short:text-[0.9375rem] max-w-[34ch] text-[0.9375rem] leading-snug font-medium sm:text-lg">
          {frame.text}
        </p>
        {frame.kind === 'opening' && <p className="text-sm">{reel.volvic}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {/* Why first: it stays under the finger from one frame to the next. */}
        <RewindButton tour={tour} reel={reel} />
        {hasAStory(frame) && (
          <button ref={openRef} type="button" aria-haspopup="dialog" className={BUTTON} onClick={tour.open}>
            {reel.controls.open} <span className="sr-only">({frame.title})</span>
          </button>
        )}
        {frame.kind === 'ending' && (
          <a href={`mailto:${EMAIL_ADDRESS}`} className={BUTTON}>
            {EMAIL_ADDRESS}
          </a>
        )}
      </div>
    </div>
  );
}
