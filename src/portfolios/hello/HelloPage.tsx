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
import SectionMenu, { type Place } from './controls/SectionMenu';
import { BUTTON, PUFF } from './controls/styles';
import WheelLink from './controls/WheelLink';
import type { HelloWords, LanguageWords, Project, Step } from './helloWords';
import LastColour from './LastColour';
import { LOOKS } from './looks';
import { useClimbOnPage } from './useClimbOnPage';
import { useVisitOnPage } from './useVisitOnPage';
import { createVisit, type Visit } from './visit';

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
    <main
      data-line={isUnavailable ? undefined : ''}
      data-colour={picked}
      suppressHydrationWarning
      className="text-lg leading-normal"
    >
      <div className={CONTROLS}>
        <nav className="contents *:justify-self-start">
          <WheelLink label={wheel} />
          <LanguageLink label={otherLanguage} />
          <SectionMenu words={hello.menu} places={placesOf(hello)} />
        </nav>
        <ColourPicker words={hello.colours} picked={picked} onPick={pick} />
      </div>
      <LastColour />
      {isUnavailable && (
        <p role="status" className="bg-card mx-auto mb-3 max-w-3xl rounded-full px-5 py-3">
          {unavailable}
        </p>
      )}
      <Sections title={title} hello={hello} colour={picked} isDrawn={!isUnavailable} onFailure={giveUp} />
    </main>
  );
}

// Why the finger goes through: between the buttons, the page is still there to be scrolled.
const CONTROLS =
  'z-10 mx-auto grid grid-cols-[auto_auto_1fr_auto] items-start gap-3 p-3 upright:grid-cols-[1fr_auto] drawn:pointer-events-none drawn:fixed drawn:inset-x-0 drawn:top-0 drawn:**:pointer-events-auto unscripted:static';

const CAREER = 'career';
const CONTACT = 'contact';

function placesOf({ projects, menu }: HelloWords): Place[] {
  return [
    ...projects.map(({ project, name }) => ({ id: project, name })),
    { id: CAREER, name: menu.career },
    { id: CONTACT, name: menu.contact },
  ];
}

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
  const { welcome, languages, projects, stairs, goodbye } = hello;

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
        <Welcome title={title} welcome={welcome}>
          <Greeted visit={visit} languages={languages} />
        </Welcome>
        {projects.map((project) => (
          <ProjectCard key={project.project} project={project} />
        ))}
        <Stairs stairs={stairs} visit={visit} />
        <Section id={CONTACT} title={goodbye.title} place={UNDER_THE_WORD}>
          <p>
            <OnOneLine address={EMAIL_ADDRESS} text={goodbye.text} />
          </p>
          <a href={`mailto:${EMAIL_ADDRESS}`} className={LINK}>
            {goodbye.write}
          </a>
        </Section>
      </div>
    </>
  );
}

const LINK = `${BUTTON} bg-ink text-card focus-visible:outline-ink justify-self-start`;
const CARD = `${PUFF} grid w-full gap-4 rounded-[1.75rem] p-5 sm:p-7`;
// Each one fills the screen, with room for what the line draws: above on a phone, on the left of a wide screen.
const SECTION =
  'mx-auto grid max-w-3xl content-end px-3 py-3 drawn:min-h-svh drawn:max-w-none drawn:lying:px-[3vw] unscripted:min-h-0 unscripted:max-w-3xl unscripted:p-3';
// Why the keyboard brings them back: a link that has the focus is always seen.
const UNDER_THE_WORD =
  'drawn:opacity-(--presence) drawn:data-away:pointer-events-none has-focus-visible:opacity-100! drawn:pt-[58svh] drawn:lying:pt-[50svh] drawn:lying:pb-[4vh] *:max-w-5xl';
const BESIDE_THE_DRAWING =
  'drawn:upright:opacity-(--presence) drawn:upright:data-away:pointer-events-none has-focus-visible:opacity-100! drawn:pt-[46svh] drawn:lying:content-center drawn:lying:py-20 drawn:lying:pl-[48vw] *:max-w-3xl';

interface WelcomeProps {
  title: string;
  welcome: string;
  children: ReactNode;
}

function Welcome({ title, welcome, children }: WelcomeProps) {
  return (
    <header className={`${SECTION} ${UNDER_THE_WORD}`}>
      <div className={`${CARD} flat:gap-2 flat:py-4`}>
        <h1 className="text-[clamp(1.9rem,3.4vw,3.25rem)] leading-none font-bold tracking-tight text-balance">
          {title}
        </h1>
        <p>{welcome}</p>
        {children}
      </div>
    </header>
  );
}

/** Which word the line writes, for who sees it: read aloud, it would come back every five seconds. */
function Greeted({ visit, languages }: { visit: Visit; languages: LanguageWords }) {
  const { word, language } = useObservable(visit.greeting);
  return (
    <p aria-hidden="true" className="unscripted:hidden drawn:block drawn:flat:hidden hidden text-base font-bold">
      <span lang={language}>{word}</span>, {languages[language]}
    </p>
  );
}

interface SectionProps {
  id: string;
  title: string;
  place: string;
  children: ReactNode;
}

function Section({ id, title, place, children }: SectionProps) {
  const titleId = useId();
  return (
    <section id={id} tabIndex={-1} aria-labelledby={titleId} className={`outline-none ${SECTION} ${place}`}>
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
    <Section id={project.project} title={name} place={BESIDE_THE_DRAWING}>
      {image && (
        <Image
          src={image}
          alt=""
          width={1200}
          height={600}
          sizes="(min-width: 768px) 44rem, 90vw"
          className="lying:max-h-[34svh] aspect-2/1 w-full rounded-2xl object-cover object-top"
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

/** Why: a browser would cut the address at its hyphen. */
function OnOneLine({ address, text }: { address: string; text: string }) {
  const [before, after] = text.split(address);
  return (
    <>
      {before}
      <span className="whitespace-nowrap">{address}</span>
      {after}
    </>
  );
}

// On a phone, the steps are side by side: one under the other, they would cover the stairs that the ball climbs.
const STEPS =
  'grid gap-5 upright:-mx-5 upright:flex upright:snap-x upright:snap-mandatory upright:scroll-px-5 upright:overflow-x-auto upright:px-5 upright:sm:-mx-7 upright:sm:scroll-px-7 upright:sm:px-7';
const STEP = 'upright:w-[88%] upright:shrink-0 upright:snap-start';
// Filled in beside the step where the ball is.
const DOT =
  'lying:relative lying:pl-7 lying:before:absolute lying:before:top-1.5 lying:before:left-0 lying:before:size-3.5 lying:before:rounded-full lying:before:border-2 lying:before:border-ink lying:before:transition-colors lying:aria-[current=step]:before:bg-ink';

function Stairs({ stairs: { title, steps, volvic }, visit }: { stairs: HelloWords['stairs']; visit: Visit }) {
  const listRef = useRef<HTMLOListElement>(null);
  const read = useClimbOnPage(visit, listRef);
  return (
    <Section id={CAREER} title={title} place={BESIDE_THE_DRAWING}>
      <ol ref={listRef} className={STEPS}>
        {steps.map((step, index) => (
          <li key={step.id} aria-current={index === read ? 'step' : undefined} className={`${STEP} ${DOT}`}>
            <Stair step={step} />
          </li>
        ))}
      </ol>
      <p className="text-base">{volvic}</p>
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
