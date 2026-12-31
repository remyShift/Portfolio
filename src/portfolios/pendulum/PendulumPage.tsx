'use client';

import { type CSSProperties, useRef, useState } from 'react';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import LanguageLink from './controls/LanguageLink';
import QuestionMenu from './controls/QuestionMenu';
import { useKeys } from './controls/useKeys';
import WheelLink from './controls/WheelLink';
import { pageLengthFor } from './pageScroll';
import type { PendulumWords } from './pendulumWords';
import { LAST_STOP } from './questions';
import Stage from './Stage';
import { createSwing } from './swing';
import { useSwing } from './useSwing';

export interface PageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  pendulum: PendulumWords;
}

const PAGE_LENGTH = pageLengthFor(LAST_STOP);
const NAVIGATION =
  'pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-between gap-3 p-3 *:pointer-events-auto noscript:static noscript:bg-ground';

/** Six questions of a client and what Rémy answers, that a rope uncovers as the page scrolls. */
export default function PendulumPage({ words }: { words: Translated<PageWords> }) {
  const { title, otherLanguage, wheel, pendulum } = useWords(words);
  useTitle(title);
  const [swing] = useState(() => createSwing(LAST_STOP));
  const pageRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useSwing(swing, { pageRef, stageRef, pageLength: PAGE_LENGTH });
  useKeys(swing);

  return (
    <>
      <nav className={NAVIGATION}>
        <WheelLink label={wheel} />
        <QuestionMenu words={pendulum} swing={swing} />
        <LanguageLink label={otherLanguage} />
      </nav>
      {/* As high as the screen without the bars of the browser, so that nothing shows under the stage when they go. */}
      <main
        ref={pageRef}
        className="h-(--page-height) noscript:h-auto"
        style={{ '--page-height': `calc(${PAGE_LENGTH} * 100svh + 100lvh)` } as CSSProperties}
      >
        <div
          ref={stageRef}
          className="[container-type:size] sticky top-0 h-lvh overflow-clip noscript:[container-type:normal] noscript:static noscript:h-auto"
        >
          <Stage title={title} words={pendulum} swing={swing} />
        </div>
      </main>
    </>
  );
}
