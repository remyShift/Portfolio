import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { PILL } from './styles';

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={PILL}>
      <LineWheel />
      {label}
    </a>
  );
}

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here with the thin line of the room. */
function LineWheel() {
  return (
    <svg
      aria-hidden="true"
      viewBox="2 0 20 23"
      className="h-6 w-5 shrink-0 fill-none stroke-current stroke-[1.5]"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="13" r="8.5" />
      <path d="M12 4.5v17M4.64 8.75l14.72 8.5M4.64 17.25l14.72-8.5" />
      <path d="M9 1h6l-3 5Z" className="fill-scan stroke-none" />
    </svg>
  );
}
