import { useOtherLanguage } from '@/language/useOtherLanguage';
import { PILL } from './styles';

/** The same page in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('fitting-room')} className={PILL}>
      {label}
    </a>
  );
}
