import type { Music } from '@/lib/music/music';
import { useObservable } from '@/scene/useObservable';
import type { RoomWords } from '../roomWords';
import { PILL } from './styles';

interface MusicButtonProps {
  music: Music;
  labels: RoomWords['music'];
}

/** Starts the music, which waits for a press, and stops it. */
export default function MusicButton({ music, labels }: MusicButtonProps) {
  const isHeard = useObservable(music.state) !== 'silent';
  const toggle = () => {
    music.switchTo(!isHeard);
    if (!isHeard) music.start();
  };
  return (
    <button type="button" onClick={toggle} className={`${PILL} ${isHeard ? '' : 'bg-scan'} cursor-pointer`}>
      <Equalizer isHeard={isHeard} />
      {isHeard ? labels.stop : labels.play}
    </button>
  );
}

// Each one at its own pace.
const BARS = ['430ms', '610ms', '520ms', '740ms'];

function Equalizer({ isHeard }: { isHeard: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-3.5 items-end gap-[3px]">
      {BARS.map((pace) => (
        <span
          key={pace}
          className={`h-full w-[3px] origin-bottom bg-current ${isHeard ? 'motion-safe:animate-beat' : 'scale-y-30'}`}
          style={{ animationDuration: pace }}
        />
      ))}
    </span>
  );
}
