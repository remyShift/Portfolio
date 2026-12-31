import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { NAVIGATION_WORD } from './styles';

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={NAVIGATION_WORD}>
      <ReelWheel />
      <span className="max-md:sr-only">{label}</span>
    </a>
  );
}

const HOLES = ['M12 6.6v.01', 'M17.1 10.3v.01', 'M15.2 16.4v.01', 'M8.8 16.4v.01', 'M6.9 10.3v.01'];

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here as a reel seen from the side. */
function ReelWheel() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 fill-none stroke-current">
      <circle cx="12" cy="12" r="10.4" strokeWidth="1.9" />
      <path d={HOLES.join('')} strokeWidth="4.2" strokeLinecap="round" />
      <path d="M12 12v.01" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
