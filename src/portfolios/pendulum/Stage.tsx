import { useState } from 'react';
import { cutsOf } from './drawSwing';
import Exchange from './Exchange';
import { Call, Needs, ScrollInvitation } from './Home';
import { QUESTION_LOOK } from './looks';
import type { PendulumWords } from './pendulumWords';
import Rope from './Rope';
import SideOfTheRope from './SideOfTheRope';
import type { Swing } from './swing';
import Volvic from './Volvic';

interface StageProps {
  title: string;
  words: PendulumWords;
  swing: Swing;
}

const CALL_LOOK = { background: 'var(--color-ground)', color: 'var(--color-ink)' };

/** Every side of the rope, one over the other, in the order they are read. */
export default function Stage({ title, words: { home, controls, exchanges }, swing }: StageProps) {
  // Why once: from there, `drawSwing` moves them without React.
  const [cuts] = useState(() => cutsOf(swing));
  return (
    <>
      <SideOfTheRope side={0} cut={cuts.get(0)} look={CALL_LOOK}>
        <Call title={title} call={home.call} />
        <ScrollInvitation text={controls.scroll} />
      </SideOfTheRope>
      <SideOfTheRope side="needs" cut={cuts.get('needs')} look={QUESTION_LOOK}>
        <Needs needs={home.hooks} turns={swing.turns} />
        <ScrollInvitation text={controls.scroll} />
      </SideOfTheRope>
      <Volvic name={home.volvic} swing={swing} />
      {exchanges.map((exchange) => (
        <Exchange key={exchange.id} exchange={exchange} cuts={cuts} onReached={swing.goTo} />
      ))}
      <Rope swing={swing} />
    </>
  );
}
