import { type MouseEvent, useId, useRef, useState } from 'react';
import { useModal } from '@/scene/useModal';
import type { MenuWords } from '../helloWords';
import { BUTTON, PUFF } from './styles';

/** A section of the page, by its id. */
export interface Place {
  id: string;
  name: string;
}

interface SectionMenuProps {
  words: MenuWords;
  places: readonly Place[];
}

/** Every section at once, for who does not want to scroll through all of them. */
export default function SectionMenu({ words, places }: SectionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={words.open}
        className={`${BUTTON} ${PUFF} w-12 cursor-pointer justify-center px-0! noscript:hidden`}
        onClick={() => setIsOpen(true)}
      >
        <InflatedLines />
      </button>
      <Sheet words={words} places={places} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

interface SheetProps extends SectionMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHEET =
  'bg-card text-ink m-auto max-h-[calc(100svh-1.5rem)] w-[min(26rem,calc(100vw-1.5rem))] overflow-y-auto rounded-[1.75rem] p-5 backdrop:bg-ink/50 sm:p-7';
const PLACE =
  'block py-1.5 text-[clamp(1.5rem,4.6svh,2.25rem)] leading-tight font-bold tracking-tight underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-ink';

function Sheet({ words, places, isOpen, onClose }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useModal(dialogRef, { isOpen });
  const titleId = useId();
  const pickedRef = useRef<string>(null);
  const leave = () => {
    onClose();
    // Why only now: as it closes, the browser gives the focus back to the button that opened it.
    if (pickedRef.current) goTo(pickedRef.current);
    pickedRef.current = null;
  };
  const pick = (event: MouseEvent, id: string) => {
    event.preventDefault();
    pickedRef.current = id;
    onClose();
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} className={SHEET} onClose={leave}>
      <h2 ref={titleRef} id={titleId} tabIndex={-1} className="text-base font-bold outline-none">
        {words.title}
      </h2>
      <ul className="my-3">
        {places.map(({ id, name }) => (
          <li key={id}>
            <a href={`#${id}`} className={PLACE} onClick={(event) => pick(event, id)}>
              {name}
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={`${BUTTON} bg-ink text-card focus-visible:outline-ink cursor-pointer`}
        onClick={onClose}
      >
        {words.close}
      </button>
    </dialog>
  );
}

/** The page scrolls all the way: the line goes through every drawing in between. */
function goTo(id: string) {
  const section = document.getElementById(id);
  const prefersLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ behavior: prefersLessMotion ? 'auto' : 'smooth' });
}

function InflatedLines() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="stroke-ink size-6 fill-none" strokeLinecap="round">
      <path d="M4 5.5q4-2 8 0t8 0M4 12q4-2 8 0t8 0M4 18.5q4-2 8 0t8 0" strokeWidth="3" />
    </svg>
  );
}
