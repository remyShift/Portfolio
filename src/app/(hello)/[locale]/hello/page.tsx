import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import HelloPage, { type PageWords } from '@/portfolios/hello/HelloPage';
import { helloWordsIn } from '@/portfolios/hello/helloWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('hello', locale as Locale);
}

export default async function HelloRoute({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HelloPage words={await inEveryLanguage(pageWordsIn)} />;
}

async function pageWordsIn(locale: Locale): Promise<PageWords> {
  const t = await getTranslations({ locale, namespace: 'hello' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    unavailable: t('unavailable'),
    wheel: tWheel('link'),
    hello: helloWordsIn(locale),
  };
}
