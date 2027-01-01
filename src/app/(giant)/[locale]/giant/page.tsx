import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import GiantStage, { type StageWords } from '@/portfolios/giant/GiantStage';
import { giantWordsIn } from '@/portfolios/giant/giantWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('giant', locale as Locale);
}

export default async function GiantRoute({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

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
