import { useOtherLanguage } from '@/language/useOtherLanguage';
import { BUTTON } from './styles';

/** The same giant in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('giant')} className={`${BUTTON} bg-cream text-ink`}>
      {label}
    </a>
  );
}
