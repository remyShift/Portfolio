'use client';

import { type CSSProperties, type ReactNode, useCallback, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import SceneBoundary from '@/scene/SceneBoundary';
import { modelAddress } from '@/lib/modelAddress';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useObservable } from '@/scene/useObservable';
import { useScrolledTour } from '@/scene/useScrolledTour';
import LanguageLink from './controls/LanguageLink';
import type { OnTheGiant } from './controls/Spot';
import { createSpots } from './controls/spots';
import StorySheet, { type Story } from './controls/StorySheet';
import WheelLink from './controls/WheelLink';
import { createDescent, type Descent } from './descent';
import type { GiantWords } from './giantWords';
import { GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT } from './model';
import Poster from './Poster';
import TextVersion from './TextVersion';
import { createTour, type Tour } from './tour';

// Why: three.js comes after the text of the page, which never waits for it.
const GiantScene = dynamic(() => import('./scene/GiantScene'), { ssr: false });

/** What is written on the page of the giant, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  /** When the browser cannot draw the giant. */
  unavailable: string;
  giant: GiantWords;
}

/** The giant, and what he tells: on his clothes, or as a page to read when the browser cannot draw him. */
export default function GiantStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, unavailable, giant } = useWords(words);
  useTitle(title);
  const [{ descent, tour, spots }] = useState(() => createVisit(giant));
  const [opened, setOpened] = useState<Story | null>(null);
  const { isUnavailable, giveUp } = useAvailability();

  const told = (
    <>
      <nav className="stage:absolute stage:inset-x-0 stage:top-0 stage:z-20 stage:max-w-none mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-3 px-4 pt-4 *:pointer-events-auto">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <Collar tour={tour} title={title} giant={giant} />
      <p role="status" className={`mx-auto max-w-5xl px-5 pb-10 text-lg ${isUnavailable ? '' : 'stage:hidden'}`}>
        {unavailable}
      </p>
      <TextVersion
        giant={giant}
        tour={tour}
        spots={spots}
        stopOf={descent.stopOf}
        onOpen={isUnavailable ? undefined : setOpened}
      />
    </>
  );
  return (
    <main className="text-lg leading-normal">
      {isUnavailable ? (
        told
      ) : (
        <Stage tour={tour} spots={spots} descent={descent} giant={giant} onFailure={giveUp}>
          {told}
        </Stage>
      )}
      {/* Why not with the words over the scene: they let the presses through, and it would too. */}
      <StorySheet story={opened} closeLabel={giant.controls.close} onClose={() => setOpened(null)} />
    </main>
  );
}

/** One way down the giant, where the visitor is on it, and what they can press there. */
function createVisit({ jeans }: GiantWords) {
  const descent = createDescent(jeans.patches.map(({ id }) => id));
  return { descent, tour: createTour(descent), spots: createSpots() };
}

/** His name, on the jacket until its zip opens. */
function Collar({ tour, title, giant }: { tour: Tour; title: string; giant: GiantWords }) {
  const isShut = useObservable(tour.stop) === 'collar';
  return (
    <header
      // Its shade goes on under it: the bar of a phone browser hides the bottom of the screen, then shrinks.
      data-shut={isShut || undefined}
      className="stage:absolute stage:inset-x-0 stage:bottom-0 stage:max-w-none stage:justify-items-center stage:gap-3 stage:px-5 stage:pb-8 stage:text-center stage:text-cream stage:motion-safe:transition-opacity stage:motion-safe:duration-300 stage:not-data-shut:opacity-0 stage:bg-linear-to-t stage:from-ink/75 stage:to-transparent stage:after:absolute stage:after:inset-x-0 stage:after:top-full stage:after:h-[calc(100lvh-100svh)] stage:after:bg-ink/75 stage:pt-24 mx-auto grid w-full max-w-5xl gap-10 px-5 pt-8 pb-10"
    >
      <h1 className="font-display stage:max-w-[18ch] stage:text-[clamp(2rem,5.2vw,4rem)] text-[clamp(2.5rem,8.5vw,6rem)] leading-[1.05] text-balance">
        {title}
      </h1>
      <p className="stage:max-w-[36ch] stage:text-lg max-w-[26ch] text-2xl leading-snug font-bold text-balance">
        {giant.welcome}
      </p>
      <p className="stage:block bg-cream text-ink hidden rounded-full px-4 py-1.5 text-base font-bold">
        {giant.controls.scroll}
      </p>
    </header>
  );
}

/** Whether the browser can draw the giant and lay the words over him. */
function useAvailability() {
  const canLayWordsOver = useSyncExternalStore(neverChanges, knowsWhetherItRunsScripts, () => true);
  const [hasFailed, setHasFailed] = useState(false);
  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setHasFailed(true);
  }, []);
  return { isUnavailable: hasFailed || !canLayWordsOver, giveUp };
}

const neverChanges = () => () => {};

/** What the `stage` variant of the style sheet asks. Before Safari 17, the answer is no, and no word would go over the scene. */
const knowsWhetherItRunsScripts = () => window.matchMedia('(scripting: enabled)').matches;

interface StageProps extends OnTheGiant {
  descent: Descent;
  giant: GiantWords;
  onFailure: (reason: unknown) => void;
  /** What is written over the scene. */
  children: ReactNode;
}

/** Stays in view while the page goes by, and takes the camera down the giant. */
function Stage({ tour, spots, descent, giant, onFailure, children }: StageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { length } = descent.line;
  useScrolledTour(tour, { pageRef, stageRef, pageLength: length });
  useMotionPreference(tour);

  return (
    <div data-stage="">
      <ModelsOfTheFirstImage />
      <div
        ref={pageRef}
        style={{ '--page-length': length } as CSSProperties}
        className="stage:h-[calc(var(--page-length)*100svh+100lvh)]"
      >
        {/* As high as the screen without the bars of the browser, so that nothing shows under the giant when they go. */}
        <div ref={stageRef} className="stage:sticky stage:top-0 stage:h-lvh stage:overflow-clip">
          <div aria-hidden="true" className="stage:absolute stage:inset-0 stage:block isolate hidden select-none">
            <Poster />
            <SceneBoundary onFailure={onFailure}>
              <GiantScene tour={tour} spots={spots} giant={giant} onFailure={onFailure} />
            </SceneBoundary>
          </div>
          {/* Why not as high as what shows: the words would jump each time the bars come and go. */}
          <div className="stage:pointer-events-none stage:absolute stage:inset-x-0 stage:top-0 stage:h-svh">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Why here: the scene would only ask for them once its own code has come, and they are the longest to come. */
function ModelsOfTheFirstImage() {
  return [GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT].map((model) => (
    <link
      key={model}
      rel="preload"
      as="fetch"
      href={modelAddress(model)}
      crossOrigin="anonymous"
      media="(scripting: enabled)"
    />
  ));
}
