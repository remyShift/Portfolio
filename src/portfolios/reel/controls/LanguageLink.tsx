import { useOtherLanguage } from '@/language/useOtherLanguage';
import { NAVIGATION_WORD } from './styles';

/** The same reel in the other language, which changes in place (ADR 0010). A phone has room for its two letters only. */
export default function LanguageLink({ label }: { label: string }) {
  const link = useOtherLanguage('reel');
  return (
    <a {...link} className={NAVIGATION_WORD}>
      <span className="max-md:sr-only">{label}</span>
      <span aria-hidden="true" className="uppercase md:hidden">
        {link.lang}
      </span>
    </a>
  );
}
