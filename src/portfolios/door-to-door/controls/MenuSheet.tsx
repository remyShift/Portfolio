import type { CSSProperties } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy, StageLabels } from '../floorCopy';
import { type Floor, FLOORS, ofFloor } from '../floors';
import type { Tour } from '../tour';
import LanguageLink from './LanguageLink';
import Leaflet from './Leaflet';
import { pairsFromTheTop } from './menuParts';
import WheelLink from './WheelLink';

interface MenuSheetProps {
  tour: Tour;
  floors: FloorsCopy;
  labels: Pick<StageLabels, 'otherLanguage' | 'wheel'>;
  isOpen: boolean;
}

const PARTS_OF_FLOORS = pairsFromTheTop(FLOORS);
const LINKS_AFTER_THE_FLOORS = 2;
/** Upright, everything is on its own row. On a phone that lies down, the two links share one, like two floors. */
const ROWS = { upright: FLOORS.length + LINKS_AFTER_THE_FLOORS, lyingDown: PARTS_OF_FLOORS.length + 1 };

// As high as a finger needs, or a little less for the whole sheet to hold on a small phone.
const ROW =
  'flex h-[clamp(2.5rem,(100dvh-5rem)/var(--rows),3rem)] w-full cursor-pointer touch-manipulation items-center gap-3 px-3 text-2xl select-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-ink';

/** Where the menu leads: the floors, the lowest at the bottom like in a lift, then the other language and the other portfolios. */
export default function MenuSheet({ tour, floors, labels, isOpen }: MenuSheetProps) {
  const current = useObservable(tour.floor);
  const buttonTo = (floor: Floor) => (
    <button
      key={floor}
      type="button"
      aria-label={ofFloor(floors, floor).fullName}
      aria-current={floor === current ? 'location' : undefined}
      className={`${ROW} aria-[current]:bg-ink aria-[current]:text-white aria-[current]:focus-visible:outline-white`}
      onClick={() => tour.goTo(floor)}
    >
      <span className="w-4 shrink-0 text-center">{FLOORS.indexOf(floor)}</span>
      <span className="truncate">{ofFloor(floors, floor).name}</span>
    </button>
  );

  return (
    <div
      style={{ '--rows-upright': ROWS.upright, '--rows-lying-down': ROWS.lyingDown } as CSSProperties}
      className="w-56 [--rows:var(--rows-upright)] landscape:w-104 landscape:[--rows:var(--rows-lying-down)]"
    >
      <Leaflet
        isOpen={isOpen}
        parts={[
          ...PARTS_OF_FLOORS.map((part) => (
            <div key={part[0]} className="landscape:flex landscape:flex-row-reverse">
              {part.map(buttonTo)}
            </div>
          )),
          <div key="elsewhere" className="border-ink border-t-4 landscape:flex">
            <LanguageLink label={labels.otherLanguage} className={ROW} />
            <WheelLink label={labels.wheel} className={`${ROW} whitespace-nowrap`} />
          </div>,
        ]}
      />
    </div>
  );
}
