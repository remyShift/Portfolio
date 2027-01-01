import { EMAIL_ADDRESS } from '@/content/facts';
import { PILL } from './controls/styles';
import type { WordsOnScreen } from './controls/wordsOnScreen';
import Look from './Look';
import type { Link, Project, RoomWords, Step } from './roomWords';
import type { Tour } from './tour';

interface TextVersionProps {
  room: RoomWords;
  title: string;
  tour: Tour;
  wordsOnScreen: WordsOnScreen;
}

/** Everything that the fitting room tells, in the order of the visit: who it is, the projects, the career, the contact. */
export default function TextVersion({ room, title, tour, wordsOnScreen }: TextVersionProps) {
  const { projects, career, contact, outfitLabel } = room;
  const shared = { tour, wordsOnScreen };
  const wearing = (text: string) => ({ label: outfitLabel, text });
  return (
    <div className="stage:contents grid gap-20 pt-14 pb-32 text-lg leading-normal md:pt-24">
      <Look {...shared} stop="name" place={AT_THE_BOTTOM} heading={<Title text={title} />}>
        <ScrollInvitation text={room.scroll} />
      </Look>
      {projects.map((project) => (
        <Look
          key={project.id}
          {...shared}
          stop={project.id}
          heading={<Name text={project.name} />}
          outfit={wearing(project.outfit)}
        >
          <ProjectStory project={project} />
        </Look>
      ))}
      <Look
        {...shared}
        stop="career"
        heading={<Name text={career.title} />}
        outfit={wearing(career.outfit)}
        place={ON_THE_LEFT}
      >
        <Career steps={career.steps} />
      </Look>
      <Look {...shared} stop="contact" heading={<Name text={contact.title} />} outfit={wearing(contact.outfit)}>
        <p>{contact.text}</p>
        <a href={`mailto:${EMAIL_ADDRESS}`} className={`${PILL} justify-self-start`}>
          {contact.write}
        </a>
      </Look>
    </div>
  );
}

// Under the giant first name.
const AT_THE_BOTTOM = 'stage:lying:right-4 stage:lying:bottom-3 stage:lying:w-[min(25rem,34vw)]';
const ON_THE_LEFT = 'stage:lying:top-1/2 stage:lying:left-4 stage:lying:w-[58vw] stage:lying:-translate-y-1/2';

function Title({ text }: { text: string }) {
  return (
    <h1 className="font-display stage:text-[clamp(1.35rem,2.1vw,2rem)] stage:leading-tight text-[clamp(1.9rem,7.4vw,5.5rem)] leading-[1.05] tracking-tight text-balance">
      {text}
    </h1>
  );
}

function Name({ text }: { text: string }) {
  return (
    <h2 className="font-display stage:text-[clamp(1.35rem,2.4vw,2.25rem)] text-[clamp(1.6rem,4vw,3rem)] leading-[1.1] text-balance">
      {text}
    </h2>
  );
}

/** Only over the scene: a page to read needs no invitation. */
function ScrollInvitation({ text }: { text: string }) {
  return (
    <p className="stage:flex hidden items-center gap-2 font-bold">
      {text}
      <svg aria-hidden="true" viewBox="0 0 12 14" className="motion-safe:animate-nudge h-3.5 w-3">
        <path d="M6 1v11M1.5 7.5 6 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </p>
  );
}

function ProjectStory({ project }: { project: Project }) {
  const { dates, stack, line, story, link } = project;
  return (
    <>
      <p className="stage:text-lg stage:leading-snug text-xl font-bold text-balance">{line}</p>
      <p>{story}</p>
      <p className="stage:text-sm text-base">
        {dates}
        <br />
        {stack}
      </p>
      <OutsideLink link={link} />
    </>
  );
}

function Career({ steps }: { steps: Step[] }) {
  return (
    <ol className="stage:gap-4 stage:lying:grid-cols-2 stage:lying:gap-x-8 grid gap-8">
      {steps.map(({ id, title, dates, text, link }) => (
        <li key={id} className="stage:gap-0.5 grid content-start gap-1.5">
          <h3 className="stage:text-lg text-xl font-bold">{title}</h3>
          <p className="stage:text-sm text-base">{dates}</p>
          <p className="stage:lying:text-[0.9375rem]">{text}</p>
          <OutsideLink link={link} />
        </li>
      ))}
    </ol>
  );
}

function OutsideLink({ link }: { link: Link | null }) {
  return (
    link && (
      <a href={link.url} className={`${PILL} mt-1 justify-self-start`}>
        {link.label}
      </a>
    )
  );
}
