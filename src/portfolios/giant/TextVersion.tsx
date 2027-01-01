import { type ReactNode, useId } from 'react';
import Image from 'next/image';
import { EMAIL_ADDRESS } from '@/content/facts';
import { type OnTheGiant, SpotButton, SpotLink } from './controls/Spot';
import type { Story } from './controls/StorySheet';
import { BUTTON } from './controls/styles';
import type { Stop } from './descent';
import type { GiantWords, Patch, Tag } from './giantWords';

interface TextVersionProps extends OnTheGiant {
  giant: GiantWords;
  /** Where each patch is seen, by its step. */
  stopOf: (step: string) => Stop;
  /** None on the page to read, which says everything already. */
  onOpen?: ((story: Story) => void) | undefined;
}

const LINK = `${BUTTON} bg-ink text-cream justify-self-start`;
const COLUMN = 'mx-auto grid w-full max-w-5xl gap-10 px-5';

/**
 * What the giant tells, in the order of its clothes: the jacket, the jeans, then the shoes. Over the scene, which prints
 * it, only what can be pressed is laid on it. The rest stays there to be heard.
 */
export default function TextVersion({ giant, stopOf, onOpen, ...onTheGiant }: TextVersionProps) {
  const { jacket, jeans, sneakers, controls } = giant;
  return (
    <>
      <Garment title={jacket.title} line={jacket.line} fabric="bg-lining text-cream">
        <ul className="grid gap-8 md:grid-cols-2">
          {jacket.tags.map((tag) => (
            <li
              key={tag.project}
              className="grid md:last:odd:col-span-2 md:last:odd:w-1/2 md:last:odd:justify-self-center"
            >
              <ProjectTag tag={tag} readLabel={fill(controls.read, tag.name)} onOpen={onOpen} {...onTheGiant} />
            </li>
          ))}
        </ul>
      </Garment>
      <Garment title={jeans.title} line={jeans.line} fabric="bg-denim text-cream">
        <ol className="grid gap-6 sm:grid-cols-2">
          {jeans.patches.map((patch) => (
            <li key={patch.id} className="grid">
              <CareerPatch
                patch={patch}
                stop={stopOf(patch.id)}
                readLabel={fill(controls.read, patch.title)}
                onOpen={onOpen}
                {...onTheGiant}
              />
            </li>
          ))}
        </ol>
      </Garment>
      <Garment title={sneakers.title} fabric="bg-sole text-ink">
        <p className="stage:sr-only max-w-[46ch] text-xl">{sneakers.text}</p>
        <SpotLink {...onTheGiant} spot="note" stop="shoes" href={`mailto:${EMAIL_ADDRESS}`} className={LINK}>
          {sneakers.write}
        </SpotLink>
      </Garment>
    </>
  );
}

const fill = (label: string, title: string) => label.replace('{title}', title);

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
    <section aria-labelledby={titleId} className={`${fabric} stage:bg-transparent`}>
      <div className={`${COLUMN} stage:block stage:p-0 py-20`}>
        <header className="stage:sr-only grid gap-3">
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

interface Opened extends OnTheGiant {
  readLabel: string;
  onOpen: TextVersionProps['onOpen'];
}

const ON_THE_PAGE = 'stage:contents grid content-start';

function ProjectTag({ tag, readLabel, onOpen, ...onTheGiant }: Opened & { tag: Tag }) {
  const { project, name, months, line, story, stack, image, link } = tag;
  const hung = { ...onTheGiant, stop: project, lifts: project };
  return (
    <article className={`${ON_THE_PAGE} bg-cream text-ink gap-4 rounded-t-[2.5rem] rounded-b-lg px-6 pt-5 pb-7`}>
      <div className="stage:sr-only grid gap-4">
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
      </div>
      {onOpen && (
        <SpotButton
          {...hung}
          spot={`tag:${project}`}
          onClick={() => onOpen({ title: name, months, story, stack, link })}
        >
          {readLabel}
        </SpotButton>
      )}
      {link && (
        <SpotLink {...hung} spot={`link:${project}`} href={link.url} target="_blank" rel="noopener" className={LINK}>
          {link.label}
        </SpotLink>
      )}
    </article>
  );
}

function CareerPatch({ patch, stop, readLabel, onOpen, ...onTheGiant }: Opened & { patch: Patch; stop: Stop }) {
  const { id, title, months, text, link } = patch;
  return (
    <article
      className={`${ON_THE_PAGE} bg-cream text-ink outline-ink gap-2 rounded-lg p-6 outline-2 -outline-offset-8 outline-dashed`}
    >
      <div className="stage:sr-only grid gap-2">
        <h3 className="font-display text-xl leading-tight">{title}</h3>
        <p className="text-base font-bold">{months}</p>
        <p>{text}</p>
      </div>
      {onOpen && (
        <SpotButton {...onTheGiant} spot={`patch:${id}`} stop={stop} lifts={id} onClick={() => onOpen(patch)}>
          {readLabel}
        </SpotButton>
      )}
      {link && (
        <a href={link.url} className={`${LINK} stage:hidden`}>
          {link.label}
        </a>
      )}
    </article>
  );
}
