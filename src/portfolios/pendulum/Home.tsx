import LanguageLink from './controls/LanguageLink';
import WheelLink from './controls/WheelLink';
import type { PageWords } from './PendulumPage';
import { BIG, FULL_WIDTH } from './styles';

type HomeProps = Pick<PageWords, 'title' | 'otherLanguage' | 'wheel'> & { home: PageWords['pendulum']['home'] };

/** Who answers, and the needs that bring a client here. */
export default function Home({ title, otherLanguage, wheel, home }: HomeProps) {
  return (
    <header className="painted bg-ground text-ink flex min-h-svh flex-col">
      <nav className="flex flex-wrap justify-between gap-x-6 px-[max(1.25rem,3vw)] py-3">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <div className={`${FULL_WIDTH} grow content-center gap-8 text-center`}>
        <h1 className="text-lg font-bold text-balance md:text-xl">{title}</h1>
        <p className={`${BIG} text-[clamp(3rem,8.6vw,9.4rem)]`}>{home.call}</p>
        <ul className="font-display flex flex-wrap justify-center gap-x-8 gap-y-2 font-medium">
          {home.hooks.map((hook) => (
            <li key={hook}>{hook}</li>
          ))}
        </ul>
      </div>
    </header>
  );
}
