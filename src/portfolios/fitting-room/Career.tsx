import { useId, useState } from 'react';
import OutsideLink from './OutsideLink';
import type { Step } from './roomWords';

/** The steps of the career, the latest first. On a phone each one is a line, and tells the rest once it is pressed. */
export default function Career({ steps }: { steps: Step[] }) {
  const [openStep, setOpenStep] = useState<string>();
  return (
    <ol className="stage:gap-4 stage:upright:gap-0 stage:lying:grid-cols-2 stage:lying:gap-x-8 grid gap-8">
      {steps.map((step) => {
        const isOpen = step.id === openStep;
        return (
          <StepOfCareer
            key={step.id}
            step={step}
            isOpen={isOpen}
            onPress={() => setOpenStep(isOpen ? undefined : step.id)}
          />
        );
      })}
    </ol>
  );
}

interface StepOfCareerProps {
  step: Step;
  isOpen: boolean;
  onPress: () => void;
}

function StepOfCareer({ step, isOpen, onPress }: StepOfCareerProps) {
  const { title, dates, text, link } = step;
  const titleId = useId();
  return (
    <li
      data-open={isOpen || undefined}
      className="group stage:gap-0.5 stage:upright:border-t stage:upright:border-ink/15 relative grid content-start gap-1.5"
    >
      <h3 id={titleId} className="stage:text-lg stage:upright:text-base stage:upright:leading-8 text-xl font-bold">
        {title}
      </h3>
      {/* Why over the title instead of around it: everywhere else the title is no button, and the rest always shows. */}
      <button
        type="button"
        aria-labelledby={titleId}
        aria-expanded={isOpen}
        onClick={onPress}
        className="stage:upright:flex focus-visible:outline-scan absolute inset-x-0 top-0 hidden h-8 cursor-pointer items-center justify-end focus-visible:outline-3"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="size-3 fill-none stroke-current stroke-[1.5] group-data-open:rotate-45 motion-safe:transition-transform"
        >
          <path d="M6 1v10M1 6h10" />
        </svg>
      </button>
      <div className="stage:gap-0.5 stage:upright:not-in-data-open:hidden stage:upright:pb-3 grid gap-1.5">
        <p className="stage:text-sm text-base">{dates}</p>
        <p className="stage:lying:text-[0.9375rem]">{text}</p>
        <OutsideLink link={link} />
      </div>
    </li>
  );
}
