import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay, pair } from './Arena';
import { range } from './engine';
import { rules } from './rules/SnapTwin';
import './SnapTwin.css';
export function Gem({ id }: { id: number }) {
  const c = ['#89ffdb', '#ffab86', '#eaa5ff', '#ffe777'][id % 4],
    n = 3 + (id % 6);
  return (
    <svg viewBox="-54 -54 108 108" aria-hidden="true">
      {range(n).map((i) => (
        <g key={i} transform={'rotate(' + (i * 360) / n + ')'}>
          <path fill={c} d="M0 -51L17 -22 0 -8 -17 -22Z" />
          <path fill="#ffffff88" d="M0 -51V-24L-17 -22Z" />
          <path fill="#35226459" d="M17 -22L0 -8V-24Z" />
        </g>
      ))}
      <path fill={c} d="M0 -14L14 0 0 14 -14 0Z" />
      <path fill="white" d="M0 -14V0H-14Z" />
    </svg>
  );
}
export function SnapTwin(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, pair);
  return (
    <Arena run={run} prompt={run.round ? 'Same as the last jewel?' : 'Remember this jewel'} theme="gem-tray">
      <div className="gem-well" key={run.round}>
        <Gem id={s.id} />
      </div>
      {run.untimed && !run.round
        ? <button className="btn btn-primary" onClick={() => send('ready')}>Next jewel</button>
        : <Choices send={send} locked={!run.round} labels={['Different', 'Match']} />}
    </Arena>
  );
}
