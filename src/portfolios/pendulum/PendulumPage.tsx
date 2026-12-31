'use client';

import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import Exchange from './Exchange';
import Home from './Home';
import type { PendulumWords } from './pendulumWords';

export interface PageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  pendulum: PendulumWords;
}

/** Six questions of a client and what Rémy answers, in the order of the page. */
export default function PendulumPage({ words }: { words: Translated<PageWords> }) {
  const { pendulum, ...links } = useWords(words);
  useTitle(links.title);

  return (
    <main>
      <Home {...links} home={pendulum.home} />
      {pendulum.exchanges.map((exchange) => (
        <Exchange key={exchange.id} exchange={exchange} />
      ))}
    </main>
  );
}
