import { useOtherLanguage } from '@/language/useOtherLanguage';
import { NAVIGATION_WORD } from './styles';

/** The same reel in the other language, which changes in place (ADR 0010). Beside the film there is only room for its two letters, except on a wide screen. */
export default function LanguageLink({ label }: { label: string }) {
  const link = useOtherLanguage('reel');
  return (
    <a {...link} className={NAVIGATION_WORD}>
      <span className="max-lg:sr-only">{label}</span>
      <span aria-hidden="true" className="uppercase lg:hidden">
        {link.lang}
      </span>
    </a>
  );
}
