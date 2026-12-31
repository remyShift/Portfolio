import Image from 'next/image';
import { ANSWER_LOOKS } from './looks';
import type { Exchange as ExchangeWords } from './pendulumWords';
import { BIG, FULL_WIDTH, LINK } from './styles';

/** A question on its own paint, then the answer on another. */
export default function Exchange({ exchange }: { exchange: ExchangeWords }) {
  const { id, question } = exchange;
  const { paint, ink } = ANSWER_LOOKS[id];
  return (
    <section>
      <div className={`${FULL_WIDTH} painted bg-question text-question-ink min-h-[70svh] content-center`}>
        <h2 className={`${BIG} text-center text-[clamp(2rem,6.6vw,7.25rem)]`}>{question}</h2>
      </div>
      <div className={`${FULL_WIDTH} painted min-h-svh content-center`} style={{ background: paint, color: ink }}>
        <Answer exchange={exchange} />
      </div>
    </section>
  );
}

function Answer({ exchange }: { exchange: ExchangeWords }) {
  const { answer, proof, points, link, picture } = exchange;
  return (
    <div className="grid gap-x-[5vw] gap-y-8 md:grid-cols-[1.12fr_1fr] md:items-center">
      <div className="grid gap-5">
        <h3 className={`${BIG} text-[clamp(2.4rem,6.8vw,7.25rem)]`}>{answer}</h3>
        <p className="max-w-[44ch] text-lg leading-normal font-medium md:text-xl">{proof}</p>
        {link && (
          <a href={link.url} className={`${LINK} justify-self-start text-lg`}>
            {link.label}
          </a>
        )}
      </div>
      {picture && <Proof picture={picture} focus={ANSWER_LOOKS[exchange.id].pictureFocus} />}
      <ul className="col-span-full grid gap-x-[4vw] gap-y-4 md:grid-cols-3">
        {points.map(({ title, text }) => (
          <li key={title} className="border-t-3 pt-3">
            <p className="font-display text-lg leading-tight font-extrabold tracking-tight">{title}</p>
            <p className="mt-1.5 leading-snug font-medium">{text}</p>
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
      className="max-h-[46svh] w-full rounded-lg object-cover shadow-2xl max-md:order-first"
      style={{ objectPosition: focus }}
    />
  );
}
