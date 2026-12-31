import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import FittingRoomStage, { type StageWords } from '@/portfolios/fitting-room/FittingRoomStage';
import { roomWordsIn } from '@/portfolios/fitting-room/roomWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('fitting-room', locale as Locale);
}

export default async function FittingRoomPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <FittingRoomStage words={await inEveryLanguage(stageWordsIn)} />;
}

async function stageWordsIn(locale: Locale): Promise<StageWords> {
  const t = await getTranslations({ locale, namespace: 'fittingRoom' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    unavailable: t('unavailable'),
    room: roomWordsIn(locale),
  };
}
