'use client';

import { type ReactNode, useId } from 'react';
import Image from 'next/image';
import { EMAIL_ADDRESS } from '@/content/facts';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import LanguageLink from './controls/LanguageLink';
import { BUTTON } from './controls/styles';
import WheelLink from './controls/WheelLink';
import type { GiantWords, Patch, Tag } from './giantWords';

/** What is written on the page of the giant, in one language. */
export interface PageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  giant: GiantWords;
}

interface GiantPageProps {
  words: Translated<PageWords>;
}

const LINK = `${BUTTON} bg-ink text-cream justify-self-start`;
const COLUMN = 'mx-auto grid w-full max-w-5xl gap-10 px-5';

/** What the giant tells, in the order of its clothes: the collar, the jacket, the jeans, then the shoes. */
export default function GiantPage({ words }: GiantPageProps) {
  const { jacket, jeans, sneakers } = useWords(words).giant;
  return (
    <main className="text-lg leading-normal">
      <Collar words={words} />
      <Garment title={jacket.title} line={jacket.line} fabric="bg-lining text-ink">
        <ul className="grid gap-8 md:grid-cols-2">
          {jacket.tags.map((tag) => (
            <li
              key={tag.project}
              className="grid md:last:odd:col-span-2 md:last:odd:w-1/2 md:last:odd:justify-self-center"
            >
              <ProjectTag tag={tag} />
            </li>
          ))}
        </ul>
      </Garment>
      <Garment title={jeans.title} line={jeans.line} fabric="bg-denim text-cream">
        <ol className="grid gap-6 sm:grid-cols-2">
          {jeans.patches.map((patch) => (
            <li key={patch.id} className="grid">
              <CareerPatch patch={patch} />
            </li>
          ))}
        </ol>
      </Garment>
      <Garment title={sneakers.title} fabric="bg-sole text-ink">
        <p className="max-w-[46ch] text-xl">{sneakers.text}</p>
        <a href={`mailto:${EMAIL_ADDRESS}`} className={LINK}>
          {sneakers.write}
        </a>
      </Garment>
    </main>
  );
}

function Collar({ words }: GiantPageProps) {
  const { title, otherLanguage, wheel, giant } = useWords(words);
  useTitle(title);
  return (
    <header className={`${COLUMN} pt-4 pb-20`}>
      <nav className="flex flex-wrap justify-between gap-3">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <h1 className="font-display pt-8 text-[clamp(2.5rem,8.5vw,6rem)] leading-[1.05] text-balance">{title}</h1>
      <p className="max-w-[26ch] text-2xl leading-snug font-bold">{giant.welcome}</p>
    </header>
  );
}

interface GarmentProps {
  title: string;
  line?: string;
  /** Its colours. */
  fabric: string;
  children: ReactNode;
}

function Garment({ title, line, fabric, children }: GarmentProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={fabric}>
      <div className={`${COLUMN} py-20`}>
        <header className="grid gap-3">
          <h2 id={titleId} className="font-display text-[clamp(2rem,6vw,4rem)] leading-none text-balance">
            {title}
          </h2>
          {line && <p className="text-xl">{line}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

function ProjectTag({ tag }: { tag: Tag }) {
  const { name, months, line, story, stack, image, link } = tag;
  return (
    <article className="bg-cream text-ink grid content-start gap-4 rounded-t-[2.5rem] rounded-b-lg px-6 pt-5 pb-7">
      <span aria-hidden="true" className="border-ink/30 bg-lining size-7 justify-self-center rounded-full border-4" />
      <h3 className="font-display text-3xl leading-tight">{name}</h3>
      <p className="text-base font-bold">{months}</p>
      <p className="font-bold">{line}</p>
      {image && (
        <Image
          src={image}
          alt=""
          width={1200}
          height={900}
          sizes="(min-width: 768px) 28rem, 90vw"
          className="aspect-4/3 w-full rounded-md object-cover object-top"
        />
      )}
      <p>{story}</p>
      <p className="text-base font-bold">{stack}</p>
      {link && (
        <a href={link.url} className={LINK}>
          {link.label}
        </a>
      )}
    </article>
  );
}

function CareerPatch({ patch }: { patch: Patch }) {
  const { title, months, text, link } = patch;
  return (
    <article className="bg-cream text-ink outline-ink grid content-start gap-2 rounded-lg p-6 outline-2 -outline-offset-8 outline-dashed">
      <h3 className="font-display text-xl leading-tight">{title}</h3>
      <p className="text-base font-bold">{months}</p>
      <p>{text}</p>
      {link && (
        <a href={link.url} className={LINK}>
          {link.label}
        </a>
      )}
    </article>
  );
}
