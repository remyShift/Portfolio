import Image from 'next/image';
import type { Side } from './drawSwing';
import { ANSWER_LOOKS, QUESTION_LOOK } from './looks';
import type { Exchange as ExchangeWords } from './pendulumWords';
import { headingOfAnswer, stopOfAnswer, stopOfQuestion } from './questions';
import SideOfTheRope from './SideOfTheRope';
import { BIG, LINK } from './styles';

interface ExchangeProps {
  exchange: ExchangeWords;
  outlines: Map<Side, string>;
  onReached: (stop: number) => void;
}

/** A question on its own paint, then the answer on another. */
export default function Exchange({ exchange, outlines, onReached }: ExchangeProps) {
  const { id, question } = exchange;
  const { paint, ink } = ANSWER_LOOKS[id];
  const asked = stopOfQuestion(id);
  const answered = stopOfAnswer(id);
  return (
    <section>
      <SideOfTheRope side={asked} outline={outlines.get(asked)} look={QUESTION_LOOK}>
        <h2
          className={`${BIG} text-center text-[clamp(1.75rem,min(11vw,15svh),7.25rem)] md:text-[clamp(2rem,min(6.6vw,18svh),7.25rem)]`}
        >
          {question}
        </h2>
      </SideOfTheRope>
      <SideOfTheRope
        side={answered}
        outline={outlines.get(answered)}
        look={{ background: paint, color: ink }}
        onReached={() => onReached(answered)}
      >
        <Answer exchange={exchange} />
      </SideOfTheRope>
    </section>
  );
}

// On a phone the picture takes the height that the words leave.
const ANSWER =
  'flex max-h-[calc(100svh-6rem)] flex-col gap-4 md:grid md:max-h-none md:grid-cols-[1.12fr_1fr] md:items-center md:gap-x-[5vw] md:gap-y-8 lying:grid lying:max-h-none lying:grid-cols-2 lying:items-center lying:gap-x-8';

function Answer({ exchange }: { exchange: ExchangeWords }) {
  const { answer, proof, points, link, picture } = exchange;
  return (
    <div className={ANSWER}>
      <div className="lying:gap-2 grid gap-3 md:gap-5">
        <h3
          id={headingOfAnswer(exchange.id)}
          tabIndex={-1}
          className={`outline-none ${BIG} lying:text-[clamp(1.75rem,11svh,3rem)] text-[clamp(1.9rem,min(10vw,6svh),3.5rem)] md:text-[clamp(2.4rem,min(6.8vw,12svh),7.25rem)]`}
        >
          {answer}
        </h3>
        <p className="lying:text-base lying:leading-snug max-w-[44ch] leading-snug font-medium md:text-xl md:leading-normal">
          {proof}
        </p>
        {link && (
          <a href={link.url} className={`${LINK} justify-self-start md:text-lg`}>
            {link.label}
          </a>
        )}
      </div>
      {picture && <Proof picture={picture} focus={ANSWER_LOOKS[exchange.id].pictureFocus} />}
      <ul className="lying:col-span-1! lying:grid-cols-1! grid gap-x-[4vw] gap-y-2.5 md:col-span-full md:grid-cols-3">
        {points.map(({ title, text }) => (
          <li
            key={title}
            className="lying:pt-1.5! border-t-2 pt-2 max-md:grid max-md:grid-cols-[2fr_3fr] max-md:gap-x-3 md:border-t-3 md:pt-3"
          >
            <p className="font-display lying:text-sm! text-[0.8125rem] leading-tight font-extrabold tracking-tight md:text-lg">
              {title}
            </p>
            <p className="lying:mt-0! lying:text-sm! text-sm leading-snug font-medium md:mt-1.5 md:text-base">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The pictures of the projects are 4 to 3. A taller one, from a phone, is cut.
const PICTURE = { width: 1200, height: 900 };

interface ProofProps {
  picture: NonNullable<ExchangeWords['picture']>;
  focus: string | undefined;
}

function Proof({ picture: { file, shows }, focus = 'top' }: ProofProps) {
  return (
    <Image
      src={file}
      alt={shows}
      {...PICTURE}
      sizes="(min-width: 48rem) 42vw, 90vw"
      className="lying:hidden w-full rounded-lg object-cover shadow-2xl max-md:order-first max-md:min-h-0 max-md:flex-[0_1_40svh] md:max-h-[46svh] max-md:[@media(max-height:38rem)]:hidden"
      style={{ objectPosition: focus }}
    />
  );
}
