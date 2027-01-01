import type { RoomWords } from '../roomWords';
import type { Tour } from '../tour';
import LanguageLink from './LanguageLink';
import SectionMenu from './SectionMenu';
import { OVER_THE_ROOM } from './styles';
import WheelLink from './WheelLink';
import WorldClock from './WorldClock';

interface TopBarProps {
  /** None on a page to read, which has nothing to go to without scrolling. */
  tour?: Tour | undefined;
  wheel: string;
  otherLanguage: string;
  room: RoomWords;
}

/** What is over the room: in one line on a wide screen, in two on a phone. */
export default function TopBar({ tour, wheel, otherLanguage, room }: TopBarProps) {
  return (
    <header className={`${OVER_THE_ROOM} stage:top-0 flex flex-wrap items-center gap-x-5 py-1`}>
      <WheelLink label={wheel} />
      <div className="upright:order-2 upright:ml-auto text-xs leading-none font-bold tracking-wide uppercase noscript:hidden">
        <WorldClock cities={room.cities} />
      </div>
      <div className="upright:ml-auto">
        <LanguageLink label={otherLanguage} />
      </div>
      {tour && (
        <nav aria-label={room.menu.label} className="stage:block lying:ml-auto upright:order-1 hidden">
          <SectionMenu tour={tour} menu={room.menu} />
        </nav>
      )}
    </header>
  );
}
