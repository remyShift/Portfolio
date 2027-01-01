import { LINK } from './controls/styles';
import type { Link } from './roomWords';

/** Leads to what is told, when it can be seen somewhere. */
export default function OutsideLink({ link }: { link: Link | null }) {
  return (
    link && (
      <a href={link.url} className={`${LINK} justify-self-start`}>
        {link.label}
        <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2.5 fill-none stroke-current stroke-[1.5]">
          <path d="M1 9 9 1M2.5 1H9v6.5" />
        </svg>
      </a>
    )
  );
}
