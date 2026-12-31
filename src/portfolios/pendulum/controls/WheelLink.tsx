import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { LABEL } from '../styles';

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={LABEL}>
      <PaintedWheel />
      <span className="max-md:sr-only">{label}</span>
    </a>
  );
}

const PAINTED_SEATS =
  'M12 13V4.5A8.5 8.5 0 0 1 19.4 8.8ZM12 13 19.4 17.3A8.5 8.5 0 0 1 12 21.5ZM12 13 4.6 17.3A8.5 8.5 0 0 1 4.6 8.8Z';

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here in one ink. */
function PaintedWheel() {
  return (
    <svg aria-hidden="true" viewBox="2 0 20 23" className="h-6 w-5 shrink-0 fill-current stroke-current">
      <path d={PAINTED_SEATS} stroke="none" />
      <circle cx="12" cy="13" r="8.5" fill="none" strokeWidth="1.6" />
      <path d="M8.8 .8h6.4L12 6Z" stroke="none" />
    </svg>
  );
}
