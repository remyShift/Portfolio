import { type RefObject, useEffect, useRef, useState } from 'react';
import type { Music } from '@/lib/music/music';
import { playMusic } from './playMusic';
import { useHasBeenHeard } from './useHasBeenHeard';

interface SoundInvitationProps {
  music: Music;
  label: string;
}

/** Follows the mouse until the music has been heard once: a click anywhere in the room starts it. */
export default function SoundInvitation({ music, label }: SoundInvitationProps) {
  const isOver = useHasBeenHeard(music);
  return isOver ? null : <FollowingTheMouse label={label} onClick={() => playMusic(music)} />;
}

/** Beside the arrow of the mouse, on the side that has room for it. In pixels. */
const ASIDE = 16;
const WIDEST = 220;

function FollowingTheMouse({ label, onClick }: { label: string; onClick: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isShown = useMouse(ref);
  useEffect(() => {
    if (!isShown) return;
    const listening = new AbortController();
    window.addEventListener(
      'click',
      ({ target }) => {
        // Why again: the keyboard presses a button while the mouse rests somewhere else.
        if (!answersAClick(target)) onClick();
      },
      { signal: listening.signal },
    );
    return () => listening.abort();
  }, [isShown, onClick]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-30 text-[0.6875rem] leading-none font-bold tracking-wide whitespace-nowrap text-white uppercase mix-blend-difference ${isShown ? '' : 'hidden'}`}
    >
      {isShown && label}
    </span>
  );
}

/** Takes the label along with the mouse. Returns whether it is over the room itself. */
function useMouse(ref: RefObject<HTMLElement | null>): boolean {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    window.addEventListener(
      'pointermove',
      ({ pointerType, target, clientX, clientY }) => {
        setIsShown(pointerType === 'mouse' && !answersAClick(target));
        const isNearTheEdge = clientX > window.innerWidth - WIDEST;
        ref.current?.style.setProperty(
          'translate',
          `calc(${clientX + (isNearTheEdge ? -ASIDE : ASIDE)}px - ${isNearTheEdge ? '100%' : '0%'}) ${clientY + ASIDE}px`,
        );
      },
      { signal },
    );
    document.documentElement.addEventListener('pointerleave', () => setIsShown(false), { signal });
    return () => listening.abort();
  }, [ref]);
  return isShown;
}

/** A link, a button, or the picture of a project. */
const answersAClick = (target: EventTarget | null) =>
  target instanceof Element && (target.closest('a, button') !== null || getComputedStyle(target).cursor === 'pointer');
