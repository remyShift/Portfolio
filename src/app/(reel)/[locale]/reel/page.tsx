import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import ReelStage, { type StageWords } from '@/portfolios/reel/ReelStage';
import { reelWordsIn } from '@/portfolios/reel/reelWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('reel', locale as Locale);
}

export default async function ReelPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ReelStage words={await inEveryLanguage(stageWordsIn)} />;
}

async function stageWordsIn(locale: Locale): Promise<StageWords> {
  const t = await getTranslations({ locale, namespace: 'reel' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  // Why now is fine: the page is made again every hour (ADR 0009), and the browser reads this same day.
  const today = new Date().toISOString();
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    unavailable: t('unavailable'),
    wheel: tWheel('link'),
    reel: reelWordsIn(locale, { today }),
  };
}
