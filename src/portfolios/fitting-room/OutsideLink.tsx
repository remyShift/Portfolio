import { PILL } from './controls/styles';
import type { Link } from './roomWords';

/** Leads to what is told, when it can be seen somewhere. */
export default function OutsideLink({ link }: { link: Link | null }) {
  return (
    link && (
      <a href={link.url} className={`${PILL} mt-1 justify-self-start`}>
        {link.label}
      </a>
    )
  );
}
