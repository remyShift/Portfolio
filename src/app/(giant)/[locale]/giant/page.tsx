import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import GiantPage, { type PageWords } from '@/portfolios/giant/GiantPage';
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

  return <GiantPage words={await inEveryLanguage(pageWordsIn)} />;
}

async function pageWordsIn(locale: Locale): Promise<PageWords> {
  const t = await getTranslations({ locale, namespace: 'giant' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    giant: giantWordsIn(locale),
  };
}
