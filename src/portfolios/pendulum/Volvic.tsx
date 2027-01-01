import { type ReactNode, useState } from 'react';
import { type VolvicPart, volvicNow } from './drawSwing';
import type { Swing } from './swing';

const GINGER = '#e8863a';
const STRIPE = '#a9501c';
const WHITE = '#fff8ee';
const PINK = '#f2a0a4';
const INK = '#2a0f14';
const EYE = '#d9e08a';

// Over both sides of the rope, and under its tile. Beside the invitation to scroll, under where the tile swings on the right, and never out of a narrow screen.
const SEAT =
  'pointer-events-none absolute z-1 bottom-[calc(100lvh-100svh)] left-[min(50%+0.55*min(68svh,88vw),100%-0.56*var(--cat))] size-(--cat) [--cat:clamp(3.5rem,min(25svh,50vw-6.25rem),13rem)] motion-reduce:[--cat:clamp(3.5rem,min(17svh,50vw-6.25rem),9rem)] will-change-transform noscript:hidden';

/** The cat of Rémy, who would catch the tile if he could. `drawSwing` moves him. */
export default function Volvic({ name, swing }: { name: string; swing: Swing }) {
  const [opening] = useState(() => volvicNow(swing));
  const layer = (part: VolvicPart, origin: string, drawing: ReactNode) => (
    <div
      data-volvic={part}
      className={`absolute inset-0 will-change-transform ${origin}`}
      style={{ transform: opening[part] }}
    >
      {drawing}
    </div>
  );
  return (
    <>
      <p className="sr-only noscript:not-sr-only noscript:p-5 noscript:text-center">{name}</p>
      <div aria-hidden="true" data-volvic="whole" className={SEAT} style={{ transform: opening.whole }}>
        <Body />
        {layer(
          'head',
          'origin-[50%_58%]',
          <>
            <Head />
            {layer('eyes', '', <Pupils />)}
          </>,
        )}
        {layer('paw', 'origin-[33%_76%]', <Paw />)}
      </div>
    </>
  );
}

/** Each layer has the same frame, a square of 200. What is under it is for the screens whose bars go away. */
function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 size-full overflow-visible" strokeLinecap="round">
      {children}
    </svg>
  );
}

function Body() {
  return (
    <Drawing>
      <path d="M140 196c34 6 48-16 40-44" fill="none" stroke={GINGER} strokeWidth="17" />
      <path d="M170 184l9 11M178 170l12 4" stroke={STRIPE} strokeWidth="5" />
      <path d="M181 155l-2-8" stroke={WHITE} strokeWidth="17" />
      <path d="M66 110C46 140 42 170 42 400h116c0-230-4-260-24-290z" fill={GINGER} />
      <path d="M152 150l-14 5M156 168l-15 5M48 150l12 5M45 168l13 5" stroke={STRIPE} strokeWidth="6" />
      <path d="M100 112c-26 0-32 24-28 52 2 20 4 60 4 236h48c0-176 2-216 4-236 4-28-2-52-28-52z" fill={WHITE} />
      <path d="M120 158v240" stroke={WHITE} strokeWidth="25" />
      <path d="M107 168v32" stroke="#e2d3c4" strokeWidth="3" />
    </Drawing>
  );
}

function Head() {
  return (
    <Drawing>
      <path d="M50 62 46 12q0-7 7-3l38 24zM150 62l4-50q0-7-7-3l-38 24z" fill={GINGER} />
      <path d="M57 48 54 21l21 15zM143 48l3-27-21 15z" fill={PINK} />
      <path d="M100 26c-36 0-58 20-58 50 0 28 24 48 58 48s58-20 58-48c0-30-22-50-58-50z" fill={GINGER} />
      <path
        d="M100 30v18M84 32l3 14M116 32l-3 14M46 78l13 3M49 94l12-1M154 78l-13 3M151 94l-12-1"
        stroke={STRIPE}
        strokeWidth="6"
      />
      <path d="M100 62c-5 16-32 20-32 38 0 15 14 23 32 23s32-8 32-23c0-18-27-22-32-38z" fill={WHITE} />
      <ellipse cx="76" cy="76" rx="14" ry="14.5" fill={EYE} stroke={INK} strokeWidth="3" />
      <ellipse cx="124" cy="76" rx="14" ry="14.5" fill={EYE} stroke={INK} strokeWidth="3" />
      <path d="M93 91h14l-7 8z" fill={PINK} stroke={PINK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 99v5m0 0q-6 8-13 3m13-3q6 8 13 3" fill="none" stroke={INK} strokeWidth="2.5" />
      <path d="M66 100l-26-5M66 107l-25 4M134 100l26-5M134 107l25 4" stroke={WHITE} strokeWidth="1.8" />
    </Drawing>
  );
}

function Pupils() {
  return (
    <Drawing>
      <ellipse cx="76" cy="76" rx="7.5" ry="8.5" fill={INK} />
      <ellipse cx="124" cy="76" rx="7.5" ry="8.5" fill={INK} />
      <circle cx="73.5" cy="72.5" r="2.3" fill={WHITE} />
      <circle cx="121.5" cy="72.5" r="2.3" fill={WHITE} />
    </Drawing>
  );
}

function Paw() {
  return (
    <Drawing>
      <path d="M66 152v66" stroke={GINGER} strokeWidth="25" />
      <path d="M66 196v30" stroke={WHITE} strokeWidth="26" />
      <path d="M61 230v8M71 230v8" stroke="#e2d3c4" strokeWidth="3" />
    </Drawing>
  );
}
