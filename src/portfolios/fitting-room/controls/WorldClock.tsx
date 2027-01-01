import { useSyncExternalStore } from 'react';

const ZONES = { paris: 'Europe/Paris', seoul: 'Asia/Seoul' } as const;

export type City = keyof typeof ZONES;

const CITIES = Object.keys(ZONES) as City[];
const SECOND = 1000;
/** On the server, which would write a time already gone. */
const NOT_YET = '--:--';

/** The time where Rémy lives, and where he goes next. */
export default function WorldClock({ cities }: { cities: Record<City, string> }) {
  return (
    <p className="upright:flex-col upright:items-end flex gap-x-4 gap-y-1 tabular-nums">
      {CITIES.map((city) => (
        <span key={city} className="whitespace-nowrap">
          {cities[city]} <TimeIn city={city} />{' '}
        </span>
      ))}
    </p>
  );
}

function TimeIn({ city }: { city: City }) {
  const time = useSyncExternalStore(
    everySecond,
    () => timeIn(city),
    () => NOT_YET,
  );
  return <time>{time}</time>;
}

const timeIn = (city: City) =>
  // Why in French for both: on 24 hours, with two figures each, in the English page too.
  new Date().toLocaleTimeString('fr', { timeZone: ZONES[city], hour: '2-digit', minute: '2-digit' });

function everySecond(onTick: () => void) {
  const timer = window.setInterval(onTick, SECOND);
  return () => window.clearInterval(timer);
}
