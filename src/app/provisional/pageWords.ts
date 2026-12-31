import { getTranslations } from 'next-intl/server';
import { NAMESPACES } from '@/app/metadata';
import type { Portfolio } from '@/lib/portfolioChoice';
import type { Locale } from '@/types/locale';
import type { PageWords } from './ProvisionalPage';
import { provisionalWordsIn } from './provisionalWords';

export async function pageWordsIn(portfolio: Portfolio, locale: Locale): Promise<PageWords> {
  const t = await getTranslations({ locale, namespace: NAMESPACES[portfolio] });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    description: t('description'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    ...provisionalWordsIn(portfolio, locale),
  };
}
