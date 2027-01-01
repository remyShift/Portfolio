import { getTranslations } from 'next-intl/server';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import GiantStage, { type StageWords } from '@/portfolios/giant/GiantStage';
import { giantWordsIn } from '@/portfolios/giant/giantWords';
import type { Locale } from '@/types/locale';

/** The giant with his words, at his address and under the wheel. */
export default async function GiantInEveryLanguage() {
  return <GiantStage words={await inEveryLanguage(stageWordsIn)} />;
}

async function stageWordsIn(locale: Locale): Promise<StageWords> {
  const t = await getTranslations({ locale, namespace: 'giant' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    unavailable: t('unavailable'),
    giant: giantWordsIn(locale),
  };
}
