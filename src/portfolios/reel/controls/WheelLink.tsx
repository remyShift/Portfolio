import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { BUTTON } from './styles';

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={BUTTON}>
      <PunchedWheel />
      {label}
    </a>
  );
}

const SEATS =
  'M12 13V4.5A8.5 8.5 0 0 1 19.4 8.8ZM12 13 19.4 17.3A8.5 8.5 0 0 1 12 21.5ZM12 13 4.6 17.3A8.5 8.5 0 0 1 4.6 8.8Z';

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here with the hole of a reel. */
function PunchedWheel() {
  return (
    <svg aria-hidden="true" viewBox="2 0 20 23" className="h-6.5 w-5.5 shrink-0 fill-current stroke-current">
      <path d={SEATS} stroke="none" />
      <circle cx="12" cy="13" r="8.5" fill="none" strokeWidth="1.6" />
      <circle cx="12" cy="13" r="2" className="fill-ink" strokeWidth="1.4" />
      <path d="M8.2 0h7.6L12 6.4Z" className="stroke-ink" strokeWidth="1" />
    </svg>
  );
}
