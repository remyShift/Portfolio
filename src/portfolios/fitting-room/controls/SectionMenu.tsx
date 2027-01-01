import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { useObservable } from '@/scene/useObservable';
import type { RoomWords } from '../roomWords';
import type { Stop } from '../stops';
import type { Tour } from '../tour';
import ShuffledText from './ShuffledText';
import { QUIET } from './styles';

interface SectionMenuProps {
  tour: Pick<Tour, 'stop' | 'goTo'>;
  menu: RoomWords['menu'];
}

type Section = 'projects' | 'career' | 'contact';

const [LATEST_PROJECT] = PROJECTS_FROM_THE_LATEST;
const SECTIONS: { section: Section; leadsTo: Stop }[] = [
  { section: 'projects', leadsTo: LATEST_PROJECT },
  { section: 'career', leadsTo: 'career' },
  { section: 'contact', leadsTo: 'contact' },
];

/** Leads to each part of the visit, without scrolling through the others. */
export default function SectionMenu({ tour, menu }: SectionMenuProps) {
  const inView = sectionOf(useObservable(tour.stop));
  return (
    <ul className="flex gap-x-5">
      {SECTIONS.map(({ section, leadsTo }) => (
        <li key={section}>
          <button
            type="button"
            aria-current={section === inView || undefined}
            onClick={() => tour.goTo(leadsTo)}
            className={QUIET}
          >
            <ShuffledText text={menu[section]} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** None at the start of the visit. */
function sectionOf(stop: Stop): Section | undefined {
  if (stop === 'name') return undefined;
  return stop === 'career' || stop === 'contact' ? stop : 'projects';
}
