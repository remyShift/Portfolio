import { useOtherLanguage } from '@/language/useOtherLanguage';
import { BUTTON, PUFF } from './styles';

/** The same page in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('hello')} className={`${BUTTON} ${PUFF} upright:row-start-1 upright:col-start-2`}>
      {label}
    </a>
  );
}
