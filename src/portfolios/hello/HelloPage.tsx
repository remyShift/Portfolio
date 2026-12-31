'use client';

import { type ReactNode, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { EMAIL_ADDRESS } from '@/content/facts';
import type { Translated } from '@/language/inEveryLanguage';
import { useLocale, useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useObservable } from '@/scene/useObservable';
import { type Colour, createColourChoice } from './colours';
import ColourPicker from './controls/ColourPicker';
import LanguageLink from './controls/LanguageLink';
import { BUTTON, PUFF } from './controls/styles';
import WheelLink from './controls/WheelLink';
import type { HelloWords, Project, Step } from './helloWords';
import { LOOKS } from './looks';
import { useVisitOnPage } from './useVisitOnPage';
import { createVisit } from './visit';

/** What is written on the page of the greeting, in one language. */
export interface PageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  /** When the browser cannot draw the line. */
  unavailable: string;
  hello: HelloWords;
}

// Why: three.js comes after the text of the page, which never waits for it.
const HelloScene = dynamic(() => import('./scene/HelloScene'), { ssr: false });

/** What the line draws, told in its order: the greeting, the projects, the career, then the goodbye. */
export default function HelloPage({ words }: { words: Translated<PageWords> }) {
  const { title, otherLanguage, wheel, unavailable, hello } = useWords(words);
  useTitle(title);
  const { picked, pick } = useColour();
  const [isUnavailable, setIsUnavailable] = useState(false);
  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main data-line={isUnavailable ? undefined : ''} data-colour={picked} className="text-lg leading-normal">
      <div className={CONTROLS}>
        <WheelLink label={wheel} />
        <div className="upright:flex-col upright:items-end flex gap-3">
          <LanguageLink label={otherLanguage} />
          <ColourPicker words={hello.colours} picked={picked} onPick={pick} />
        </div>
      </div>
      {isUnavailable && (
        <p role="status" className="mx-auto max-w-3xl px-3 pb-3">
          {unavailable}
        </p>
      )}
      <Sections title={title} hello={hello} colour={picked} isDrawn={!isUnavailable} onFailure={giveUp} />
    </main>
  );
}

// Why the finger goes through: between the buttons, the page is still there to be scrolled.
const CONTROLS =
  'z-10 mx-auto flex items-start justify-between gap-3 p-3 drawn:pointer-events-none drawn:fixed drawn:inset-x-0 drawn:top-0 drawn:*:pointer-events-auto unscripted:static';

function useColour() {
  const [choice] = useState(createColourChoice);
  useLayoutEffect(() => choice.restore(), [choice]);
  return { picked: useObservable(choice.colour), pick: choice.pick };
}

interface SectionsProps {
  title: string;
  hello: HelloWords;
  colour: Colour;
  isDrawn: boolean;
  onFailure: (reason: unknown) => void;
}

/** One for each thing that the line draws, and the line behind them. */
function Sections({ title, hello, colour, isDrawn, onFailure }: SectionsProps) {
  const locale = useLocale();
  const visit = useMemo(() => createVisit(locale), [locale]);
  const pageRef = useRef<HTMLDivElement>(null);
  useVisitOnPage(visit, pageRef);
  useMotionPreference(visit);
  const { welcome, projects, stairs, goodbye } = hello;

  return (
    <>
      {isDrawn && (
        <div aria-hidden="true" className="unscripted:hidden fixed inset-x-0 top-0 -z-10 h-lvh">
          <SceneBoundary onFailure={onFailure}>
            <HelloScene visit={visit} look={LOOKS[colour]} onFailure={onFailure} />
          </SceneBoundary>
        </div>
      )}
      <div ref={pageRef}>
        <Welcome title={title} welcome={welcome} />
        {projects.map((project) => (
          <ProjectCard key={project.project} project={project} />
        ))}
        <Stairs stairs={stairs} />
        <Section title={goodbye.title} place={UNDER_THE_WORD}>
          <p>{goodbye.text}</p>
          <a href={`mailto:${EMAIL_ADDRESS}`} className={LINK}>
            {goodbye.write}
          </a>
        </Section>
      </div>
    </>
  );
}

const LINK = `${BUTTON} bg-ink text-card justify-self-start`;
const CARD = `${PUFF} grid w-full gap-4 rounded-[1.75rem] p-5 sm:p-7`;
// Each one fills the screen, with room for what the line draws: above on a phone, on the left of a wide screen.
const SECTION =
  'mx-auto grid max-w-3xl content-end px-3 py-3 drawn:min-h-svh drawn:max-w-none drawn:lying:px-[3vw] unscripted:min-h-0 unscripted:max-w-3xl unscripted:p-3';
const UNDER_THE_WORD = 'drawn:pt-[58svh] drawn:lying:pt-[50svh] drawn:lying:pb-[4vh] *:max-w-3xl';
const BESIDE_THE_DRAWING =
  'drawn:pt-[46svh] drawn:lying:content-center drawn:lying:py-20 drawn:lying:pl-[48vw] *:max-w-3xl';

function Welcome({ title, welcome }: { title: string; welcome: string }) {
  return (
    <header className={`${SECTION} ${UNDER_THE_WORD}`}>
      <div className={CARD}>
        <h1 className="text-[clamp(1.9rem,3.4vw,3.25rem)] leading-none font-bold tracking-tight text-balance">
          {title}
        </h1>
        <p>{welcome}</p>
      </div>
    </header>
  );
}

interface SectionProps {
  title: string;
  place: string;
  children: ReactNode;
}

function Section({ title, place, children }: SectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={`${SECTION} ${place}`}>
      <div className={CARD}>
        <h2
          id={titleId}
          className="text-[clamp(1.9rem,3.6vw,3.25rem)] leading-none font-bold tracking-tight text-balance"
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { name, line, story, stack, image, link } = project;
  return (
    <Section title={name} place={BESIDE_THE_DRAWING}>
      {image && (
        <Image
          src={image}
          alt=""
          width={1200}
          height={600}
          sizes="(min-width: 768px) 44rem, 90vw"
          className="aspect-2/1 w-full rounded-2xl object-cover object-top"
        />
      )}
      <p className="text-xl leading-snug font-bold">{line}</p>
      <p>{story}</p>
      <p className="text-base font-bold">{stack}</p>
      {link && (
        <a href={link.url} className={LINK}>
          {link.label}
        </a>
      )}
    </Section>
  );
}

function Stairs({ stairs: { title, steps } }: { stairs: HelloWords['stairs'] }) {
  return (
    <Section title={title} place={BESIDE_THE_DRAWING}>
      <ol className="grid gap-5">
        {steps.map((step) => (
          <li key={step.id}>
            <Stair step={step} />
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Stair({ step }: { step: Step }) {
  const { title, months, text, link } = step;
  return (
    <article className="grid gap-1">
      <h3 className="text-xl leading-tight font-bold">{title}</h3>
      <p className="text-base">{months}</p>
      <p>{text}</p>
      {link && (
        <a href={link.url} className={`${LINK} mt-2`}>
          {link.label}
        </a>
      )}
    </article>
  );
}
