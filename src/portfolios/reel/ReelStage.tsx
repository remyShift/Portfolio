'use client';

import { type CSSProperties, type RefObject, useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useObservable } from '@/scene/useObservable';
import { useScrolledTour } from '@/scene/useScrolledTour';
import Caption from './controls/Caption';
import ContactButton from './controls/ContactButton';
import FilmDate from './controls/FilmDate';
import FrameSheet from './controls/FrameSheet';
import LanguageLink from './controls/LanguageLink';
import { useHand } from './controls/useHand';
import { useKeys } from './controls/useKeys';
import WheelLink from './controls/WheelLink';
import { type Look, lookOf } from './looks';
import type { ReelWords } from './reelWords';
import TextVersion from './TextVersion';
import { createTour, type Tour } from './tour';

/** What is written around the film and on it, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  /** When the browser cannot draw the film. */
  unavailable: string;
  reel: ReelWords;
}

// Why: three.js comes after the text of the page, which never waits for it.
const ReelScene = dynamic(() => import('./scene/ReelScene'), { ssr: false });

// Without JavaScript the film never comes: the words go back to the page.
const NAVIGATION_ON_THE_PAGE = 'mx-auto flex max-w-xl items-center justify-between px-3 py-3';
const NAVIGATION_OVER_THE_FILM =
  'fixed inset-x-0 top-0 z-20 flex items-center justify-between px-2 py-2 sm:justify-start sm:gap-3 sm:px-[4vw] sm:py-4 short:py-1.5 noscript:static noscript:mx-auto noscript:max-w-xl motion-safe:transition-colors motion-safe:duration-500';
const TITLE_ON_THE_PAGE = 'font-display mx-auto max-w-xl px-4 pt-4 pb-6 text-4xl leading-none text-balance';

/** The career on one strip of film: scrolling the page rewinds it, from today to the first step (ADR 0017). */
export default function ReelStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, unavailable, reel } = useWords(words);
  useTitle(title);
  const [tour] = useState(() => createTour(reel.frames));
  const [isUnavailable, setIsUnavailable] = useState(false);
  const look = lookOf(useObservable(tour.stop));

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main
      data-reel={isUnavailable ? undefined : ''}
      className="text-ink"
      style={isUnavailable ? undefined : coloursOf(look)}
    >
      <nav className={isUnavailable ? NAVIGATION_ON_THE_PAGE : NAVIGATION_OVER_THE_FILM}>
        <WheelLink label={wheel} />
        {!isUnavailable && (
          <div className="flex noscript:hidden">
            <ContactButton tour={tour} reel={reel} />
          </div>
        )}
        <LanguageLink label={otherLanguage} />
      </nav>
      {/* Why not on the film: the caption shows it there, and the title of each frame after it. */}
      <h1 className={isUnavailable ? TITLE_ON_THE_PAGE : `sr-only noscript:not-sr-only`}>{title}</h1>
      <p role="status" className={`mx-auto max-w-xl px-4 pb-6 text-lg ${isUnavailable ? '' : 'hidden noscript:block'}`}>
        {unavailable}
      </p>
      <TextVersion reel={reel} isShown={isUnavailable} />
      {!isUnavailable && <Reel tour={tour} title={title} reel={reel} onFailure={giveUp} />}
    </main>
  );
}

/** What the style sheet calls the ground and the ink, for all that is on the page. */
function coloursOf({ ground, ink }: Look): CSSProperties & Record<`--${string}`, string> {
  return { '--color-ground': ground, '--color-ink': ink };
}

interface ReelProps {
  tour: Tour;
  title: string;
  reel: ReelWords;
  onFailure: (reason: unknown) => void;
}

function Reel({ tour, title, reel, onFailure }: ReelProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const pageLength = reel.frames.length - 1;
  // Why: a frame opened from the film had no button to give the focus back to.
  const giveTheFocusBack = useCallback(() => openRef.current?.focus({ preventScroll: true }), []);
  useHand(tour);
  useKeys(tour);
  useScrolledTour(tour, { pageRef, stageRef, pageLength });
  useMotionPreference(tour);

  return (
    <div
      ref={pageRef}
      data-page=""
      className="noscript:hidden"
      style={{ height: `calc(${pageLength} * 100svh + 100lvh)` }}
    >
      {/* As high as the screen without the bars of the browser, so that nothing shows under the film when they go. */}
      <div
        ref={stageRef}
        className="bg-ground sticky top-0 h-lvh overflow-clip motion-safe:transition-colors motion-safe:duration-500"
      >
        <div aria-hidden="true" className="absolute inset-0 touch-pan-y select-none">
          <SceneBoundary onFailure={onFailure}>
            <ReelScene tour={tour} reel={reel} onFailure={onFailure} />
          </SceneBoundary>
        </div>
        <AroundTheFilm tour={tour} title={title} reel={reel} openRef={openRef} />
        <FrameSheet tour={tour} reel={reel} onClosed={giveTheFocusBack} />
      </div>
    </div>
  );
}

interface AroundTheFilmProps extends Omit<ReelProps, 'onFailure'> {
  openRef: RefObject<HTMLButtonElement | null>;
}

/** The date, and what the frame in view says. */
function AroundTheFilm({ tour, title, reel, openRef }: AroundTheFilmProps) {
  return (
    // As high as what the browser shows: its bars do not cover what is at the bottom.
    <div className="pointer-events-none absolute inset-x-0 top-0 h-dvh">
      <div className="short:top-14 absolute top-16 left-4 sm:top-[12vh] sm:left-[4vw]">
        <FilmDate tour={tour} strip={reel.frames} />
      </div>
      <div className="short:bottom-4 short:w-[44vw] absolute inset-x-4 bottom-5 sm:inset-x-[4vw] sm:bottom-[7vh] sm:landscape:w-[min(26rem,33vw)]">
        <Caption tour={tour} title={title} reel={reel} openRef={openRef} />
      </div>
    </div>
  );
}
