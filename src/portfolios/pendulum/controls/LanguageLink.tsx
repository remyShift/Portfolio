import { useOtherLanguage } from '@/language/useOtherLanguage';
import { LABEL } from '../styles';

/** The same questions in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  const link = useOtherLanguage('pendulum');
  return (
    <a {...link} className={LABEL}>
      {/* On a phone, its whole name would leave no room for the one of the wheel. */}
      <span aria-hidden="true" className="sm:hidden">
        {link.lang.toUpperCase()}
      </span>
      <span className="max-sm:sr-only">{label}</span>
    </a>
  );
}
