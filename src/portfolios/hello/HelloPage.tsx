'use client';

import { type ReactNode, useId } from 'react';
import Image from 'next/image';
import { EMAIL_ADDRESS } from '@/content/facts';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import LanguageLink from './controls/LanguageLink';
import { BUTTON, PUFF } from './controls/styles';
import WheelLink from './controls/WheelLink';
import type { HelloWords, Project, Step } from './helloWords';

/** What is written on the page of the greeting, in one language. */
export interface PageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  hello: HelloWords;
}

interface HelloPageProps {
  words: Translated<PageWords>;
}

/** What the line draws, told in its order: the greeting, the projects, the career, then the goodbye. */
export default function HelloPage({ words }: HelloPageProps) {
  const { projects, stairs, goodbye } = useWords(words).hello;
  return (
    <main className="mx-auto grid max-w-3xl gap-6 px-3 pb-6 text-lg leading-normal">
      <Greeting words={words} />
      {projects.map((project) => (
        <ProjectCard key={project.project} project={project} />
      ))}
      <Card title={stairs.title}>
        <ol className="grid gap-6">
          {stairs.steps.map((step) => (
            <li key={step.id}>
              <Stair step={step} />
            </li>
          ))}
        </ol>
      </Card>
      <Card title={goodbye.title}>
        <p>{goodbye.text}</p>
        <a href={`mailto:${EMAIL_ADDRESS}`} className={LINK}>
          {goodbye.write}
        </a>
      </Card>
    </main>
  );
}

function Greeting({ words }: HelloPageProps) {
  const { title, otherLanguage, wheel, hello } = useWords(words);
  useTitle(title);
  return (
    <header className="grid gap-6 pt-3">
      <nav className="flex flex-wrap justify-between gap-3">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <div className={CARD}>
        <h1 className="text-[clamp(2.25rem,7vw,4rem)] leading-none font-bold tracking-tight text-balance">{title}</h1>
        <p className="text-xl">{hello.welcome}</p>
      </div>
    </header>
  );
}

const LINK = `${BUTTON} bg-ink text-card justify-self-start`;
const CARD = `${PUFF} grid gap-5 rounded-[1.75rem] p-6 sm:p-8`;

function Card({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={CARD}>
      <h2 id={titleId} className="text-[clamp(2rem,6vw,3.25rem)] leading-none font-bold tracking-tight text-balance">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { name, line, story, stack, image, link } = project;
  return (
    <Card title={name}>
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
    </Card>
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
