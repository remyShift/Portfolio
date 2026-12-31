'use client';

import { EMAIL_ADDRESS } from '@/content/facts';
import type { Translated } from '@/language/inEveryLanguage';
import { useLocale, useWords } from '@/language/useLanguage';
import { useOtherLanguage } from '@/language/useOtherLanguage';
import { useTitle } from '@/language/useTitle';
import { addressOf } from '@/lib/addresses';
import type { Portfolio } from '@/lib/portfolioChoice';
import type { ProvisionalWords } from './provisionalWords';

export interface PageWords extends ProvisionalWords {
  title: string;
  description: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
}

interface ProvisionalPageProps {
  portfolio: Portfolio;
  words: Translated<PageWords>;
}

const LINK =
  'inline-flex min-h-12 items-center font-bold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2';

/** A portfolio that has its address and is still being built: its words, in its colours. Its own page takes this place. */
export default function ProvisionalPage({ portfolio, words }: ProvisionalPageProps) {
  const { title, description, otherLanguage, wheel, career, steps, write } = useWords(words);
  useTitle(title);

  return (
    <main className="mx-auto grid max-w-2xl gap-10 px-5 pt-4 pb-20 text-lg leading-normal">
      <nav className="flex flex-wrap justify-between gap-x-6">
        <a href={addressOf('wheel', useLocale())} className={LINK}>
          {wheel}
        </a>
        <a {...useOtherLanguage(portfolio)} className={LINK}>
          {otherLanguage}
        </a>
      </nav>
      <header className="grid gap-5">
        <h1 className="text-5xl leading-none font-extrabold tracking-tight text-balance">{title}</h1>
        <p>{description}</p>
      </header>
      <section className="grid gap-6">
        <h2 className="text-3xl leading-tight font-extrabold">{career}</h2>
        <Career steps={steps} />
      </section>
      <a href={`mailto:${EMAIL_ADDRESS}`} className={`${LINK} justify-self-start`}>
        {write}
      </a>
    </main>
  );
}

function Career({ steps }: Pick<ProvisionalWords, 'steps'>) {
  return (
    <ol className="grid gap-6">
      {steps.map(({ id, title, months, text }) => (
        <li key={id}>
          <h3 className="font-bold">{title}</h3>
          <p>{months}</p>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
