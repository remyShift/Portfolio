import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import PendulumPage, { type PageWords } from '@/portfolios/pendulum/PendulumPage';
import { pendulumWordsIn } from '@/portfolios/pendulum/pendulumWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('pendulum', locale as Locale);
}

export default async function Page({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PendulumPage words={await inEveryLanguage(pageWordsIn)} />;
}

async function pageWordsIn(locale: Locale): Promise<PageWords> {
  const t = await getTranslations({ locale, namespace: 'pendulum' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    pendulum: pendulumWordsIn(locale),
  };
}
