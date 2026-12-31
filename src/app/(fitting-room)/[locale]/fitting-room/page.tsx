import { setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { pageWordsIn } from '@/app/provisional/pageWords';
import ProvisionalPage from '@/app/provisional/ProvisionalPage';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('fitting-room', locale as Locale);
}

export default async function FittingRoomPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ProvisionalPage
      portfolio="fitting-room"
      words={await inEveryLanguage((language) => pageWordsIn('fitting-room', language))}
    />
  );
}
