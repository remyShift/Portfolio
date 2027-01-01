import type { Music } from '@/lib/music/music';
import { useObservable } from '@/scene/useObservable';
import type { RoomWords } from '../roomWords';
import { playMusic } from './playMusic';
import ShuffledText from './ShuffledText';
import { QUIET } from './styles';

interface MusicButtonProps {
  music: Music;
  labels: RoomWords['music'];
}

/** Starts the music, which waits for a press, and stops it. */
export default function MusicButton({ music, labels }: MusicButtonProps) {
  const isHeard = useObservable(music.state) !== 'silent';
  const toggle = () => (isHeard ? music.switchTo(false) : playMusic(music));
  return (
    <button type="button" onClick={toggle} className={QUIET}>
      <Equalizer isHeard={isHeard} />
      <ShuffledText text={isHeard ? labels.stop : labels.play} />
    </button>
  );
}

// Each one at its own pace.
const BARS = ['430ms', '610ms', '520ms', '740ms'];

function Equalizer({ isHeard }: { isHeard: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-2.5 items-end gap-0.5">
      {BARS.map((pace) => (
        <span
          key={pace}
          className={`h-full w-0.5 origin-bottom bg-current ${isHeard ? 'motion-safe:animate-beat' : 'scale-y-30'}`}
          style={{ animationDuration: pace }}
        />
      ))}
    </span>
  );
}
