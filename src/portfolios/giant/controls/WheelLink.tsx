import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { BUTTON } from './styles';

/** Leads to the other portfolios, through the wheel. A snap button, as on a jacket. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={`${BUTTON} bg-ink text-cream pl-3`}>
      <SnapWheel />
      <span>{label}</span>
    </a>
  );
}

const SPOKES = 'M12 4.5v17M4.64 8.75l14.72 8.5M4.64 17.25l14.72-8.5';

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here a snap with its stitches. */
function SnapWheel() {
  return (
    <svg aria-hidden="true" viewBox="2 0 20 23" className="stroke-cream h-7 w-6 shrink-0" strokeWidth="1.5">
      <circle cx="12" cy="13" r="8.5" className="fill-jacket" />
      <path d={SPOKES} strokeDasharray="2 1.5" />
      <circle cx="12" cy="13" r="2.6" className="fill-ground" />
      <path d="M9 1h6l-3 5Z" className="fill-ground" strokeLinejoin="round" />
    </svg>
  );
}
