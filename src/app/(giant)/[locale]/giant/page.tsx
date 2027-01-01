import { setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import FirstImage from '@/portfolios/giant/FirstImage';
import type { Locale } from '@/types/locale';
import GiantInEveryLanguage from './GiantInEveryLanguage';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('giant', locale as Locale);
}

export default async function GiantRoute({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <FirstImage />
      <GiantInEveryLanguage />
    </>
  );
}
