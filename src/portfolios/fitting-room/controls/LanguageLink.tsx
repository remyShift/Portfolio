import { useOtherLanguage } from '@/language/useOtherLanguage';
import ShuffledText from './ShuffledText';
import { QUIET } from './styles';

/** The same page in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('fitting-room')} className={QUIET}>
      <ShuffledText text={label} />
    </a>
  );
}
