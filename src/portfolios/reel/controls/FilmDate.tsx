import { useSyncExternalStore } from 'react';
import { useLocale } from '@/language/useLanguage';
import { monthAt, type Strip } from '../strip';
import type { Tour } from '../tour';

/** The date on the way: it goes back month by month as the film rewinds. The text version gives those of each frame. */
export default function FilmDate({ tour, strip }: { tour: Tour; strip: Strip }) {
  const locale = useLocale();
  const readMonth = () => monthAt(strip, tour.place());
  const month = useSyncExternalStore(tour.onChange, readMonth, () => strip[0].month);
  const date = new Date(month);
  return (
    <p data-testid="date" aria-hidden="true" className="font-medium tabular-nums">
      <span className="short:text-sm block text-sm sm:text-lg">
        {new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(date)}
      </span>
      <span className="font-display short:text-[2.75rem] block text-[clamp(2.75rem,10vw,10.5rem)] leading-[0.9]">
        {date.getUTCFullYear()}
      </span>
    </p>
  );
}
