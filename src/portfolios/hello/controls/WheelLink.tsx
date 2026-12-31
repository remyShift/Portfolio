import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { BUTTON, PUFF } from './styles';

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={`${BUTTON} ${PUFF} pl-3`}>
      <InflatedWheel />
      <span>{label}</span>
    </a>
  );
}

const SPOKES = 'M12 6.5v13M6.4 9.75l11.2 6.5M6.4 16.25l11.2-6.5';

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here with a thick inflated line. */
function InflatedWheel() {
  return (
    <svg aria-hidden="true" viewBox="2 0 20 23" className="h-7 w-6 shrink-0 fill-none" strokeLinecap="round">
      <g className="stroke-ink" strokeWidth="3">
        <circle cx="12" cy="13" r="7.5" />
        <path d={SPOKES} strokeWidth="2" />
        <path d="M12 1.5v2.5" />
      </g>
      <path d="M6.6 10.4a6 6 0 0 1 3.2-3" className="stroke-card" />
    </svg>
  );
}
