'use client';

import { useState } from 'react';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import { createMusic } from '@/lib/music/music';
import { useMusic } from '@/scene/useMusic';
import LanguageLink from './controls/LanguageLink';
import MusicButton from './controls/MusicButton';
import WheelLink from './controls/WheelLink';
import { playLookbook } from './music/playLookbook';
import { roomMusicSwitch } from './music/roomMusicSwitch';
import type { RoomWords } from './roomWords';
import TextVersion, { Outfit } from './TextVersion';

/** What is written in the fitting room, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  room: RoomWords;
}

/** The fitting room: its words, until the avatar comes. */
export default function FittingRoomStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, room } = useWords(words);
  useTitle(title);
  const [music] = useState(() => createMusic(roomMusicSwitch));
  useMusic(music, playLookbook);

  return (
    <main className="mx-auto max-w-6xl px-4 md:px-8">
      <nav className="flex flex-wrap items-center justify-between gap-3 py-4">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <header className="grid gap-8 pt-14 pb-20 md:pt-24">
        <h1 className="font-display text-[clamp(1.9rem,7.4vw,5.5rem)] leading-[1.05] tracking-tight text-balance">
          {title}
        </h1>
        <Outfit stop="name" label={room.outfitLabel} outfit={room.firstOutfit} />
      </header>
      <TextVersion room={room} />
      <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] flex justify-center px-8 *:pointer-events-auto md:justify-start noscript:hidden">
        <MusicButton music={music} labels={room.music} />
      </div>
    </main>
  );
}
