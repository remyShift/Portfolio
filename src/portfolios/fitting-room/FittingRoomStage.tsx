'use client';

import { type CSSProperties, type ReactNode, useCallback, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import { createMusic } from '@/lib/music/music';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useMusic } from '@/scene/useMusic';
import { useScrolledTour } from '@/scene/useScrolledTour';
import GravityButton from './controls/GravityButton';
import LanguageLink from './controls/LanguageLink';
import MusicButton from './controls/MusicButton';
import RoomBackdrop from './controls/RoomBackdrop';
import SoundInvitation from './controls/SoundInvitation';
import StopRail from './controls/StopRail';
import { useKeys } from './controls/useKeys';
import WheelLink from './controls/WheelLink';
import { createWordsOnScreen, type WordsOnScreen } from './controls/wordsOnScreen';
import { playLookbook } from './music/playLookbook';
import { roomMusicSwitch } from './music/roomMusicSwitch';
import type { RoomWords } from './roomWords';
import { STOP_LINE } from './stops';
import TextVersion from './TextVersion';
import { createTour, type Tour } from './tour';

// Why: three.js comes after the text of the page, which never waits for it.
const RoomScene = dynamic(() => import('./scene/RoomScene'), { ssr: false });

/** What is written in the fitting room, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  /** When the browser cannot draw the avatar. */
  unavailable: string;
  room: RoomWords;
}

/** The fitting room, and what it tells: over the avatar, or as a page to read when the browser cannot draw it. */
export default function FittingRoomStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, unavailable, room } = useWords(words);
  useTitle(title);
  const [tour] = useState(createTour);
  const [wordsOnScreen] = useState(createWordsOnScreen);
  const [music] = useState(() => createMusic(roomMusicSwitch));
  useMusic(music, playLookbook);
  const { isUnavailable, giveUp } = useAvailability();

  const told = (
    <>
      <nav className="stage:relative stage:z-20 stage:px-4 flex flex-wrap items-center justify-between gap-3 py-4 *:pointer-events-auto">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      {!isUnavailable && <StopRail tour={tour} room={room} />}
      <p role="status" className={`text-lg ${isUnavailable ? '' : 'stage:hidden'}`}>
        {unavailable}
      </p>
      <TextVersion room={room} title={title} tour={tour} wordsOnScreen={wordsOnScreen} />
      <div className="stage:absolute stage:z-20 stage:px-4 pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] flex flex-wrap justify-center gap-2.5 px-4 *:pointer-events-auto md:justify-start md:px-8 noscript:hidden">
        <MusicButton music={music} labels={room.music} />
        {!isUnavailable && <GravityButton tour={tour} label={room.weightless} />}
      </div>
      <SoundInvitation music={music} label={room.music.invitation} />
    </>
  );
  return (
    <main className="mx-auto max-w-6xl px-4 has-data-stage:max-w-none has-data-stage:px-0 md:px-8">
      {isUnavailable ? (
        told
      ) : (
        <Stage tour={tour} wordsOnScreen={wordsOnScreen} onFailure={giveUp}>
          {told}
        </Stage>
      )}
    </main>
  );
}

/** Whether the browser can draw the avatar and lay the words over it. */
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

interface StageProps {
  tour: Tour;
  wordsOnScreen: WordsOnScreen;
  onFailure: (reason: unknown) => void;
  /** What is written over the scene. */
  children: ReactNode;
}

/** Stays in view while the page goes by, and takes the avatar from stop to stop. */
function Stage({ tour, wordsOnScreen, onFailure, children }: StageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useScrolledTour(tour, { pageRef, stageRef, pageLength: STOP_LINE.length });
  useMotionPreference(tour);
  useKeys(tour);

  return (
    <div data-stage="">
      <div
        ref={pageRef}
        style={{ '--page-length': STOP_LINE.length } as CSSProperties}
        className="stage:h-[calc(var(--page-length)*100svh+100lvh)]"
      >
        {/* As high as the screen without the bars of the browser, so that nothing shows under the room when they go. */}
        <div ref={stageRef} className="stage:sticky stage:top-0 stage:h-lvh stage:overflow-clip">
          <RoomBackdrop tour={tour} />
          <div aria-hidden="true" className="stage:absolute stage:inset-0 stage:block hidden select-none">
            <SceneBoundary onFailure={onFailure}>
              <RoomScene tour={tour} wordsOnScreen={wordsOnScreen} onFailure={onFailure} />
            </SceneBoundary>
          </div>
          {/* Why not as high as what shows: the words and the avatar would jump each time the bars come and go. */}
          <div className="stage:pointer-events-none stage:absolute stage:inset-x-0 stage:top-0 stage:h-svh">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
