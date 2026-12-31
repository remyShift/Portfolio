import { useId, useRef, useState } from 'react';
import { useModal } from '@/scene/useModal';
import type { Exchange, PendulumWords } from '../pendulumWords';
import { headingOfAnswer, type Question, stopOfAnswer } from '../questions';
import { LABEL } from '../styles';
import type { Wishes } from '../wishes';

interface QuestionMenuProps {
  words: PendulumWords;
  swing: Pick<Wishes, 'goTo'>;
}

const SHEET =
  'painted bg-question text-question-ink fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto p-0';
const INSIDE = 'mx-auto grid min-h-full max-w-[68rem] content-center-safe gap-[2.5svh] px-[max(1.25rem,6vw)] py-18';
const QUESTION =
  'font-display min-h-12 py-1 text-left text-[clamp(1.05rem,min(4.6vw,4.4svh),2.5rem)] leading-tight font-extrabold tracking-tight underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2';

/** Every question at once, each one leading to its answer. */
export default function QuestionMenu({ words, swing }: QuestionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={`${LABEL} noscript:hidden`}
        onClick={() => setIsOpen(true)}
      >
        {words.controls.open}
      </button>
      <QuestionSheet words={words} swing={swing} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

interface QuestionSheetProps extends QuestionMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

function QuestionSheet({ words: { controls, exchanges }, swing, isOpen, onClose }: QuestionSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useModal(dialogRef, { isOpen });
  const titleId = useId();
  const chosenRef = useRef<Question>(null);
  const leave = () => {
    onClose();
    // Why only now: as it closes, the browser gives the focus back to the button that opened it.
    if (chosenRef.current) focusAnswer(chosenRef.current);
    chosenRef.current = null;
  };
  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} className={SHEET} onClose={leave}>
      <div className={INSIDE}>
        <h2 ref={titleRef} id={titleId} tabIndex={-1} className="text-lg font-bold outline-none">
          {controls.title}
        </h2>
        <QuestionList
          exchanges={exchanges}
          onChosen={(question) => {
            chosenRef.current = question;
            onClose();
            swing.goTo(stopOfAnswer(question));
          }}
        />
        <button type="button" className={`${LABEL} justify-self-start`} onClick={onClose}>
          {controls.close}
        </button>
      </div>
    </dialog>
  );
}

function focusAnswer(question: Question): void {
  // The rope brings it on screen, not the browser.
  document.getElementById(headingOfAnswer(question))?.focus({ preventScroll: true });
}

interface QuestionListProps {
  exchanges: Exchange[];
  onChosen: (question: Question) => void;
}

function QuestionList({ exchanges, onChosen }: QuestionListProps) {
  return (
    <ul className="grid gap-[1svh]">
      {exchanges.map(({ id, question }) => (
        <li key={id}>
          <button type="button" className={QUESTION} onClick={() => onChosen(id)}>
            {question}
          </button>
        </li>
      ))}
    </ul>
  );
}
