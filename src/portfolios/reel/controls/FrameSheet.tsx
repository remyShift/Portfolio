import { useId, useRef } from 'react';
import { useModal } from '@/scene/useModal';
import { useObservable } from '@/scene/useObservable';
import type { FrameWords, ReelWords } from '../reelWords';
import type { Tour } from '../tour';
import { BUTTON } from './styles';

interface FrameSheetProps {
  tour: Tour;
  reel: ReelWords;
  onClosed: () => void;
}

/** The story of a frame, over the whole screen and in its colours. */
export default function FrameSheet({ tour, reel, onClosed }: FrameSheetProps) {
  const opened = useObservable(tour.opened);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const titleRef = useModal(sheetRef, { isOpen: opened !== null });
  const titleId = useId();
  const frame = reel.frames.find(({ id }) => id === opened);

  return (
    <dialog
      ref={sheetRef}
      aria-labelledby={titleId}
      className="bg-ground text-ink motion-safe:animate-appear m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain"
      onClose={() => {
        tour.close();
        onClosed();
      }}
    >
      {frame && (
        <div className="mx-auto grid min-h-full max-w-5xl content-center justify-items-start gap-6 px-5 py-16 sm:px-12">
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-[clamp(2.25rem,8vw,6.5rem)] leading-[0.92] text-balance outline-none"
          >
            {frame.title}
          </h2>
          <Story frame={frame} />
          <button type="button" className={BUTTON} onClick={tour.close}>
            {reel.controls.close}
          </button>
        </div>
      )}
    </dialog>
  );
}

function Story({ frame }: { frame: FrameWords }) {
  const { dates, stacks, story, link } = frame;
  return (
    <>
      <p className="font-bold">{[dates, stacks].filter(Boolean).join(' · ')}</p>
      <p className="max-w-[60ch] text-[1.0625rem] leading-relaxed whitespace-pre-line sm:text-xl">{story}</p>
      {link && (
        <a
          href={link.url}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 items-center text-lg font-bold underline underline-offset-4"
        >
          {link.label}
        </a>
      )}
    </>
  );
}
