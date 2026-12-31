import type { ReactNode } from 'react';
import { EMAIL_ADDRESS } from '@/content/facts';
import { PILL } from './controls/styles';
import type { Link, Project, RoomWords, Step } from './roomWords';
import type { Stop } from './stops';
import { outfitAt } from './wardrobe';

/** Everything that the fitting room tells, in the order of the visit: the projects, the career, then the contact. */
export default function TextVersion({ room }: { room: RoomWords }) {
  const { projects, career, contact, outfitLabel } = room;
  return (
    <div className="grid gap-20 pb-32 text-lg leading-normal">
      {projects.map((project) => (
        <Look key={project.id} stop={project.id} title={project.name} label={outfitLabel} outfit={project.outfit}>
          <ProjectStory project={project} />
        </Look>
      ))}
      <Look stop="career" title={career.title} label={outfitLabel} outfit={career.outfit}>
        <Career steps={career.steps} />
      </Look>
      <Look stop="contact" title={contact.title} label={outfitLabel} outfit={contact.outfit}>
        <p>{contact.text}</p>
        <a href={`mailto:${EMAIL_ADDRESS}`} className={`${PILL} justify-self-start`}>
          {contact.write}
        </a>
      </Look>
    </div>
  );
}

interface LookProps {
  stop: Stop;
  title: string;
  label: string;
  outfit: string;
  children: ReactNode;
}

/** A stop of the visit, and what the avatar wears there. */
function Look({ stop, title, label, outfit, children }: LookProps) {
  return (
    <section className="border-ink grid gap-6 border-t-[1.5px] pt-6 md:grid-cols-2 md:gap-12">
      <div className="grid content-start gap-4">
        <h2 className="font-display text-[clamp(1.6rem,4vw,3rem)] leading-[1.1] text-balance">{title}</h2>
        <Outfit stop={stop} label={label} outfit={outfit} />
      </div>
      <div className="grid content-start gap-4">{children}</div>
    </section>
  );
}

export function Outfit({ stop, label, outfit }: Pick<LookProps, 'stop' | 'label' | 'outfit'>) {
  return (
    <div className="grid gap-2.5 text-base">
      <p>
        <b>{label}</b> {outfit}
      </p>
      <div aria-hidden="true" className="flex">
        {Object.entries(outfitAt(stop)).map(([garment, { color }]) => (
          <span
            key={garment}
            className="border-ink -mr-2 size-9 rounded-full border-[1.5px]"
            style={{ background: color }}
          />
        ))}
      </div>
    </div>
  );
}

function ProjectStory({ project }: { project: Project }) {
  const { dates, stack, line, story, link } = project;
  return (
    <>
      <p className="text-xl font-bold text-balance">{line}</p>
      <p>{story}</p>
      <p className="text-base">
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
    <ol className="grid gap-8">
      {steps.map(({ id, title, dates, text, link }) => (
        <li key={id} className="grid gap-1.5">
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="text-base">{dates}</p>
          <p>{text}</p>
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
