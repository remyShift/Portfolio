import type { Music } from '@/lib/music/music';

/** To call from what the visitor does: the music plays, and they want it on their next visits too. */
export function playMusic(music: Music) {
  music.switchTo(true);
  music.start();
}
