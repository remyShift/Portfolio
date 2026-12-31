import { useOtherLanguage } from '@/language/useOtherLanguage';
import { LINK } from '../styles';

/** The same questions in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('pendulum')} className={LINK}>
      {label}
    </a>
  );
}
